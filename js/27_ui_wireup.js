/* ============================================================
   EMO-SHIFT TRAVEL v9.2 — MÓDULO 27: WIRE UP UI
   ------------------------------------------------------------
   v9.2 — Cambios:
   • pendingScreenTimers: array con todos los setTimeout usados
     para transiciones (difficulty → level select, co-op → diff,
     completeLevel → showLevelSelect, retry/quit). Al cambiar de
     pantalla se cancelan todos, así el usuario no puede pulsar
     "VOLVER" dos veces y acabar con dos transiciones
     superpuestas.
   • Wrapper scheduleScreen(fn, ms): registra el timer y lo ejecuta.
   • cancelPendingScreenTimers(): cancela todo.
   ============================================================ */
"use strict";

// v9.2 — Timers pendientes de transición entre pantallas.
let pendingScreenTimers = [];

function scheduleScreen(fn, ms){
  const id = setTimeout(() => {
    // Eliminar el id del array al dispararse
    pendingScreenTimers = pendingScreenTimers.filter(x => x !== id);
    fn();
  }, ms);
  pendingScreenTimers.push(id);
  return id;
}

function cancelPendingScreenTimers(){
  for(const id of pendingScreenTimers){
    clearTimeout(id);
  }
  pendingScreenTimers = [];
}

// v9.2 NOTA: la cancellation de timers se invoca desde
// hideAllOverlays() en 20_screens.js (no se redefine aquí —
// redefinirla creaba recursión infinita por hoisting de JS).

function initUI(){
  Audio.settings.musicVol = Game.settings.musicVol;
  Audio.settings.sfxVol = Game.settings.sfxVol;
  const initAudioOnce = () => {
    Audio.init(); Audio.resume();
    window.removeEventListener('click', initAudioOnce);
    window.removeEventListener('keydown', initAudioOnce);
  };
  window.addEventListener('click', initAudioOnce);
  window.addEventListener('keydown', initAudioOnce);

  // Main menu
  document.getElementById('btnPlay').addEventListener('click', () => {
    setSessionMode('single');
    document.getElementById('p2Hud').classList.remove('show');
    Audio.init(); Audio.resume(); Audio.sfx('menuSelect');
    if(!localStorage.getItem('emoShift_v3_storySeen')){
      localStorage.setItem('emoShift_v3_storySeen', '1');
      showStoryIntro();
    } else {
      showDifficultySelect();
    }
  });
  document.getElementById('btnMultiplayer').addEventListener('click', () => { Audio.init(); Audio.resume(); Audio.sfx('menuSelect'); showMultiplayer(); });
  document.getElementById('btnCustomize').addEventListener('click', () => { Audio.init(); Audio.resume(); Audio.sfx('menuSelect'); showCustomize(); });
  document.getElementById('btnUpgrades').addEventListener('click', () => { Audio.init(); Audio.resume(); Audio.sfx('menuSelect'); showUpgrades(); });
  document.getElementById('btnAchievements').addEventListener('click', () => { Audio.init(); Audio.resume(); Audio.sfx('menuSelect'); showAchievements(); });
  document.getElementById('btnOptions').addEventListener('click', () => { Audio.init(); Audio.resume(); Audio.sfx('menuSelect'); showOptions(); });
  document.getElementById('btnControls').addEventListener('click', () => { Audio.init(); Audio.resume(); Audio.sfx('menuSelect'); showControls(); });
  document.getElementById('btnCredits').addEventListener('click', () => { Audio.init(); Audio.resume(); Audio.sfx('menuSelect'); showCreditsScreen(); });

  // Story
  document.getElementById('storyNext').addEventListener('click', () => {
    if(typeof advanceStoryBeat === 'function') advanceStoryBeat();
    else { Audio.sfx('menu'); storyIndex++; renderStoryFrame(); }
  });
  document.getElementById('storySkip').addEventListener('click', () => { Audio.sfx('menu'); storyIndex = STORY_INTRO.length; renderStoryFrame(); });
  const storyQteBtn = document.getElementById('storyQteBtn');
  if(storyQteBtn) storyQteBtn.addEventListener('click', () => { if(typeof triggerStoryQTE === 'function') triggerStoryQTE(); });

  // Difficulty
  document.querySelectorAll('#difficultySelect .diff-card').forEach(card => {
    card.addEventListener('click', () => {
      Audio.sfx('menuSelect');
      document.querySelectorAll('#difficultySelect .diff-card').forEach(c => c.classList.remove('focused'));
      card.classList.add('focused');
      Game.difficulty = card.dataset.diff;
      // v9.2: usa scheduleScreen para que al pulsar VOLVER no se
      // acumule el timer y dispare showLevelSelect() de todas formas.
      scheduleScreen(() => { showLevelSelect(); }, 400);
    });
  });
  document.getElementById('btnBackFromDiff').addEventListener('click', () => { Audio.sfx('menu'); showMainMenu(); });

  // Level select
  document.getElementById('btnBackFromLevels').addEventListener('click', () => { Audio.sfx('menu'); showMainMenu(); });

  // Customize
  document.getElementById('btnBackFromCustom').addEventListener('click', () => { Audio.sfx('menu'); showMainMenu(); });

  // Achievements
  document.getElementById('btnBackFromAch').addEventListener('click', () => { Audio.sfx('menu'); showMainMenu(); });

  // Upgrades
  document.getElementById('btnBackFromUpg').addEventListener('click', () => { Audio.sfx('menu'); showMainMenu(); });

  // Multiplayer
  document.getElementById('btnLocalCoop').addEventListener('click', () => {
    Audio.sfx('menuSelect');
    setSessionMode('local-coop');
    document.getElementById('mpStatus').textContent = 'CO-OP LOCAL ACTIVADO';
    scheduleScreen(() => { showDifficultySelect(); }, 800);
  });
  document.getElementById('btnOnlineMP').addEventListener('click', () => {
    document.getElementById('onlineLobby').classList.toggle('show');
  });
  document.getElementById('btnOnlineHost').addEventListener('click', () => {
    OnlineCoop.connect('host');
  });
  document.getElementById('btnOnlineJoin').addEventListener('click', () => {
    OnlineCoop.connect('join');
  });
  document.getElementById('btnOnlineDisconnect').addEventListener('click', () => OnlineCoop.disconnect());
  document.getElementById('btnOnlineStart').addEventListener('click', () => {
    if(OnlineCoop.role !== 'host') return;
    Audio.sfx('menuSelect');
    showDifficultySelect();
  });
  document.getElementById('btnBackFromMP').addEventListener('click', () => {
    Audio.sfx('menu');
    setSessionMode('single');
    showMainMenu();
  });

  // Options
  document.getElementById('btnBackFromOptions').addEventListener('click', () => {
    Audio.sfx('menu');
    if(Game.state === 'paused') document.getElementById('pauseScreen').classList.add('show');
    else showMainMenu();
  });

  // Controls
  document.getElementById('btnBackFromControls').addEventListener('click', () => {
    Audio.sfx('menu');
    if(Game.state === 'paused') document.getElementById('pauseScreen').classList.add('show');
    else showMainMenu();
  });
  document.getElementById('btnResetControls').addEventListener('click', () => { Controls.reset(); Audio.sfx('menuSelect'); renderControlsScreen(); });

  // Pause
  document.getElementById('btnResume').addEventListener('click', () => { Audio.sfx('menu'); resumeGame(); });
  document.getElementById('btnPauseOptions').addEventListener('click', () => { Audio.sfx('menuSelect'); hideAllOverlays(); showOptions(); });
  document.getElementById('btnPauseControls').addEventListener('click', () => { Audio.sfx('menuSelect'); hideAllOverlays(); showControls(); });
  document.getElementById('btnRestartLevel').addEventListener('click', () => { Audio.sfx('menuSelect'); restartLevel(); });
  document.getElementById('btnQuitToMenu').addEventListener('click', () => { Audio.sfx('menuSelect'); quitToMenu(); });

  // Cinematic
  document.getElementById('cinemaNext').addEventListener('click', () => {
    if(typeof advanceCinematic === 'function') advanceCinematic();
    else { Audio.sfx('menu'); cinemaIndex++; renderCinematicFrame(); }
  });

  // Game over
  document.getElementById('btnRetry').addEventListener('click', () => { Audio.sfx('menuSelect'); hideAllOverlays(); restartLevel(); });
  document.getElementById('btnGameOverMenu').addEventListener('click', () => { Audio.sfx('menuSelect'); hideAllOverlays(); showMainMenu(); });

  // Victory
  document.getElementById('btnVictoryCredits').addEventListener('click', () => { Audio.sfx('menuSelect'); showCreditsScreen(); });
  document.getElementById('btnVictoryMenu').addEventListener('click', () => { Audio.sfx('menuSelect'); hideAllOverlays(); showMainMenu(); });

  // Credits
  document.getElementById('btnBackFromCredits').addEventListener('click', () => { Audio.sfx('menu'); showMainMenu(); });

  bindOptions();
  showMainMenu();
}

