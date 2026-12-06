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
    updateToast();
    return;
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
  // v11 — Diálogo con el hermano: sólo anima al NPC, congela el mundo
  if(Game.state === 'dialogue'){
    if(typeof updateBrotherNPC === 'function') updateBrotherNPC();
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
    updatePlayer(Player, 'p1');
    if(Game.coopMode && !Game.onlineCoop) updatePlayer(Player2, 'p2');
    if(Game.onlineCoop && typeof OnlineCoop !== 'undefined') OnlineCoop.tick();
    // v11 — NPC del hermano: animación + mirar a Nara
    if(typeof updateBrotherNPC === 'function') updateBrotherNPC();
    updateTrain();
    syncLegacyParticles();
    updateParticles();
    updateCamera();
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

  // v9.2: estados no jugables (cinematic/menu/story) avanzan 1
  // paso por frame real, igual que antes (sin acumular).
  if(Game.state === 'cinematic' || Game.state === 'menu' || Game.state === 'story'){
    if(Game.state === 'cinematic' && Game.time % 6 === 0) renderCinematicFrame();
    if(Game.state === 'story' && Game.time % 4 === 0 && STORY_INTRO[storyIndex])
      drawStoryVignette(STORY_INTRO[storyIndex]);
  }

  // Render siempre: aunque la simulación no avance, dibujamos el
  // estado actual. Esto separa update de render.
  render();
  for(const k in justPressed) justPressed[k] = false;
  requestAnimationFrame(loop);
}
