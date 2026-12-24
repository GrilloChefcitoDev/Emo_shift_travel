/* ============================================================
   EMO-SHIFT TRAVEL — MÓDULO 23: PERSONALIZACIÓN FUNCIONAL v2.2
   ------------------------------------------------------------
   Guardarropa completo con vista previa animada en vivo del
   sprite pixel-art 64x64 de Nara:
     • Usa el MISMO renderer que el gameplay (drawNaraGameplay)
       con escala entera exacta 3x (0 mixels, 0 recorte) y
       reloj fijo determinista a 60 Hz (idéntico al juego).
     • Línea de suelo y centro horizontal fijos en todos los
       estados (jamás recentra por bounding box).
     • Controles de prueba: 7 poses (REPOSO, CAMINAR, CORRER,
       SALTAR, AGACHAR, DASH, HABLAR), 4 emociones, giro ⇄ y
       objetos en mano.
     • Herramientas internas de inspección QA ocultas al jugador
       (activar con ?debug=1, window.DEBUG_NARA_PREVIEW o
       Ctrl+Shift+D): Play/Pause, paso frame a frame, reinicio,
       índice actual, pivotes/suelo, fondo neutro y silueta.
   ============================================================ */
"use strict";

const CUSTOM_CATEGORIES = [
  ['outfit', 'ATUENDO'],
  ['scarf',  'BUFANDA'],
  ['hat',    'ACCESORIO DE CABEZA'],
  ['back',   'ESPALDA'],
];

let _customPreviewState = 'idle';
let _customPreviewEmotion = 'ira';
let _customPreviewFacing = 1;
let _customPreviewHand = 'none';
let _customPreviewRaf = null;
let _customPreviewFrame = 0;
let _customPreviewLastTs = 0;
let _customPreviewAccum = 0;

// Estado interno de inspección QA (oculto en la UI normal del jugador)
const _customPreviewQA = {
  enabled: false,
  paused: false,
  manualFrameIdx: null, // null = reproducción normal; número = frame exacto del ciclo
  showAnchors: false,
  bgMode: 'station',    // 'station' | 'dark' | 'light'
  silhouette: false,
};

function _isPreviewDebugEnabled() {
  if (_customPreviewQA.enabled) return true;
  if (typeof window !== 'undefined') {
    if (window.DEBUG_NARA_PREVIEW) return true;
    try {
      const q = new URLSearchParams(window.location.search);
      if (q.get('debug') === '1' || q.get('qa') === '1') return true;
    } catch {}
  }
  return false;
}

function stopCustomPreviewLoop(){
  if(_customPreviewRaf){ cancelAnimationFrame(_customPreviewRaf); _customPreviewRaf = null; }
  _customPreviewLastTs = 0;
  _customPreviewAccum = 0;
}

function _getPreviewAnimDef(state) {
  const atlas = (typeof NaraRework !== 'undefined' && NaraRework.getAtlas) ? NaraRework.getAtlas() : null;
  if (!atlas || !atlas.animations) return null;
  return atlas.animations[state] || atlas.animations.idle || null;
}

// Convierte el tick interno de preview al tiempo que entiende drawNaraGameplay
function _resolvePreviewAnimTime(state, tick) {
  const anim = _getPreviewAnimDef(state);
  if (!anim || !anim.frames || !anim.frames.length) return 0;

  // Modo paso a paso QA: posiciona exactamente en el frame solicitado
  if (_customPreviewQA.manualFrameIdx !== null) {
    const len = anim.frames.length;
    const idx = ((_customPreviewQA.manualFrameIdx % len) + len) % len;
    const fps = anim.fps > 0 ? anim.fps : 6;
    return (idx + 0.1) * (60 / fps);
  }

  // Agachado estacionario -> mantiene crouch_0 (misma regla que AnimationSystem)
  if (state === 'crouch') return 0;

  // Estados no-loop (dash, jump): reproducen el ciclo completo + breve pausa y reinician limpio
  if (!anim.loop) {
    const fps = anim.fps > 0 ? anim.fps : 10;
    const cycleTicks = Math.ceil((anim.frames.length * 60) / fps);
    const holdTicks = 18;
    const localTick = tick % (cycleTicks + holdTicks);
    return Math.min(localTick, cycleTicks - 0.1);
  }
  return tick;
}

function showCustomize(){
  hideAllOverlays();
  const screen = document.getElementById('customizeScreen');
  if(!screen) return;
  const legacy = document.getElementById('customComingSoon');
  if(legacy) legacy.style.display = 'none';
  const grid = screen.querySelector('.custom-grid');
  if(grid) grid.style.display = 'grid';

  ensureCustomPreviewControls(screen);
  _syncCustomQABar(screen);
  renderCustomizeOptions();
  screen.classList.add('show');

  stopCustomPreviewLoop();
  _customPreviewFrame = 0;
  _customPreviewLastTs = 0;
  _customPreviewAccum = 0;
  const STEP_MS = 1000 / 60;

  const tick = (ts) => {
    if(!screen.classList.contains('show')){ _customPreviewRaf = null; return; }
    if (!_customPreviewLastTs) _customPreviewLastTs = ts;
    const dt = Math.min(100, Math.max(0, ts - _customPreviewLastTs));
    _customPreviewLastTs = ts;
    if (!_customPreviewQA.paused) {
      _customPreviewAccum += dt;
      while (_customPreviewAccum >= STEP_MS) {
        _customPreviewFrame++;
        _customPreviewAccum -= STEP_MS;
      }
    }
    updateCustomPreview();
    _customPreviewRaf = requestAnimationFrame(tick);
  };
  updateCustomPreview();
  _customPreviewRaf = requestAnimationFrame(tick);
}

function _syncCustomQABar(screen) {
  const bar = (screen || document).querySelector('.custom-qa-bar');
  if (!bar) return;
  bar.classList.toggle('show', _isPreviewDebugEnabled());
}

function ensureCustomPreviewControls(screen){
  const previewPanel = screen.querySelector('.preview-panel');
  if(!previewPanel || previewPanel.querySelector('.custom-preview-bar')) return;
  const bar = document.createElement('div');
  bar.className = 'custom-preview-bar';

  const animRow = document.createElement('div');
  animRow.className = 'custom-mini-row';
  [
    ['idle','REPOSO'],
    ['walk','CAMINAR'],
    ['run','CORRER'],
    ['jump','SALTAR'],
    ['crouch','AGACHAR'],
    ['dash','DASH'],
    ['talk','HABLAR'],
  ].forEach(([st, lbl]) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'custom-mini-btn' + (_customPreviewState === st ? ' active' : '');
    b.textContent = lbl;
    b.dataset.prevState = st;
    b.addEventListener('click', () => {
      _customPreviewState = st;
      _customPreviewFrame = 0;
      _customPreviewQA.manualFrameIdx = null;
      animRow.querySelectorAll('button').forEach(x => x.classList.toggle('active', x === b));
      Audio.sfx('menu');
      updateCustomPreview();
    });
    animRow.appendChild(b);
  });

  const emRow = document.createElement('div');
  emRow.className = 'custom-mini-row';
  [['ira','IRA'],['calma','CALMA'],['miedo','MIEDO'],['alegria','ALEGRÍA']].forEach(([em, lbl]) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'custom-mini-btn em-' + em + (_customPreviewEmotion === em ? ' active' : '');
    b.textContent = lbl;
    b.addEventListener('click', () => {
      _customPreviewEmotion = em;
      emRow.querySelectorAll('button').forEach(x => x.classList.toggle('active', x === b));
      Audio.sfx('switch');
      updateCustomPreview();
    });
    emRow.appendChild(b);
  });

  const toolRow = document.createElement('div');
  toolRow.className = 'custom-mini-row';
  const flipBtn = document.createElement('button');
  flipBtn.type = 'button';
  flipBtn.className = 'custom-mini-btn';
  flipBtn.textContent = 'GIRAR ⇄';
  flipBtn.addEventListener('click', () => {
    _customPreviewFacing *= -1;
    Audio.sfx('menu');
    updateCustomPreview();
  });
  toolRow.appendChild(flipBtn);

  [['none','SIN OBJ'],['cassette','CASETE'],['shield','ESCUDO'],['lantern','FAROL']].forEach(([hid, lbl]) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'custom-mini-btn' + (_customPreviewHand === hid ? ' active' : '');
    b.textContent = lbl;
    b.addEventListener('click', () => {
      _customPreviewHand = hid;
      toolRow.querySelectorAll('button[data-hand]').forEach(x => x.classList.toggle('active', x === b));
      Audio.sfx('menu');
      updateCustomPreview();
    });
    b.dataset.hand = hid;
    toolRow.appendChild(b);
  });

  bar.append(animRow, emRow, toolRow);
  previewPanel.appendChild(bar);

  // Barra interna de QA (oculta al jugador; se activa con ?debug=1 o Ctrl+Shift+D)
  const qaBar = document.createElement('div');
  qaBar.className = 'custom-qa-bar';
  const readout = document.createElement('div');
  readout.className = 'custom-qa-readout';
  readout.id = 'customQaReadout';
  readout.textContent = 'QA · idle [0/1] idle_0';

  const stepRow = document.createElement('div');
  stepRow.className = 'custom-qa-row';
  const mkBtn = (txt, fn) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'custom-mini-btn';
    b.textContent = txt;
    b.addEventListener('click', fn);
    return b;
  };
  const playBtn = mkBtn('PAUSA', () => {
    _customPreviewQA.paused = !_customPreviewQA.paused;
    if (!_customPreviewQA.paused) _customPreviewQA.manualFrameIdx = null;
    playBtn.textContent = _customPreviewQA.paused ? 'PLAY' : 'PAUSA';
    playBtn.classList.toggle('active', _customPreviewQA.paused);
    updateCustomPreview();
  });
  const prevBtn = mkBtn('◀ F-1', () => {
    const anim = _getPreviewAnimDef(_customPreviewState);
    const cur = (typeof getNaraAnimationFrame === 'function')
      ? getNaraAnimationFrame(_customPreviewState, _resolvePreviewAnimTime(_customPreviewState, _customPreviewFrame))
      : null;
    _customPreviewQA.paused = true;
    playBtn.textContent = 'PLAY';
    playBtn.classList.add('active');
    const len = anim && anim.frames ? anim.frames.length : 1;
    const baseIdx = _customPreviewQA.manualFrameIdx !== null ? _customPreviewQA.manualFrameIdx : (cur ? cur.idx : 0);
    _customPreviewQA.manualFrameIdx = (baseIdx - 1 + len) % len;
    updateCustomPreview();
  });
  const nextBtn = mkBtn('F+1 ▶', () => {
    const anim = _getPreviewAnimDef(_customPreviewState);
    const cur = (typeof getNaraAnimationFrame === 'function')
      ? getNaraAnimationFrame(_customPreviewState, _resolvePreviewAnimTime(_customPreviewState, _customPreviewFrame))
      : null;
    _customPreviewQA.paused = true;
    playBtn.textContent = 'PLAY';
    playBtn.classList.add('active');
    const len = anim && anim.frames ? anim.frames.length : 1;
    const baseIdx = _customPreviewQA.manualFrameIdx !== null ? _customPreviewQA.manualFrameIdx : (cur ? cur.idx : 0);
    _customPreviewQA.manualFrameIdx = (baseIdx + 1) % len;
    updateCustomPreview();
  });
  const resetBtn = mkBtn('↺ 0', () => {
    _customPreviewFrame = 0;
    _customPreviewQA.manualFrameIdx = _customPreviewQA.paused ? 0 : null;
    updateCustomPreview();
  });
  stepRow.append(playBtn, prevBtn, nextBtn, resetBtn);

  const toggleRow = document.createElement('div');
  toggleRow.className = 'custom-qa-row toggles';
  const ancBtn = mkBtn('PIVOTE', () => {
    _customPreviewQA.showAnchors = !_customPreviewQA.showAnchors;
    ancBtn.classList.toggle('active', _customPreviewQA.showAnchors);
    updateCustomPreview();
  });
  const bgBtn = mkBtn('FONDO', () => {
    const order = ['station', 'dark', 'light'];
    _customPreviewQA.bgMode = order[(order.indexOf(_customPreviewQA.bgMode) + 1) % order.length];
    bgBtn.textContent = _customPreviewQA.bgMode === 'station' ? 'FONDO' : (_customPreviewQA.bgMode === 'dark' ? 'NEGRO' : 'CLARO');
    updateCustomPreview();
  });
  const silBtn = mkBtn('SILUETA', () => {
    _customPreviewQA.silhouette = !_customPreviewQA.silhouette;
    silBtn.classList.toggle('active', _customPreviewQA.silhouette);
    updateCustomPreview();
  });
  toggleRow.append(ancBtn, bgBtn, silBtn);

  qaBar.append(readout, stepRow, toggleRow);
  previewPanel.appendChild(qaBar);

  // Atajo oculto Ctrl+Shift+D para QA dentro de Personalizar
  if (!window._customPreviewQaHotkeyBound) {
    window._customPreviewQaHotkeyBound = true;
    window.addEventListener('keydown', (e) => {
      if (e.ctrlKey && e.shiftKey && (e.key === 'D' || e.key === 'd')) {
        const sc = document.getElementById('customizeScreen');
        if (sc && sc.classList.contains('show')) {
          e.preventDefault();
          _customPreviewQA.enabled = !_customPreviewQA.enabled;
          _syncCustomQABar(sc);
          updateCustomPreview();
        }
      }
    });
  }
}

function renderCustomizeOptions(){
  const panel = document.getElementById('customOptions');
  if(!panel) return;
  panel.innerHTML = '';

  const wallet = document.createElement('div');
  wallet.className = 'custom-wallet';
  wallet.innerHTML = '<span>ESTRELLAS CORAZÓN</span><strong>★ ' + Math.floor(Game.memoryPoints || 0) + '</strong>';
  panel.appendChild(wallet);

  for(const [type, label] of CUSTOM_CATEGORIES){
    const group = document.createElement('div');
    group.className = 'opt-group';
    const h4 = document.createElement('h4');
    h4.textContent = label;
    group.appendChild(h4);
    const items = document.createElement('div');
    items.className = 'opt-items';
    for(const item of (WARDROBE[type] || [])){
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'opt-item';
      const unlockedList = (Game.unlockedAccessories && Game.unlockedAccessories[type]) || [];
      const unlocked = item.cost === 0 || unlockedList.includes(item.id);
      if(!unlocked) btn.classList.add('locked');
      if(Game.accessory && Game.accessory[type] === item.id) btn.classList.add('selected');

      const name = item.name || (typeof OUTFIT_NAMES !== 'undefined' && OUTFIT_NAMES[item.id]) || (typeof SCARF_NAMES !== 'undefined' && SCARF_NAMES[item.id]) || item.id;
      const hasKnownIcon = (typeof NARA_V2_ASSETS !== 'undefined' && Array.isArray(NARA_V2_ASSETS.ICON_IDS) && NARA_V2_ASSETS.ICON_IDS.includes(item.id));
      if(hasKnownIcon){
        const ic = document.createElement('img');
        ic.src = `assets/char/nara_v2/icons/${item.id}.png?v=3.4`;
        ic.alt = '';
        ic.style.cssText = 'width:16px;height:16px;image-rendering:pixelated;vertical-align:middle;margin-right:6px;';
        btn.appendChild(ic);
      }
      const span = document.createElement('span');
      span.textContent = name + (unlocked ? (Game.accessory?.[type] === item.id ? ' ✓' : '') : ' · ★' + item.cost);
      btn.appendChild(span);

      let _buyBusy = false;
      btn.addEventListener('click', () => {
        if (_buyBusy) return;
        _buyBusy = true;
        try {
          if(!Game.unlockedAccessories[type]) Game.unlockedAccessories[type] = [];
          const isOwned = item.cost === 0 || Game.unlockedAccessories[type].includes(item.id);
          if(!isOwned){
            if((Game.memoryPoints || 0) >= item.cost){
              Game.memoryPoints -= item.cost;
              Game.unlockedAccessories[type].push(item.id);
              Audio.sfx('upgrade');
              showToast('PRENDA DESBLOQUEADA', name, true);
            } else {
              Audio.sfx('menuBack');
              showToast('ESTRELLAS INSUFICIENTES', 'Necesitas ★ ' + item.cost + ' Estrellas Corazón.');
              return;
            }
          }
          Game.accessory[type] = item.id;
          Audio.sfx('menuSelect');
          if(typeof updateHeartStarsHUD === 'function') updateHeartStarsHUD(true);
          saveGame();
          renderCustomizeOptions();
          updateCustomPreview();
        } finally {
          setTimeout(() => { _buyBusy = false; }, 120);
        }
      });
      items.appendChild(btn);
    }
    group.appendChild(items);
    panel.appendChild(group);
  }
}

function updateCustomPreview(){
  const cv = document.getElementById('customPreview');
  if(!cv) return;
  const c = cv.getContext('2d');
  c.imageSmoothingEnabled = false;
  const W = cv.width, H = cv.height;
  const groundY = H - 32; // Línea de suelo fija e invariable para todos los estados

  // 1) Fondo según modo (estación / neutro oscuro / neutro claro para QA)
  if (_customPreviewQA.bgMode === 'light') {
    c.fillStyle = '#cdd6df';
    c.fillRect(0, 0, W, H);
    c.fillStyle = '#adb9c5';
    c.fillRect(0, groundY, W, H - groundY);
    c.fillStyle = '#536875';
    c.fillRect(0, groundY, W, 2);
  } else if (_customPreviewQA.bgMode === 'dark') {
    c.fillStyle = '#12161d';
    c.fillRect(0, 0, W, H);
    c.fillStyle = '#1a212b';
    c.fillRect(0, groundY, W, H - groundY);
    c.fillStyle = '#4c6070';
    c.fillRect(0, groundY, W, 2);
  } else {
    c.fillStyle = '#0e161c';
    c.fillRect(0, 0, W, H);
    // Plataforma pixel-art del Andén Cero con línea de suelo nítida
    c.fillStyle = '#17232b';
    c.fillRect(0, groundY, W, H - groundY);
    c.fillStyle = '#536875';
    c.fillRect(0, groundY, W, 2);
    c.fillStyle = '#243440';
    for (let tx = 8; tx < W; tx += 24) c.fillRect(tx, groundY + 8, 12, 2);
    // Halo sutil detrás de Nara (cuadrado/degradado suave que no invade la mochila)
    const emInfo = (typeof EMOTION_INFO !== 'undefined' && EMOTION_INFO[_customPreviewEmotion]) || { glow: '#dfbf7b' };
    c.save();
    c.globalAlpha = 0.08;
    c.fillStyle = emInfo.glow;
    c.fillRect(16, 18, W - 32, groundY - 22);
    c.restore();
  }

  // 2) Renderizado unificado con escala entera EXACTA (drawScale = 3.0 -> 0 mixels)
  const drawFn = (typeof drawNaraGameplay === 'function') ? drawNaraGameplay : (typeof drawNara === 'function' ? drawNara : null);
  const animTime = _resolvePreviewAnimTime(_customPreviewState, _customPreviewFrame);

  if (drawFn) {
    const atlas = (typeof NaraRework !== 'undefined' && NaraRework.getAtlas) ? NaraRework.getAtlas() : null;
    const baseDrawScale = (atlas && atlas.drawScale) ? atlas.drawScale : 0.85;
    // Escala entera exacta 3x por píxel de sprite (3.0 / 0.85) -> nitidez pixel-art 100%
    const scale = 3.0 / baseDrawScale;
    const hitW = (typeof NARA_HITBOX_W !== 'undefined' ? NARA_HITBOX_W : 18) * scale;
    const hitH = (_customPreviewState === 'crouch'
      ? ((typeof CFG !== 'undefined' && CFG.CROUCH_H) || 16)
      : (typeof NARA_HITBOX_H !== 'undefined' ? NARA_HITBOX_H : 26)) * scale;
    const x = Math.round(W / 2 - hitW / 2);
    const y = Math.round(groundY - hitH);
    const previewAcc = { ...(Game.accessory || {}), hand: _customPreviewHand };
    const previewFx = {
      debugAnchors: _customPreviewQA.showAnchors,
      hitFlashColor: _customPreviewQA.silhouette ? '#e6eef5' : null,
      hitFlashAlpha: _customPreviewQA.silhouette ? 1 : 0,
    };
    drawFn(c, x, y, _customPreviewState, animTime, _customPreviewEmotion, _customPreviewFacing, 1, scale, previewAcc, previewFx);
  }

  // 3) Guía opcional de centro y suelo en modo QA
  if (_customPreviewQA.showAnchors) {
    c.save();
    c.fillStyle = 'rgba(255, 92, 92, 0.55)';
    c.fillRect(Math.round(W / 2), 0, 1, H);
    c.fillStyle = 'rgba(98, 212, 232, 0.8)';
    c.fillRect(0, groundY, W, 1);
    c.restore();
  }

  // 4) Actualizar lectura de frame QA si existe
  const readout = document.getElementById('customQaReadout');
  if (readout && typeof getNaraAnimationFrame === 'function') {
    const rf = getNaraAnimationFrame(_customPreviewState, animTime);
    const total = rf && rf.anim && rf.anim.frames ? rf.anim.frames.length : 1;
    const idx = rf ? rf.idx : 0;
    const name = rf ? rf.name : '?';
    readout.textContent = `${_customPreviewState} [${idx + 1}/${total}] ${name}`;
  }
}

// API de automatización / QA para pruebas deterministas
window.CustomPreviewQA = {
  setState(st) {
    _customPreviewState = st;
    _customPreviewFrame = 0;
    _customPreviewQA.manualFrameIdx = null;
    updateCustomPreview();
  },
  setFrameIndex(idx) {
    _customPreviewQA.paused = true;
    _customPreviewQA.manualFrameIdx = idx;
    updateCustomPreview();
  },
  setDebug(opts = {}) {
    if (opts.enabled !== undefined) _customPreviewQA.enabled = !!opts.enabled;
    if (opts.paused !== undefined) _customPreviewQA.paused = !!opts.paused;
    if (opts.showAnchors !== undefined) _customPreviewQA.showAnchors = !!opts.showAnchors;
    if (opts.bgMode !== undefined) _customPreviewQA.bgMode = opts.bgMode;
    if (opts.silhouette !== undefined) _customPreviewQA.silhouette = !!opts.silhouette;
    _syncCustomQABar();
    updateCustomPreview();
  },
};
