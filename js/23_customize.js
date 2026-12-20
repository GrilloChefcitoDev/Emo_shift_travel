/* ============================================================
   EMO-SHIFT TRAVEL — MÓDULO 23: PERSONALIZACIÓN FUNCIONAL
   ------------------------------------------------------------
   Guardarropa real con vista previa animada en vivo del sprite
   pixel-art de Nara (Idle, Correr, Saltar, Dash) y 4 emociones.
   Atuendos, bufandas y accesorios anclados directamente en
   NARA_PNG (05c3_nara_png.js) y persistidos en guardado.
   ============================================================ */
"use strict";

const CUSTOM_CATEGORIES = [
  ['outfit', 'ATUENDO'],
  ['scarf',  'BUFANDA'],
  ['hat',    'ACCESORIO'],
];

let _customPreviewState = 'idle';
let _customPreviewEmotion = 'ira';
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
  [['idle','REPOSO'],['run','CORRER'],['jump','SALTAR'],['dash','DASH']].forEach(([st, lbl]) => {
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
  bar.append(animRow, emRow);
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
      btn.textContent = name + (unlocked ? (Game.accessory?.[type] === item.id ? ' ✓' : '') : ' · ★' + item.cost);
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
  // Fondo sutil de andén nocturno
  c.fillStyle = '#17232b';
  c.fillRect(0, cv.height - 44, cv.width, 44);
  c.fillStyle = '#485a62';
  c.fillRect(0, cv.height - 44, cv.width, 2);
  // Luz cálida de farol detrás de Nara
  const emInfo = (typeof EMOTION_INFO !== 'undefined' && EMOTION_INFO[_customPreviewEmotion]) || { glow: '#dfbf7b' };
  c.save();
  c.globalAlpha = 0.14;
  c.fillStyle = emInfo.glow;
  c.beginPath();
  c.arc(cv.width / 2, cv.height - 96, 52, 0, Math.PI * 2);
  c.fill();
  c.restore();

  if(typeof drawNara === 'function'){
    const scale = 3.2;
    const hitW = (typeof NARA_HITBOX_W !== 'undefined' ? NARA_HITBOX_W : 18) * scale;
    const hitH = (typeof NARA_HITBOX_H !== 'undefined' ? NARA_HITBOX_H : 26) * scale;
    const x = Math.round(cv.width / 2 - hitW / 2);
    const y = Math.round(cv.height - 44 - hitH);
    drawNara(c, x, y, _customPreviewState, _customPreviewFrame * 1.1, _customPreviewEmotion, 1, 1, scale, Game.accessory, null);
  }
}
