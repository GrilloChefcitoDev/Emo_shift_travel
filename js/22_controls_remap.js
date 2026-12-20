/* ============================================================
   EMO-SHIFT TRAVEL v9.2 — MÓDULO 22: CONTROLS REMAP
   ------------------------------------------------------------
   v9.2 — Usa el nuevo esquema (code, label) y muestra etiquetas
   legibles por tecla. Si la acción no tiene tecla asignada (array
   vacío tras conflicto), muestra "—".
   ============================================================ */
"use strict";

function showControls(){
  hideAllOverlays();
  renderControlsScreen();
  document.getElementById('controlsScreen').classList.add('show');
}

function renderControlsScreen(){
  const grid = document.getElementById('remapGrid');
  grid.innerHTML = '';
  const actions = ['left','right','up','down','crouch','jump','dash','interact','inventory','potion','emotion1','emotion2','emotion3','emotion4','pause','respawn'];
  actions.forEach(action => {
    const label1 = document.createElement('label'); label1.textContent = Controls.labels[action] || action;
    grid.appendChild(label1);
    const btn1 = document.createElement('button'); btn1.className = 'remap-btn';
    btn1.textContent = Controls.primaryLabel('p1', action);
    if(pendingRemap === action && pendingRemapPlayer === 'p1') btn1.classList.add('listening');
    btn1.addEventListener('click', () => { pendingRemap = action; pendingRemapPlayer = 'p1'; Audio.sfx('menu'); renderControlsScreen(); });
    grid.appendChild(btn1);
    const tag2 = document.createElement('div'); tag2.className = 'player-tag'; tag2.textContent = 'P2';
    grid.appendChild(tag2);
    const btn2 = document.createElement('button'); btn2.className = 'remap-btn';
    btn2.textContent = Controls.primaryLabel('p2', action);
    if(pendingRemap === action && pendingRemapPlayer === 'p2') btn2.classList.add('listening');
    btn2.addEventListener('click', () => { pendingRemap = action; pendingRemapPlayer = 'p2'; Audio.sfx('menu'); renderControlsScreen(); });
    grid.appendChild(btn2);
  });
}

// Compat con código legacy que llame keyLabel(k).
// v9.2: ya no es la fuente de verdad (los labels vienen de
// codeToLabel en 03_controls.js), pero se mantiene por si otros
// módulos la referencian.
function keyLabel(k){
  if(!k) return '—';
  if(k === ' ') return 'ESPACIO';
  if(k === 'arrowleft') return '←';
  if(k === 'arrowright') return '→';
  if(k === 'arrowup') return '↑';
  if(k === 'arrowdown') return '↓';
  if(k === 'shift') return 'SHIFT';
  if(k === 'control') return 'CTRL';
  if(k === 'escape') return 'ESC';
  if(k === 'enter') return 'ENTER';
  if(k === 'numpad0') return 'NUM0';
  if(k === 'numpad1') return 'NUM1';
  if(k === 'numpad2') return 'NUM2';
  if(k === 'numpad3') return 'NUM3';
  if(k === 'numpad4') return 'NUM4';
  return k.toUpperCase();
}
