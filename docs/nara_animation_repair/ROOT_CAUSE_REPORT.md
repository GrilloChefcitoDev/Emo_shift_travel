# Informe de Causa Raíz — Regresión Visual y Desapariciones de Nara

## 1. Mezcla de animaciones (Causa Raíz Principal)
- **Archivo causante:** `tools/build_nara_fluid_and_tomas_v3.mjs` (líneas 27 y 660–682).
- **Qué ocurrió:** El script leía su propio archivo de salida (`assets/char/nara_v2/nara_master_sheet.png`) como entrada y lo sobrescribía cambiando el formato de `9 × 3` (`576 × 192`, 27 celdas) a `9 × 4` (`576 × 256`, 36 celdas). Al ejecutarse una segunda vez, recortó la hoja ya desplazada con las coordenadas antiguas de `9 × 3`:
  - `talk_0` y `talk_1` quedaron reemplazados por `dash_0` y `dash_1` (Nara hacía dash al hablar en cinemáticas y diálogos).
  - `lookup` quedó reemplazado por `brake` (Nara derrapaba en intros y recuerdos).
  - `crouch_0` / `crouch_1` pasaron a ser `jump_launch` / `ascend`, `hurt` / `recover` pasaron a `fall_0` / `fall_1`, `interact` a `land`, `turn` a `run_5` y `wall` a `jump_start`.
- **Corrección:** Nuevo script 100 % idempotente (`tools/repair_nara_sheet.mjs`) que solo lee fuentes originales de solo lectura (`nara_sprite_sheet_v2_1797752471082.jpg`, `nara_action_spritesheet_1797752445143.jpg`, `nara_action_spritesheet_1797772701222.jpg`), restaura las 21 celdas originales en sus índices exactos de las filas `0..2` (`y = 0, 64, 128`) y ubica los frames adicionales de caminar/correr/dash en la fila `3` (`y = 192`).

## 2. Desaparición de Nara en escenas y cinemáticas (4 causas encontradas)
1. **Recorte fuera de límites por caché HTTP de hoja `576 × 192` vs atlas `576 × 256` (Bloqueante):**
   - `js/43_nara_rework.js` cargaba `nara_master_sheet.png` sin parámetro de versión y `getStyledFrame()` recortaba `(meta.x, meta.y, 64, 64)` sin comprobar `meta.y + meta.h <= sheet.naturalHeight`.
   - En navegadores que conservaban en caché el PNG previo de `576 × 192`, todos los estados movidos a la fila 3 (`y = 192`: `talk`, `lookup`, `interact`, `crouch`, `hurt`, `recover`, `victory`) dibujaban un lienzo `64 × 64` 100 % transparente y lo almacenaban en `_styledCache` de forma indefinida.
   - **Corrección:** (a) Todos los estados originales vuelven a filas `0..2` (`y ≤ 128`); (b) versión explícita `?v=3.1` en `NARA_V2_ASSETS.preload()`; (c) validación estricta de límites en `getStyledFrame()` + fallback automático a `idle_0` / `_lastValidFrame` en `NaraRework.draw()`.
2. **Redefiniciones globales implícitas de `drawNara` y falta de aislamiento en cinemáticas:**
   - `js/05c2_sprite_engine.js` y `js/05c3_nara_png.js` declaraban `function drawNara` por separado, mientras `js/43_nara_rework.js` parcheaba `NARA_PNG.tryDraw`.
   - Varias cinemáticas (`js/16_cinematics.js`, `js/30_memory_cinematics.js`, `js/34_boss_intro_cinematics.js`) pasaban `emotion = 'neutral'` (inexistente en `PALETTES`), no reiniciaban `globalAlpha`/`globalCompositeOperation`/`filter` antes de dibujar a Nara, y en `L3` Boss Intro dibujaban a Nara desplazada (`floorY - 74` en lugar de `floorY - 26 * 2.2`).
   - **Corrección:** Contrato explícito `window.drawNaraGameplay`, `window.drawNaraCinematic` y `window.getNaraAnimationFrame` con `window.drawNara = drawNaraGameplay`, limpieza garantizada de estado Canvas y saneamiento de `emotion`/`alpha`/`frame`.
3. **Persistencia accidental de `Game.exitAnim` al recargar nivel:**
   - `loadLevel()` en `js/15_level_manager.js` no reiniciaba `Game.exitAnim = null`, por lo que interrumpir una salida podía mantener `drawAlpha = 0` y `drawScale = 0.06`.
   - **Corrección:** `Game.exitAnim = null;` al inicio de `loadLevel()`.
4. **Cierre de cinemática sin nivel cargado (`closeCinematic()`):**
   - `js/16_cinematics.js` ponía `Game.state = 'playing'` aunque `Game.currentLevel` fuera `null`, disparando `TypeError` en `updatePlayer()` (`js/07_player.js`).
   - **Corrección:** Restaurar `Game.state = (Game.currentLevel && Game.currentLevel.data) ? 'playing' : 'menu'` y guardia de `Game.currentLevel` en `updatePlayer()`.
