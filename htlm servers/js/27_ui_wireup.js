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
  const btnContinue = document.getElementById('btnContinue');
  if(btnContinue){
    btnContinue.addEventListener('click', () => {
      setSessionMode('single');
      document.getElementById('p2Hud').classList.remove('show');
      Audio.playUi('confirm');
      showLevelSelect();
    });
  }
  document.getElementById('btnPlay').addEventListener('click', () => {
    setSessionMode('single');
    document.getElementById('p2Hud').classList.remove('show');
    Audio.playUi('confirm');
    const launchStory = () => {
      localStorage.setItem('emoShift_v3_storySeen', '1');
      showStoryIntro();
    };
    if(!Game.contentWarningAccepted && typeof showContentWarning === 'function'){
      showContentWarning(launchStory);
    } else {
      launchStory();
    }
  });
  const btnCampaignMap = document.getElementById('btnCampaignMap');
  if(btnCampaignMap) btnCampaignMap.addEventListener('click', () => { Audio.playUi('confirm'); showLevelSelect(); });
  const btnJournal = document.getElementById('btnJournal');
  if(btnJournal) btnJournal.addEventListener('click', () => { Audio.playUi('confirm'); if(typeof showJournalScreen === 'function') showJournalScreen(); });
  const btnBestiaryMenu = document.getElementById('btnBestiaryMenu');
  if(btnBestiaryMenu) btnBestiaryMenu.addEventListener('click', () => { Audio.playUi('confirm'); hideAllOverlays(); if(typeof toggleBestiary === 'function') toggleBestiary(); });
  document.getElementById('btnMultiplayer').addEventListener('click', () => { Audio.playUi('confirm'); showMultiplayer(); });
  document.getElementById('btnCustomize').addEventListener('click', () => { Audio.playUi('confirm'); showCustomize(); });
  document.getElementById('btnUpgrades').addEventListener('click', () => { Audio.playUi('confirm'); showUpgrades(); });
  document.getElementById('btnAchievements').addEventListener('click', () => { Audio.playUi('confirm'); showAchievements(); });
  document.getElementById('btnOptions').addEventListener('click', () => { Audio.playUi('confirm'); showOptions(); });
  document.getElementById('btnControls').addEventListener('click', () => { Audio.playUi('confirm'); showControls(); });
  document.getElementById('btnCredits').addEventListener('click', () => { Audio.playUi('confirm'); showCreditsScreen(); });

  // Story
  document.getElementById('storyNext').addEventListener('click', () => {
    if(typeof advanceStoryBeat === 'function') advanceStoryBeat();
    else { Audio.playUi('click'); storyIndex++; renderStoryFrame(); }
  });
  document.getElementById('storySkip').addEventListener('click', () => { Audio.playUi('back'); storyIndex = STORY_INTRO.length; renderStoryFrame(); });
  const storyQteBtn = document.getElementById('storyQteBtn');
  if(storyQteBtn) storyQteBtn.addEventListener('click', () => { if(typeof triggerStoryQTE === 'function') triggerStoryQTE(); });

  // Difficulty
  document.querySelectorAll('#difficultySelect .diff-card').forEach(card => {
    card.addEventListener('click', () => {
      Audio.playUi('confirm');
      document.querySelectorAll('#difficultySelect .diff-card').forEach(c => c.classList.remove('focused'));
      card.classList.add('focused');
      Game.difficulty = card.dataset.diff;
      // v9.2: usa scheduleScreen para que al pulsar VOLVER no se
      // acumule el timer y dispare showLevelSelect() de todas formas.
      scheduleScreen(() => { showLevelSelect(); }, 400);
    });
  });
  document.getElementById('btnBackFromDiff').addEventListener('click', () => { Audio.playUi('back'); showMainMenu(); });

  // Level select
  document.getElementById('btnBackFromLevels').addEventListener('click', () => { Audio.playUi('back'); showMainMenu(); });

  // Customize
  document.getElementById('btnBackFromCustom').addEventListener('click', () => { Audio.playUi('back'); showMainMenu(); });

  // Achievements
  document.getElementById('btnBackFromAch').addEventListener('click', () => { Audio.playUi('back'); showMainMenu(); });

  // Upgrades
  document.getElementById('btnBackFromUpg').addEventListener('click', () => { Audio.playUi('back'); showMainMenu(); });

  // Multiplayer
  document.getElementById('btnLocalCoop').addEventListener('click', () => {
    Audio.playUi('confirm');
    setSessionMode('local-coop');
    document.getElementById('mpStatus').textContent = 'CO-OP LOCAL ACTIVADO';
    scheduleScreen(() => { showDifficultySelect(); }, 800);
  });
  document.getElementById('btnOnlineMP').addEventListener('click', () => {
    Audio.playUi('tab');
    document.getElementById('onlineLobby').classList.toggle('show');
  });
  document.getElementById('btnOnlineHost').addEventListener('click', () => {
    Audio.playUi('confirm');
    OnlineCoop.connect('host');
  });
  document.getElementById('btnOnlineJoin').addEventListener('click', () => {
    Audio.playUi('confirm');
    OnlineCoop.connect('join');
  });
  document.getElementById('btnOnlineDisconnect').addEventListener('click', () => { Audio.playUi('back'); OnlineCoop.disconnect(); });
  document.getElementById('btnOnlineStart').addEventListener('click', () => {
    if(OnlineCoop.role !== 'host') return;
    Audio.playUi('confirm');
    showDifficultySelect();
  });
  document.getElementById('btnBackFromMP').addEventListener('click', () => {
    Audio.playUi('back');
    setSessionMode('single');
    showMainMenu();
  });

  // Options
  document.getElementById('btnBackFromOptions').addEventListener('click', () => {
    Audio.playUi('back');
    if(Game.state === 'paused') document.getElementById('pauseScreen').classList.add('show');
    else showMainMenu();
  });

  // Controls
  document.getElementById('btnBackFromControls').addEventListener('click', () => {
    Audio.playUi('back');
    if(Game.state === 'paused') document.getElementById('pauseScreen').classList.add('show');
    else showMainMenu();
  });
  document.getElementById('btnResetControls').addEventListener('click', () => { Controls.reset(); Audio.playUi('confirm'); renderControlsScreen(); });

  // Pause
  document.getElementById('btnResume').addEventListener('click', () => { Audio.playUi('confirm'); resumeGame(); });
  document.getElementById('btnPauseBestiary').addEventListener('click', () => { Audio.playUi('confirm'); hideAllOverlays(); toggleBestiary(); });
  document.getElementById('btnPauseOptions').addEventListener('click', () => { Audio.playUi('confirm'); hideAllOverlays(); showOptions(); });
  document.getElementById('btnPauseControls').addEventListener('click', () => { Audio.playUi('confirm'); hideAllOverlays(); showControls(); });
  document.getElementById('btnRestartLevel').addEventListener('click', () => { Audio.playUi('confirm'); restartLevel(); });
  document.getElementById('btnQuitToMenu').addEventListener('click', () => { Audio.playUi('back'); quitToMenu(); });

  // Cinematic
  document.getElementById('cinemaNext').addEventListener('click', () => {
    if(typeof advanceCinematic === 'function') advanceCinematic();
    else { Audio.playUi('click'); cinemaIndex++; renderCinematicFrame(); }
  });

  // Game over
  document.getElementById('btnRetry').addEventListener('click', () => { Audio.playUi('confirm'); hideAllOverlays(); restartLevel(); });
  document.getElementById('btnGameOverMenu').addEventListener('click', () => { Audio.playUi('back'); hideAllOverlays(); showMainMenu(); });

  // Victory
  document.getElementById('btnVictoryCredits').addEventListener('click', () => { Audio.playUi('confirm'); showCreditsScreen(); });
  document.getElementById('btnVictoryMenu').addEventListener('click', () => { Audio.playUi('back'); hideAllOverlays(); showMainMenu(); });

  // Credits
  document.getElementById('btnBackFromCredits').addEventListener('click', () => { Audio.playUi('back'); showMainMenu(); });

  // Contextual UI hover, focus & slider feedback
  const uiRoot = document.getElementById('gameContainer') || document.body;
  if(uiRoot && !uiRoot.dataset.uiAudioBound){
    uiRoot.dataset.uiAudioBound = '1';
    let lastHoverTarget = null;
    const hoverSelector = 'button:not(:disabled), .diff-card, .lvl-card, .inv-tab, .inv-slot.usable, .route-choice-card, .shop-cat-btn';
    const onUiFocus = (ev) => {
      const target = ev.target && ev.target.closest ? ev.target.closest(hoverSelector) : null;
      if(!target || target === lastHoverTarget) return;
      if(target.getAttribute('aria-disabled') === 'true') return;
      lastHoverTarget = target;
      Audio.playUi('hover');
    };
    uiRoot.addEventListener('mouseover', onUiFocus);
    uiRoot.addEventListener('focusin', onUiFocus);
    uiRoot.addEventListener('mouseout', (ev) => {
      if(lastHoverTarget && ev.target === lastHoverTarget) lastHoverTarget = null;
    });
    uiRoot.addEventListener('input', (ev) => {
      const el = ev.target;
      if(el && el.tagName === 'INPUT' && el.type === 'range'){
        const min = Number(el.min || 0), max = Number(el.max || 100);
        const ratio = max > min ? (Number(el.value) - min) / (max - min) : 0;
        Audio.playUi('slider', ratio);
      }
    });
  }

  bindOptions();
  showMainMenu();
}

