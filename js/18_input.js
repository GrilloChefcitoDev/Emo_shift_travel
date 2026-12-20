/* ============================================================
   EMO-SHIFT TRAVEL v9.2 — MÓDULO 18: INPUT
   ------------------------------------------------------------
   v9.2 — Cambios:
   • keys y justPressed se indexan por event.code (físico) en vez
     de e.key.toLowerCase(). Esto hace que WASD y las flechas sean
     consistentes entre layouts de teclado y entre navegadores.
   • Mantiene un índice secundario keysByKeyCode para retrocompat.
   • En window.blur / visibilitychange, se limpia todo (ver 28_boot).
   • Si el navegador entrega un event.code vacío (p. ej. teclas
     multimedia en algunos teclados), se cae a e.key.toLowerCase().
   ============================================================ */
"use strict";
// ============================================================
// MÓDULO 18: INPUT
// ============================================================
const keys = {};
const justPressed = {};
let pendingRemap = null;
let pendingRemapPlayer = null;

window.addEventListener('keydown', e => {
  // v9.2: priorizar event.code (físico). Si está vacío, usar e.key.
  const code = e.code || ('Key' + e.key.toUpperCase());
  const k = code;
  const kLegacy = e.key.toLowerCase();

  // --- MODO REMAPEO: capturar la tecla pulsada ---
  if(pendingRemap){
    e.preventDefault();
    if(kLegacy === 'escape'){ pendingRemap = null; renderControlsScreen(); return; }
    // Detectar conflictos: si la tecla ya está asignada a otra acción,
    // avisar al usuario y desasignar la acción anterior antes de aplicar.
    const conflict = Controls.findConflict(pendingRemapPlayer, pendingRemap, code);
    if(conflict){
      const conflictLabel = Controls.primaryLabel(conflict.player, conflict.action) || codeToLabel(code);
      showToast('CONFLICTO DE TECLA',
        'Esa tecla ya la usa ' + (conflict.player === 'p1' ? 'P1' : 'P2') +
        ' para "' + (Controls.labels[conflict.action] || conflict.action) + '". Se reasigna.');
      // Desasignar la acción conflictiva (poner array vacío)
      Controls[conflict.player][conflict.action] = [];
    }
    // Quitar la tecla de cualquier acción previa del mismo jugador (por si estaba duplicada)
    for(const action in Controls[pendingRemapPlayer]){
      Controls[pendingRemapPlayer][action] = Controls[pendingRemapPlayer][action].filter(
        k2 => k2.code !== code
      );
    }
    // Asignar la tecla a la acción pendiente (al frente del array)
    const newEntry = { code, label: codeToLabel(code) };
    Controls[pendingRemapPlayer][pendingRemap] = [newEntry, ...Controls[pendingRemapPlayer][pendingRemap].slice(0, 2)];
    Controls.save();
    pendingRemap = null;
    Audio.sfx('menuSelect');
    renderControlsScreen();
    return;
  }

  if(!keys[k]) justPressed[k] = true;
  keys[k] = true;
  // v9.2: índice secundario para compatibilidad con código que aún
  // usa e.key.toLowerCase() (p. ej. 16_cinematics usa ' '/'enter').
  if(!keys[kLegacy]) justPressed[kLegacy] = true;
  keys[kLegacy] = true;

  Audio.resume();
  if(Game.state === 'cinematic'){
    if(kLegacy === ' ' || kLegacy === 'enter'){
      e.preventDefault();
      if(typeof advanceCinematic === 'function') advanceCinematic();
      else { cinemaIndex++; Audio.sfx('menu'); renderCinematicFrame(); }
    } else if(kLegacy === 'escape'){
      e.preventDefault();
      if(typeof closeCinematic === 'function') closeCinematic();
    }
    return;
  }
  if(Game.state === 'story'){
    if(kLegacy === 'e'){
      e.preventDefault();
      if(typeof triggerStoryQTE === 'function') triggerStoryQTE();
    } else if(kLegacy === ' ' || kLegacy === 'enter'){
      e.preventDefault();
      if(typeof advanceStoryBeat === 'function') advanceStoryBeat();
      else { storyIndex++; Audio.sfx('menu'); renderStoryFrame(); }
    } else if(kLegacy === 'escape'){
      e.preventDefault();
      storyIndex = STORY_INTRO.length;
      Audio.sfx('menu');
      renderStoryFrame();
    }
    return;
  }
  if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Space'].includes(code) || [' ','arrowup','arrowdown','arrowleft','arrowright'].includes(kLegacy)) e.preventDefault();

  // v9.6 — TIENDA: cerrar con acción interact o ESC
  if(Game.state === 'shop'){
    if(Controls.wasJustPressed('p1', 'interact', justPressed) || kLegacy === 'e' || kLegacy === 'escape' || kLegacy === ' ' || kLegacy === 'enter'){
      e.preventDefault();
      closeShop();
    }
    return;
  }

  // v9.7 — CINEMÁTICA DE RECUERDO: ESPACIO/ENTER avanza, ESC salta
  if(Game.state === 'memoryCinematic'){
    if(kLegacy === ' ' || kLegacy === 'enter'){
      e.preventDefault();
      if(typeof advanceMemoryCinematic === 'function') advanceMemoryCinematic();
      else skipMemoryCinematic();
    } else if(kLegacy === 'escape'){
      e.preventDefault();
      skipMemoryCinematic();
    }
    return;
  }

  // v11 — INTRO DE JEFE: ESPACIO/ENTER avanza, ESC salta
  if(Game.state === 'bossIntro'){
    if(kLegacy === ' ' || kLegacy === 'enter'){
      e.preventDefault();
      if(typeof advanceBossIntro === 'function') advanceBossIntro();
      else if(typeof skipBossIntro === 'function') skipBossIntro();
    } else if(kLegacy === 'escape'){
      e.preventDefault();
      if(typeof skipBossIntro === 'function') skipBossIntro();
    }
    return;
  }

  // OUTRO DE JEFE: ESPACIO/ENTER acelera, ESC cierra de forma segura
  if(Game.state === 'bossOutro'){
    if(kLegacy === ' ' || kLegacy === 'enter'){
      e.preventDefault();
      if(typeof CinematicDirector !== 'undefined') CinematicDirector.advanceBossOutro();
    } else if(kLegacy === 'escape'){
      e.preventDefault();
      if(typeof CinematicDirector !== 'undefined') CinematicDirector.finishBossOutro();
    }
    return;
  }

  // v11 — DIÁLOGO CON EL HERMANO: ESPACIO/ENTER avanza, ESC cierra
  if(Game.state === 'dialogue'){
    if(kLegacy === ' ' || kLegacy === 'enter'){
      e.preventDefault();
      if(typeof advanceBrotherDialogue === 'function') advanceBrotherDialogue();
    } else if(kLegacy === 'escape'){
      e.preventDefault();
      if(typeof closeBrotherDialogue === 'function') closeBrotherDialogue();
    }
    return;
  }

  // v11 — INVENTARIO: acción inventory (TAB/I) cierra; 1/2/3 cambia pestaña; flechas navegan; ENTER/SPACE usa
  if(Game.state === 'inventory'){
    if(Controls.wasJustPressed('p1', 'inventory', justPressed) || code === 'Tab' || kLegacy === 'escape' || code === 'KeyI'){
      e.preventDefault();
      if(typeof closeInventory === 'function') closeInventory();
    } else if(kLegacy === '1' && typeof setInventoryTab === 'function'){
      e.preventDefault(); setInventoryTab('items');
    } else if(kLegacy === '2' && typeof setInventoryTab === 'function'){
      e.preventDefault(); setInventoryTab('powers');
    } else if(kLegacy === '3' && typeof setInventoryTab === 'function'){
      e.preventDefault(); setInventoryTab('relics');
    } else if(code === 'ArrowLeft'){
      e.preventDefault();
      if(typeof moveInvSel === 'function') moveInvSel(-1, 0);
    } else if(code === 'ArrowRight'){
      e.preventDefault();
      if(typeof moveInvSel === 'function') moveInvSel(1, 0);
    } else if(code === 'ArrowUp'){
      e.preventDefault();
      if(typeof moveInvSel === 'function') moveInvSel(0, -1);
    } else if(code === 'ArrowDown'){
      e.preventDefault();
      if(typeof moveInvSel === 'function') moveInvSel(0, 1);
    } else if(kLegacy === ' ' || kLegacy === 'enter'){
      e.preventDefault();
      if(typeof confirmInvSel === 'function') confirmInvSel();
    }
    return;
  }

  // v13.28 — BESTIARIO: manejar input del bestiario (pasar code físico)
  if(Game.state === 'bestiary'){
    if(typeof handleBestiaryInput === 'function') handleBestiaryInput(code || kLegacy);
    return;
  }

  if(Game.state === 'playing'){
    // v13.3 / P04 — ABRIR INVENTARIO vía Controls (TAB / I por defecto, reasignable)
    if(Controls.wasJustPressed('p1', 'inventory', justPressed)){
      e.preventDefault();
      if(typeof openInventory === 'function') openInventory();
      return;
    }
    // v9.6 / P04 — USAR POCIÓN vía Controls (P por defecto, reasignable)
    if(Controls.wasJustPressed('p1', 'potion', justPressed)){
      useConsumable('potion');
      if(typeof isInventoryOpen === 'function' && isInventoryOpen() &&
         typeof renderInventory === 'function') renderInventory();
    }
    // Interacción vía Controls (E por defecto, reasignable): QTE jefe, hermano, lore
    if(Controls.wasJustPressed('p1', 'interact', justPressed)){
      if(typeof triggerBossQTE === 'function' && triggerBossQTE()) return;
      if(typeof handleLoreFragmentInput === 'function' && handleLoreFragmentInput('KeyE')) return;
      if(typeof SocialWorld !== 'undefined' && SocialWorld.tryInteract()) return;
      if(typeof talkToBrother === 'function') talkToBrother();
    }
    // P1 emotions
    if(Controls.wasJustPressed('p1', 'emotion1', justPressed)) switchEmotion(Player, 'ira');
    if(Controls.wasJustPressed('p1', 'emotion2', justPressed)) switchEmotion(Player, 'calma');
    if(Controls.wasJustPressed('p1', 'emotion3', justPressed)) switchEmotion(Player, 'miedo');
    if(Controls.wasJustPressed('p1', 'emotion4', justPressed)) switchEmotion(Player, 'alegria');
    if(Controls.wasJustPressed('p1', 'respawn', justPressed)) respawnPlayer(Player);
    // P2 emotions (coop)
    if(Game.coopMode){
      if(Controls.wasJustPressed('p2', 'emotion1', justPressed)) switchEmotion(Player2, 'ira');
      if(Controls.wasJustPressed('p2', 'emotion2', justPressed)) switchEmotion(Player2, 'calma');
      if(Controls.wasJustPressed('p2', 'emotion3', justPressed)) switchEmotion(Player2, 'miedo');
      if(Controls.wasJustPressed('p2', 'emotion4', justPressed)) switchEmotion(Player2, 'alegria');
      if(Controls.wasJustPressed('p2', 'respawn', justPressed)) respawnPlayer(Player2);
    }
    if(Controls.wasJustPressed('p1', 'pause', justPressed)) pauseGame();
  } else if(Game.state === 'paused'){
    if(Controls.wasJustPressed('p1', 'pause', justPressed)) resumeGame();
  } else if(kLegacy === 'escape' && Game.state === 'menu'){
    // P11 — ESC universal consistente en todos los overlays de menú (sin duplicar en #levelSelect/#routeChoice)
    const escBackMap = [
      ['difficultySelect', 'btnBackFromDiff'],
      ['customizeScreen', 'btnBackFromCustom'],
      ['multiplayerScreen', 'btnBackFromMP'],
      ['achievementsScreen', 'btnBackFromAch'],
      ['upgradesScreen', 'btnBackFromUpg'],
      ['optionsScreen', 'btnBackFromOptions'],
      ['controlsScreen', 'btnBackFromControls'],
      ['creditsScreen', 'btnBackFromCredits'],
      ['journalScreen', 'btnBackFromJournal'],
      ['contentWarningOverlay', 'btnBackCW'],
      ['victoryScreen', 'btnVictoryMenu'],
    ];
    for(const [ovId, btnId] of escBackMap){
      const ov = document.getElementById(ovId);
      if(ov && ov.classList.contains('show')){
        e.preventDefault();
        const btn = document.getElementById(btnId);
        if(btn) btn.click();
        else showMainMenu();
        return;
      }
    }
  }
});

window.addEventListener('keyup', e => {
  const code = e.code || ('Key' + e.key.toUpperCase());
  keys[code] = false;
  keys[e.key.toLowerCase()] = false;
  justPressed[code] = false;
  justPressed[e.key.toLowerCase()] = false;
});
canvas.addEventListener('click', () => {
  Audio.init(); Audio.resume();
  if(Game.state === 'playing' && typeof triggerBossQTE === 'function' && triggerBossQTE()) return;
  if(Game.state === 'bossIntro' && typeof advanceBossIntro === 'function') advanceBossIntro();
  else if(Game.state === 'bossOutro' && typeof CinematicDirector !== 'undefined') CinematicDirector.advanceBossOutro();
  else if(Game.state === 'memoryCinematic' && typeof advanceMemoryCinematic === 'function') advanceMemoryCinematic();
});

// v9.2 — Helper para uso desde otros módulos: chequea si un código
// físico está pulsado (sin pasar por Controls).
function isKeyCodePressed(code){ return !!keys[code]; }
