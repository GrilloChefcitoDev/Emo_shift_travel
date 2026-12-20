# Changelog — Reparación Urgente de Nara (v3.1)

- **Restauración de spritesheet (`tools/repair_nara_sheet.mjs`):**
  - Reconstrucción 100 % idempotente de `assets/char/nara_v2/nara_master_sheet.png` (`576 × 256`) y `js/43a_nara_atlas.js` (`v3.1`).
  - Filas `0..2` (`y = 0, 64, 128`) restauradas a las 21 celdas originales aprobadas de `build_nara_v2.mjs` (`idle`, `jump`, `ascend`, `fall`, `land`, `brake`, `turn`, `wall`, `crouch`, `hurt`, `recover`, `interact`, `talk`, `lookup`, `victory`).
  - Mejora aislada exclusiva en `walk_0..5`, `run_0..5` y `dash_0..2`.
- **Eliminación de desapariciones y limpieza de renderizadores:**
  - `js/43_nara_rework.js`: cache-busting `?v=3.1`, verificación de límites de fuente en `getStyledFrame()`, fallback seguro a `idle_0`/`_lastValidFrame`, contrato explícito `drawNaraGameplay` / `drawNaraCinematic` / `getNaraAnimationFrame`.
  - `js/05c2_sprite_engine.js` y `js/05c3_nara_png.js`: eliminada la redefinición global silenciosa de `function drawNara`.
  - `js/15_level_manager.js`: `Game.exitAnim = null` garantizado al cargar nivel.
  - `js/07_player.js` y `js/14_render.js`: sincronización de `dash` con `p.dashElapsed`, reinicio de `animTime` al entrar a `dash`, guardia de `Game.currentLevel` en `updatePlayer()` y guardia de `navigator.userActivation` en vibración.
  - `js/16_cinematics.js`, `js/30_memory_cinematics.js`, `js/34_boss_intro_cinematics.js`: migración a `drawNaraCinematic`, corrección de escala en prólogo escena 4, anclaje de pies en Boss Intro `L3` y restauración segura de estado en `closeCinematic()`.
- **Pulido cinematográfico complementario:**
  - `css/styles.css`: layout no solapado para `#storyIntro` y `#cinematic` en `960 × 540` y `1280 × 720`.
  - `js/45_social_world.js` y `js/46_cinematic_director.js`: deferencia del banner de refugio mientras corre el banner de región + motivos visuales propios para las 5 regiones y fragmentos de memoria.
