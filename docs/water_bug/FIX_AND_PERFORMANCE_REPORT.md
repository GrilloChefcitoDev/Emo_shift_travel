# EMO-SHIFT TRAVEL — Informe de Corrección y Rendimiento del Bug del Agua

**Fecha:** 2026-12-20  
**Nivel de prueba de referencia:** `L4` (`ESTACIÓN MAREA`, franja continua de agua `wtx = 49..59`, `wty = 11`, patrón `"WVWWWWWWWWWWW."`)  
**Entorno medido:** Chrome Headless CDP (`1280 × 720`, resolución lógica `960 × 540`, paso fijo `60 Hz`, `reduceFx = false`)  
**Fuente de verdad probada:** Raíz del repositorio (`index.html`, `js/`, `css/`, `assets/`), sincronizada con `./build` mediante `node scripts/sync-build.mjs`.

---

## 1. Resumen de la causa raíz corregida

1. **Bucle infinito de `hitStop` + oscilación de `grounded`/`state` en `js/07_player.js`:**
   - **Antes:** La detección de agua (`'W'`) reutilizaba la caja de tiles `pty0..pty1` calculada **antes** de `moveY()`. Al reposar con Calma (`2`) sobre la superficie (`p.y = ty * 28 - p.h`), `p.y + p.h - 1` quedaba en la fila superior (aire). Al avanzar el tick, `moveY()` empujaba a Nara `+0.18 px` dentro de `'W'`, pero el bucle leía el `pty1` obsoleto → `grounded` caía a `false` → `state` pasaba a `'fall'` → en el frame siguiente `!wasGrounded` volvía a disparar `triggerHitStop(3)`, congelando **45–49 %** de todos los ticks de simulación (`31–33 Hz` efectivos) y alternando `fall ↔ idle/run` 38–40 veces cada 2 segundos.
   - **Fix aplicado (`js/07_player.js`):**
     - Máquina de estados explícita en `makePlayer()` y `resetPlayer()`: `inWater`, `wasInWater`, `waterFloating`, `wasFloating`, `waterSurfaceY`, `waterHitStopCd`, `waterAnimTick`, `prevVisualState`.
     - Recálculo único **post-`moveX`/`moveY`** que incluye la fila justo bajo los pies (`wFootTy = Math.floor((p.y + p.h + 1) / CFG.TILE)`).
     - En Calma (`2`), Nara asciende suavemente si estaba sumergida y permanece firmemente sostenida (`grounded = true`, `waterFloating = true`). `triggerHitStop(3)` se dispara **una sola vez** al aterrizar desde el aire (`!p.wasFloating && !wasGrounded && vyBefore > 1.2 && p.waterHitStopCd <= 0`) con `waterHitStopCd = 24`.
     - Sin Calma, la amortiguación de agua (`p.vx *= 0.86`, `p.vy` acotada) se aplica **una sola vez por tick**, no multiplicada por cada tile `'W'` solapado.
     - Máquina de estados visual mutuamente excluyente: en `waterFloating` emite `'walk'` (`|vx| > 0.55`) o `'float'` (jamás `'fall'`), y sumergida emite `'swim'`; `animTime` solo se reinicia en transiciones reales.
2. **Renderizado y sensores secundarios:**
   - `js/08_tiles.js`: `updateFearFade()` añade salida temprana (`_lastFearFadeApplied`) cuando nadie usa Miedo, evitando recorrer toda la rejilla de tiles cada tick.
   - `js/14_render.js`: `drawTile('W')` reducido de 7 llamadas trigonométricas `Math.sin()` por tile visible a 1 cálculo de ola superficial + sombreado pixel-art en dos tonos.
   - `js/43_nara_rework.js`: mapeo explícito de `'float'` (con ligero balanceo vertical de `1.4 px` y ondas pixel-art nítidas bajo las botas) y `'swim'` en `resolveFrame()` y `draw()`.

---

## 2. Comparativa ANTES vs DESPUÉS (mismos escenarios en L4)

| Escenario (`L4`, 120 ticks salvo estrés 180) | hitStop ANTES | hitStop DESPUÉS | Sim Hz ANTES | Sim Hz DESPUÉS | Cambios de estado ANTES | Cambios de estado DESPUÉS | Flips `grounded` ANTES | Flips `grounded` DESPUÉS | Estados DESPUÉS | avgMs ANTES → DESPUÉS | Partículas ANTES → DESPUÉS |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---|---:|---:|
| `0_dry_land_baseline` | 0 | **0** | 60 Hz | **60 Hz** | 0 | **0** | 0 | **1** | `{idle: 120}` | 14.18 → **13.17** | 12 → **15** |
| `1_water_no_calma` | 0 | **0** | 60 Hz | **60 Hz** | 2 | **2** | 1 | **1** | `{swim: 18, idle: 102}` | 16.95 → **16.60** | 10 → **13** |
| `2_water_calma_idle_float` *(crítico)* | **59** | **0** | **31 Hz** | **60 Hz** | **40** | **1** | **39** | **1** | **`{float: 120}`** | 17.57 → **16.32** | 29 → **20** |
| `3_water_calma_walk` *(crítico)* | **54** | **0** | **33 Hz** | **60 Hz** | **38** | **2** | **37** | **1** | **`{fall: 1, walk: 119}`** | 18.06 → **17.17** | 32 → **18** |
| `4_submerged_then_calma` | **51** | **0** | **35 Hz** | **60 Hz** | **36** | **2** | **35** | **1** | **`{idle: 15, float: 105}`** | 19.45 → **17.39** | 26 → **21** |
| `5_calma_off_in_water` | **15** | **0** | **53 Hz** | **60 Hz** | **11** | **4** | **10** | **3** | `{fall: 1, float: 29, swim: 19, idle: 71}` | 18.12 → **16.93** | 18 → **13** |
| `6_repeated_enter_exit_calma` (180t, 9 caídas) | **39** | **15** *(5 caídas válidas × 3t)* | **47 Hz** | **55 Hz** | **28** | **18** | **27** | **17** | `{fall: 99, float: 81}` | 17.51 → **17.04** | 34 → **28** |

---

## 3. Matriz extendida (escenarios 7–11 + cadencia 30/60/120 Hz)

| Escenario | hitStopTicks | Sim Hz | stateChanges | groundedFlips | Estados | ySpan (px) | avgMs | Resultado |
|---|---:|---:|---:|---:|---|---:|---:|---|
| `7_enter_water_already_calma` | 3 *(1 aterrizaje)* | 59 Hz | 2 | 1 | `{fall: 17, float: 103}` | 28.30 | 16.20 | **PASS** |
| `8_exit_water_to_solid` | 4 | 58 Hz | 7 | 5 | `{walk: 16, fall: 41, run: 44, hurt: 19}` | 56.45 | 16.05 | **PASS** |
| `9_high_fall_onto_calma_water` | 3 *(1 aterrizaje)* | 59 Hz | 1 | 1 | `{fall: 51, float: 69}` | 86.30 | 15.70 | **PASS** |
| `10_damage_in_water_calma` | 0 | 60 Hz | 0 | 0 | `{float: 120}` | 0.00 | 15.72 | **PASS** |
| `11_coop_p1_water_p2_move` | 0 | 60 Hz | 1 | 0 | `{walk: 120}` | 0.00 | 15.31 | **PASS** |

### Estabilidad de paso fijo por cadencia de refresco (2 s simulados en Calma sobre agua)
- **30 Hz:** `simTicks: 120`, `hitStopTicks: 0`, `stateChanges: 0`, `finalState: "float"`, `waterFloating: true` — **PASS**
- **60 Hz:** `simTicks: 120`, `hitStopTicks: 0`, `stateChanges: 0`, `finalState: "float"`, `waterFloating: true` — **PASS**
- **120 Hz:** `simTicks: 120`, `hitStopTicks: 0`, `stateChanges: 0`, `finalState: "float"`, `waterFloating: true` — **PASS**

### Evidencia visual y errores
- Captura verificada: [`docs/character_boss_rework/screenshots/after/after_L4_water_calma_float.png`](file:///c:/Users/jeiro/Documents/Carpincho%20Emo%20shift/Emo_shift_travel/docs/character_boss_rework/screenshots/after/after_L4_water_calma_float.png)
- Errores de consola: **0** · Solicitudes fallidas (404/500): **0**.
- Limitación documentada: las mediciones se realizaron en Chrome Headless por software (`--disable-gpu`), por lo que el `avgMs` por frame incluye renderizado CPU (~13–17 ms) y la sensación táctil/fluidez en GPU de escritorio o móvil real requiere verificación manual humana (`PENDIENTE`).
