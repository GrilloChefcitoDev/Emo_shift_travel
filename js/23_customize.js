/* ============================================================
   EMO-SHIFT TRAVEL — MÓDULO 23: PERSONALIZACIÓN FUNCIONAL v2
   ------------------------------------------------------------
   Guardarropa completo con vista previa animada en vivo del
   nuevo sprite pixel-art 64x64 de Nara:
     • Categorías: ATUENDO (8), BUFANDA (7), ACCESORIO (6),
       ESPALDA (2: sin mochila / mochila de viaje).
     • Controles de prueba en vivo: 6 poses (REPOSO, CORRER,
       SALTAR, AGACHAR, DASH, HABLAR), 4 emociones, giro ⇄ y
       previsualización de objeto en mano (casete, poción,
       escudo, farol).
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

function stopCustomPreviewLoop(){
  if(_customPreviewRaf){ cancelAnimationFrame(_customPreviewRaf); _customPreviewRaf = null; }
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
  renderCustomizeOptions();
  screen.classList.add('show');

  stopCustomPreviewLoop();
  const tick = () => {
    if(!screen.classList.contains('show')){ _customPreviewRaf = null; return; }
    _customPreviewFrame++;
    updateCustomPreview();
    _customPreviewRaf = requestAnimationFrame(tick);
  };
  _customPreviewRaf = requestAnimationFrame(tick);
}

function ensureCustomPreviewControls(screen){
  const previewPanel = screen.querySelector('.preview-panel');
  if(!previewPanel || previewPanel.querySelector('.custom-preview-bar')) return;
  const bar = document.createElement('div');
  bar.className = 'custom-preview-bar';

  const animRow = document.createElement('div');
  animRow.className = 'custom-mini-row';
  [['idle','REPOSO'],['run','CORRER'],['jump','SALTAR'],['crouch','AGACHAR'],['dash','DASH'],['talk','HABLAR']].forEach(([st, lbl]) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'custom-mini-btn' + (_customPreviewState === st ? ' active' : '');
    b.textContent = lbl;
    b.dataset.prevState = st;
    b.addEventListener('click', () => {
      _customPreviewState = st;
      animRow.querySelectorAll('button').forEach(x => x.classList.toggle('active', x === b));
      Audio.sfx('menu');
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
    });
    b.dataset.hand = hid;
    toolRow.appendChild(b);
  });

  bar.append(animRow, emRow, toolRow);
  previewPanel.appendChild(bar);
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
      const iconImg = (typeof NARA_V2_ASSETS !== 'undefined') ? NARA_V2_ASSETS.getIcon(item.id) : null;
      if(iconImg){
        const ic = document.createElement('img');
        ic.src = iconImg.src;
        ic.alt = '';
        ic.style.cssText = 'width:16px;height:16px;image-rendering:pixelated;vertical-align:middle;margin-right:6px;';
        btn.appendChild(ic);
      }
      const span = document.createElement('span');
      span.textContent = name + (unlocked ? (Game.accessory?.[type] === item.id ? ' ✓' : '') : ' · ★' + item.cost);
      btn.appendChild(span);

      btn.addEventListener('click', () => {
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
  c.fillStyle = '#0e161c';
  c.fillRect(0, 0, cv.width, cv.height);
  // Fondo de andén nocturno con línea de suelo clara
  c.fillStyle = '#17232b';
  c.fillRect(0, cv.height - 40, cv.width, 40);
  c.fillStyle = '#536875';
  c.fillRect(0, cv.height - 40, cv.width, 2);
  // Luz cálida de farol detrás de Nara
  const emInfo = (typeof EMOTION_INFO !== 'undefined' && EMOTION_INFO[_customPreviewEmotion]) || { glow: '#dfbf7b' };
  c.save();
  c.globalAlpha = 0.14;
  c.fillStyle = emInfo.glow;
  c.beginPath();
  c.arc(cv.width / 2, cv.height - 96, 56, 0, Math.PI * 2);
  c.fill();
  c.restore();

  if(typeof drawNara === 'function'){
    const scale = 2.65;
    const hitW = (typeof NARA_HITBOX_W !== 'undefined' ? NARA_HITBOX_W : 18) * scale;
    const hitH = (_customPreviewState === 'crouch' ? (CFG.CROUCH_H || 16) : (typeof NARA_HITBOX_H !== 'undefined' ? NARA_HITBOX_H : 26)) * scale;
    const x = Math.round(cv.width / 2 - hitW / 2);
    const y = Math.round(cv.height - 40 - hitH);
    const previewAcc = { ...(Game.accessory || {}), hand: _customPreviewHand };
    drawNara(c, x, y, _customPreviewState, _customPreviewFrame * 1.0, _customPreviewEmotion, _customPreviewFacing, 1, scale, previewAcc, null);
  }
}
