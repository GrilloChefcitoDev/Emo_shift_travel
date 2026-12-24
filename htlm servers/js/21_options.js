/* ============================================================
   EMO-SHIFT TRAVEL v9.2 — MÓDULO 21: OPTIONS
   ------------------------------------------------------------
   v9.2 — Cambios:
   • Cada opción tiene descripción legible (HTML opt-help).
   • debugMode: alterna la superposición de depuración (hitbox,
     velocidad, estado) — útil para reproducir bugs.
   • btnResetProgress: llama a resetAllProgress() tras confirmación.
   • Carga valores iniciales desde Game.settings (incluido el
     nuevo flag debugMode).
   ============================================================ */
"use strict";

function formatShakeLabel(pct){
  const n = Math.round(Number(pct) || 0);
  return n <= 0 ? '0% · OFF' : n + '%';
}

function showOptions(){
  hideAllOverlays();
  document.getElementById('optionsScreen').classList.add('show');
  document.getElementById('volMusic').value = Game.settings.musicVol * 100;
  document.getElementById('volMusicVal').textContent = Math.round(Game.settings.musicVol * 100);
  document.getElementById('volSfx').value = Game.settings.sfxVol * 100;
  document.getElementById('volSfxVal').textContent = Math.round(Game.settings.sfxVol * 100);
  const shakePct = Math.round(Game.settings.shakeAmount * 100);
  document.getElementById('shakeAmount').value = shakePct;
  document.getElementById('shakeAmountVal').textContent = formatShakeLabel(shakePct);
  document.getElementById('assistJump').value = Game.settings.assistJump * 100;
  document.getElementById('assistJumpVal').textContent = Math.round(Game.settings.assistJump * 100);
  const tsEl = document.getElementById('textSpeed');
  if(tsEl) tsEl.value = Game.settings.textSpeed || 'normal';
  const qteEl = document.getElementById('qteMode');
  if(qteEl) qteEl.value = Game.settings.qteMode || 'normal';
  const softEl = document.getElementById('softenIntense');
  if(softEl) softEl.value = Game.settings.softenIntenseScenes ? 'yes' : 'no';
  const skipEl = document.getElementById('skipSeenCin');
  if(skipEl) skipEl.value = Game.settings.skipSeenCinematics ? 'yes' : 'no';
  document.getElementById('showFps').value = Game.settings.showFps ? 'yes' : 'no';
  document.getElementById('reduceFx').value = Game.settings.reduceFx ? 'yes' : 'no';
  const dbgEl = document.getElementById('debugMode');
  if(dbgEl) dbgEl.value = Game.settings.debugMode ? 'yes' : 'no';
}

let _shakePreviewTimer = null;
function bindOptions(){
  document.getElementById('volMusic').addEventListener('input', e => {
    Game.settings.musicVol = e.target.value / 100;
    document.getElementById('volMusicVal').textContent = e.target.value;
    Audio.setMusicVol(Game.settings.musicVol); saveGame();
  });
  document.getElementById('volSfx').addEventListener('input', e => {
    Game.settings.sfxVol = e.target.value / 100;
    document.getElementById('volSfxVal').textContent = e.target.value;
    Audio.setSfxVol(Game.settings.sfxVol); saveGame();
  });
  document.getElementById('shakeAmount').addEventListener('input', e => {
    const pct = Number(e.target.value) || 0;
    Game.settings.shakeAmount = pct / 100;
    if(Game.settings.shakeAmount <= 0 && Game.camera) Game.camera.shake = 0;
    document.getElementById('shakeAmountVal').textContent = formatShakeLabel(pct);
    const list = document.querySelector('#optionsScreen .options-list');
    if(list){
      list.style.setProperty('--preview-px', Math.max(1, Math.round(pct * 0.035)) + 'px');
      list.classList.remove('shake-preview');
      if(pct > 0 && !Game.settings.reduceFx){
        void list.offsetWidth;
        list.classList.add('shake-preview');
        clearTimeout(_shakePreviewTimer);
        _shakePreviewTimer = setTimeout(() => list.classList.remove('shake-preview'), 180);
      }
    }
    saveGame();
  });
  document.getElementById('assistJump').addEventListener('input', e => {
    Game.settings.assistJump = e.target.value / 100;
    document.getElementById('assistJumpVal').textContent = e.target.value; saveGame();
  });
  const tsSel = document.getElementById('textSpeed');
  if(tsSel) tsSel.addEventListener('change', e => { Game.settings.textSpeed = e.target.value || 'normal'; saveGame(); });
  const qteSel = document.getElementById('qteMode');
  if(qteSel) qteSel.addEventListener('change', e => { Game.settings.qteMode = e.target.value || 'normal'; saveGame(); });
  const softSel = document.getElementById('softenIntense');
  if(softSel) softSel.addEventListener('change', e => { Game.settings.softenIntenseScenes = e.target.value === 'yes'; saveGame(); });
  const skipSel = document.getElementById('skipSeenCin');
  if(skipSel) skipSel.addEventListener('change', e => { Game.settings.skipSeenCinematics = e.target.value === 'yes'; saveGame(); });
  document.getElementById('showFps').addEventListener('change', e => { Game.settings.showFps = e.target.value === 'yes'; saveGame(); });
  document.getElementById('reduceFx').addEventListener('change', e => { Game.settings.reduceFx = e.target.value === 'yes'; saveGame(); });
  const dbgSel = document.getElementById('debugMode');
  if(dbgSel) dbgSel.addEventListener('change', e => { Game.settings.debugMode = e.target.value === 'yes'; saveGame(); });
  // v9.2 — Reset progreso (con confirmación)
  const btnReset = document.getElementById('btnResetProgress');
  if(btnReset){
    btnReset.addEventListener('click', () => {
      // Doble-clic para confirmar (evita popup de confirm())
      if(btnReset.dataset.confirming === '1'){
        resetAllProgress();
        btnReset.textContent = 'RESETEAR';
        btnReset.dataset.confirming = '';
        showToast('PROGRESO BORRADO', 'El guardado se ha reiniciado.');
        // Volver al menú tras reset
        setTimeout(() => showMainMenu(), 1000);
      } else {
        btnReset.textContent = '¿CONFIRMAR?';
        btnReset.dataset.confirming = '1';
        setTimeout(() => {
          if(btnReset.dataset.confirming === '1'){
            btnReset.textContent = 'RESETEAR';
            btnReset.dataset.confirming = '';
          }
        }, 3000);
      }
    });
  }
}
