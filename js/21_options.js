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

function showOptions(){
  hideAllOverlays();
  document.getElementById('optionsScreen').classList.add('show');
  document.getElementById('volMusic').value = Game.settings.musicVol * 100;
  document.getElementById('volMusicVal').textContent = Math.round(Game.settings.musicVol * 100);
  document.getElementById('volSfx').value = Game.settings.sfxVol * 100;
  document.getElementById('volSfxVal').textContent = Math.round(Game.settings.sfxVol * 100);
  document.getElementById('shakeAmount').value = Math.round(Game.settings.shakeAmount * 100);
  document.getElementById('shakeAmountVal').textContent = Math.round(Game.settings.shakeAmount * 100) + '%';
  document.getElementById('assistJump').value = Game.settings.assistJump * 100;
  document.getElementById('assistJumpVal').textContent = Math.round(Game.settings.assistJump * 100);
  document.getElementById('showFps').value = Game.settings.showFps ? 'yes' : 'no';
  document.getElementById('reduceFx').value = Game.settings.reduceFx ? 'yes' : 'no';
  const dbgEl = document.getElementById('debugMode');
  if(dbgEl) dbgEl.value = Game.settings.debugMode ? 'yes' : 'no';
}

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
    Game.settings.shakeAmount = Number(e.target.value) / 100;
    document.getElementById('shakeAmountVal').textContent = e.target.value + '%'; saveGame();
  });
  document.getElementById('assistJump').addEventListener('input', e => {
    Game.settings.assistJump = e.target.value / 100;
    document.getElementById('assistJumpVal').textContent = e.target.value; saveGame();
  });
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
