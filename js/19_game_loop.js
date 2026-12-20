/* ============================================================
   EMO-SHIFT TRAVEL v9.2 — MÓDULO 19: GAME LOOP
   ------------------------------------------------------------
   v9.2 — Bucle con paso fijo (fixed-timestep accumulator):
   • La simulación avanza SIEMPRE en pasos de 1/60 s (FRAME_DT),
     sin importar los FPS reales del monitor.
   • Si un frame real tarda más de 1/60 s, se acumula el tiempo
     y se ejecutan varios pasos de simulación para alcanzar el
     tiempo real (hasta un máximo de 5 para evitar espirales de
     lentitud).
   • Si un frame real tarda menos (p. ej. monitor 120 Hz), se
     interpola y la simulación avanza 1 paso por cada 16.67 ms
     reales. La física se ve consistente a 30/60/120 FPS.
   • Game.time se sigue incrementando en 1 por paso de simulación,
     así que TODA la lógica basada en frames sigue funcionando.
   ============================================================ */
"use strict";

// Paso fijo de simulación: 60 pasos por segundo (= 16.67 ms/step).
const FRAME_DT_MS = 1000 / 60;
const MAX_STEPS_PER_FRAME = 5;     // tope anti-espiral: si el equipo
                                   // va muy lento, no acumular infinito

let lastFrameTime = performance.now();
let accumulator = 0;

let _comboLastHitsSeen = 0;
let _comboPopTimer = 0;

function updateComboIndicatorPulse(){
  const box = document.getElementById('comboHud');
  if(!box || typeof Player === 'undefined') return;
  const active = Game.state === 'playing' && Player.attackCombo > 0 && Player.attackComboTimer > 0;
  if(!active){
    _comboLastHitsSeen = 0;
    _comboPopTimer = 0;
    box.classList.remove('combo-pop');
    box.style.removeProperty('--combo-pop-scale');
    delete box.dataset.urgent;
    return;
  }
  const maxFrames = Math.max(1, Player.attackComboMaxTime || 240);
  const remainingFrames = Math.max(0, Player.attackComboTimer || 0);
  const remainingRatio = Math.max(0, Math.min(1, remainingFrames / maxFrames));
  const remainingSec = remainingFrames * (FRAME_DT_MS / 1000);
  box.dataset.remainingSec = remainingSec.toFixed(2);
  box.dataset.urgent = remainingSec <= 1.0 ? 'true' : 'false';

  const fillEl = document.getElementById('comboMeterFill');
  if(fillEl) fillEl.style.width = (remainingRatio * 100).toFixed(1) + '%';

  if(Player.attackCombo > _comboLastHitsSeen){
    _comboLastHitsSeen = Player.attackCombo;
    const scaleBoost = Math.min(1.15, 1.07 + ((Player.attackComboMult || 1) - 1) * 0.035);
    box.style.setProperty('--combo-pop-scale', scaleBoost.toFixed(3));
    box.classList.remove('combo-pop');
    void box.offsetWidth;
    box.classList.add('combo-pop');
    _comboPopTimer = 11;
  } else if(_comboPopTimer > 0){
    _comboPopTimer--;
    if(_comboPopTimer === 0){
      box.classList.remove('combo-pop');
    }
  }
}

// Avanza un paso de simulación. Se llama N veces por frame según el
// acumulador. Game.time++ sigue siendo el contador de "ticks".
function fixedUpdate(){
  Game.time++;
  // v13.21 — Game feel: decae contadores de viñeta/textos flotantes
  // siempre (incluso durante hit-stop), para que el feedback visual
  // no se congele junto al mundo.
  if(typeof updateGameFeel === 'function') updateGameFeel();
  // v9.6 — Si la tienda está abierta, NO actualizamos el mundo.
  if(Game.state === 'shop'){
    updateToast();
    return;
  }
  // v13.21 — Hit-stop: tras un impacto, congela la simulación del
  // mundo unos ticks. Los overlays ya se actualizaron arriba. Sólo
  // aplica en estados jugables (playing/exit) para no romper
  // cinemáticas, menús o diálogos.
  if(Game.hitStop > 0 && (Game.state === 'playing' || Game.state === 'exit')){
    Game.hitStop--;
    if(Game.state === 'playing') updateComboIndicatorPulse();
    updateToast();
    return;
  }
  // Pausa segura ante pérdida de foco / cambio de pestaña en cinemáticas y QTE
  if(typeof CinematicDirector !== 'undefined' && CinematicDirector.isPausedByFocus()){
    if(['memoryCinematic','bossIntro','bossOutro','cinematic','story'].includes(Game.state) || (typeof Boss !== 'undefined' && Boss.qte && Boss.qte.active)){
      return;
    }
  }
  // Soporte Gamepad ligero para avance de cinemáticas y QTE
  if(typeof CinematicDirector !== 'undefined'){
    const gp = CinematicDirector.pollGamepad();
    if(gp.confirm){
      if(Game.state === 'bossIntro' && typeof advanceBossIntro === 'function') advanceBossIntro();
      else if(Game.state === 'bossOutro') CinematicDirector.advanceBossOutro();
      else if(Game.state === 'memoryCinematic' && typeof advanceMemoryCinematic === 'function') advanceMemoryCinematic();
      else if(Game.state === 'cinematic' && typeof advanceCinematic === 'function') advanceCinematic();
      else if(Game.state === 'story' && typeof advanceStoryBeat === 'function') advanceStoryBeat();
      else if(Game.state === 'playing' && typeof triggerBossQTE === 'function') triggerBossQTE();
    } else if(gp.skip){
      if(Game.state === 'bossIntro' && typeof skipBossIntro === 'function') skipBossIntro();
      else if(Game.state === 'bossOutro') CinematicDirector.finishBossOutro();
      else if(Game.state === 'memoryCinematic' && typeof skipMemoryCinematic === 'function') skipMemoryCinematic();
      else if(Game.state === 'cinematic' && typeof closeCinematic === 'function') closeCinematic();
    }
  }
  // v9.7 — Cinemática de recuerdo: avanza su frame interno, congela el mundo
  if(Game.state === 'memoryCinematic'){
    updateMemoryCinematic();
    updateToast();
    return;
  }
  // v11 — Intro de jefe: avanza su tiempo, congela el mundo
  if(Game.state === 'bossIntro'){
    if(typeof updateBossIntro === 'function') updateBossIntro();
    updateToast();
    return;
  }
  // Outro cinematográfico de jefe: congela combate/IA y anima cierre
  if(Game.state === 'bossOutro'){
    if(typeof CinematicDirector !== 'undefined') CinematicDirector.updateBossOutro();
    updateToast();
    return;
  }
  // v11 — Diálogo con el hermano: sólo anima al NPC, congela el mundo
  if(Game.state === 'dialogue'){
    if(typeof updateBrotherNPC === 'function') updateBrotherNPC();
    if(typeof SocialWorld !== 'undefined') SocialWorld.update();
    updateToast();
    return;
  }
  // v11 — Inventario: pausa el mundo
  if(Game.state === 'inventory'){
    updateToast();
    return;
  }
  // Bestiario: pausa el mundo, solo actualiza toasts
  if(Game.state === 'bestiary'){
    updateToast();
    return;
  }
  if(Game.state === 'playing'){
    Game.levelTime = (Game.levelTime || 0) + FRAME_DT_MS / 1000;
    if(typeof updateTileTimers === 'function') updateTileTimers();
    updatePlayer(Player, 'p1');
    if(Game.coopMode && !Game.onlineCoop) updatePlayer(Player2, 'p2');
    if(typeof updateWorldValves === 'function') updateWorldValves();
    if(typeof updateEnemies === 'function') updateEnemies();
    if(Game.currentLevel && Game.currentLevel.isBoss && typeof updateBoss === 'function') updateBoss();
    if(Game.onlineCoop && typeof OnlineCoop !== 'undefined') OnlineCoop.tick();
    // v11 — NPC del hermano: animación + mirar a Nara
    if(typeof updateBrotherNPC === 'function') updateBrotherNPC();
    if(typeof SocialWorld !== 'undefined') SocialWorld.update();
    updateTrain();
    syncLegacyParticles();
    updateParticles();
    updateCamera();
    if(typeof Audio !== 'undefined' && typeof Audio.tickAmbient === 'function') Audio.tickAmbient(Game.state);
    updateToast();
    updateSubtitle();
    drawHUDCooldowns();
    updateHpBar();
    // v13.27 — Bestiario: actualizar pistas de fragmentos
    if(typeof Bestiary !== 'undefined' && typeof Bestiary.updateHints === 'function'){
      Bestiary.updateHints();
    }
    // v13.28 — Lore Fragments: actualizar fragmentos ambientales
    if(typeof updateLoreFragments === 'function'){
      updateLoreFragments();
    }
    if(typeof CinematicDirector !== 'undefined') CinematicDirector.updateMicros();
    if(typeof updateHeartStarsHUD === 'function') updateHeartStarsHUD();
    updateComboIndicatorPulse();
  }
  else if(Game.state === 'exit'){
    updateExitAnim();
    syncLegacyParticles();
    updateParticles();
    updateCamera();
    updateToast();
  }
}

// Bucle principal: mide tiempo real, acumula y llama a fixedUpdate
// las veces necesarias. SIEMPRE dibuja un frame al final.
function loop(now){
  // Acumula tiempo real desde el último frame
  let elapsed = now - lastFrameTime;
  lastFrameTime = now;

  // Medición de FPS (informativa, no afecta la simulación)
  Game.fpsAccum += elapsed;
  Game.fpsCount++;
  if(Game.fpsAccum >= 500){
    Game.fps = Math.round(1000 / (Game.fpsAccum / Game.fpsCount));
    Game.fpsAccum = 0; Game.fpsCount = 0;
  }

  // v9.2: si la pestaña estuvo inactiva y ahora vuelve, elapsed
  // puede ser enorme (segundos). Truncamos para no acumular miles
  // de pasos pendientes que congelarían el frame.
  if(elapsed > 250) elapsed = 250;

  // Acumula y ejecuta hasta MAX_STEPS_PER_FRAME pasos fijos.
  // Esto garantiza que la física avanza 1/60 s por paso sin
  // importar los FPS del monitor.
  accumulator += elapsed;
  let steps = 0;
  while(accumulator >= FRAME_DT_MS && steps < MAX_STEPS_PER_FRAME){
    fixedUpdate();
    accumulator -= FRAME_DT_MS;
    steps++;
  }
  // Si tras 5 pasos aún queda mucho tiempo acumulado, descartarlo
  // (anti-espiral: mejor ir "lento" que colapsar).
  if(accumulator > FRAME_DT_MS * MAX_STEPS_PER_FRAME){
    accumulator = 0;
  }

  // Estados narrativos animan a 60 FPS fluidos; la simulación de texto evita
  // reescribir el DOM en cada tick desde los módulos de cinemática.
  if(Game.state === 'cinematic' && typeof renderCinematicFrame === 'function') renderCinematicFrame();
  if(Game.state === 'story' && typeof tickStoryFrame === 'function') tickStoryFrame();

  // Render siempre: aunque la simulación no avance, dibujamos el
  // estado actual. Esto separa update de render.
  render();
  for(const k in justPressed) justPressed[k] = false;
  requestAnimationFrame(loop);
}
