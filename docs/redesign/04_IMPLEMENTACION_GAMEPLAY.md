# EMO-SHIFT TRAVEL — Implementación del Nuevo Gameplay (Prompt 04)

**Etapa:** Prompt 04 — Implementación del nuevo gameplay y estabilización del control  
**Fecha:** 2026-12-19  
**Fuente de verdad:** Raíz del repositorio (`index.html`, `css/`, `js/`, `assets/`) con generación reproducible de `./build` vía `npm run build:web` (`scripts/sync-build.mjs`).  
**Punto de restauración previo:** `C:\Users\jeiro\.gemini\antigravity\brain\3ecd71fa-1ac4-4d61-85f5-10c2ff89d2b2\scratch\backup_pre_p04\` (19 archivos originales respaldados antes de editar, ya que `git` no está instalado en el entorno).

---

## 1. Alcance y decisiones implementadas

Se implementaron exclusivamente las especificaciones aprobadas en el Prompt 03 (`GP-01` a `GP-07`, Opción A) y la terminología/reglas confirmadas en el Prompt 02 (`DEC-01`, `DEC-03`, `DEC-04`, `DEC-05`), manteniendo intactos la resolución lógica `960 × 540 px`, tiles `28 × 28 px`, paso fijo `60 Hz`, geometría física de los 30 mapas, diseño visual actual, compatibilidad de guardados (`emoShift_v9_save`, `emoShift_controls_v3`) y soporte cooperativo local.

| ID | Decisión aprobada | Estado | Módulos principales |
|---|---|---|---|
| **GP-01** | Agacharse movible (`MAX_RUN_CROUCH = 1.6 px/tick`) y disponible a cualquier velocidad; tecla reasignable (`S` / `CtrlLeft`). | Implementado y verificado (`TST-09`) | `01_config.js`, `07_player.js`, `22_controls_remap.js` |
| **GP-02** | Dash cardinal 4 direcciones con búfer de 4 ticks; dash hacia abajo solo en aire (en suelo sale horizontal); límite de 1 dash aéreo recargable en suelo, pared, resorte, viento, vapor y agua-Calma; cancelación con salto en suelo en últimos 3 ticks; protección de compromiso inicial de 4 ticks al cambiar emoción. | Implementado y verificado (`TST-04`, `TST-05`) | `01_config.js`, `07_player.js` |
| **GP-03** | Emociones diferenciadas y corregidas: `CALMA` unificada en HUD/toasts/manual (`DEC-01`); `slowFall` corregido (mejora reduce velocidad terminal); sensor de suelo sincronizado con `fearReleaseTimer` (fade 400 ms de `H`); doble salto recargado al aterrizar; `upgrades.doubleJump` desacoplado del salto normal; válvulas `V` 300 ticks y vapor extraídos a `updateWorldValves()`; cristal `Y` con bono `+15f` bajo Miedo y regeneración tras `240f`. | Implementado y verificado (`TST-01`, `TST-03`, `TST-06`, `TST-07`, `TST-08`) | `01_config.js`, `07_player.js`, `08_tiles.js`, `19_game_loop.js`, `index.html`, `33_inventory.js`, `05_levels.js` |
| **GP-04** | Pinchos (`X`) y abismo quitan 1 HP y reubican rápidamente (`15f` = 250 ms) al último suelo seguro (`safeX/safeY`); solo al llegar a 0 HP reaparece en checkpoint (`24f` = 400 ms, eliminando espera muerta de Game Over). | Implementado y verificado (`TST-10`) | `01_config.js`, `07_player.js` |
| **GP-05** | Puerta de salida `D` abierta por defecto en niveles no-jefe; recoger 100 % de fragmentos otorga bono `+15 ★`. Niveles de jefe siguen exigiendo derrotar al jefe. | Implementado y verificado (`TST-13`) | `07_player.js`, `15_level_manager.js` |
| **GP-06** | Jefes con barra de vida continua por fase (`menor:12`, `guardian:16`, `espejo:12`, `final:24`), divisores visuales de fase, aviso previo vertical de 30 ticks antes de rayos (`lightningTells`), destino de teletransporte visible con Miedo (`tpTargetX/Y`), contrajuego de pilones en Guardián que amplía `recover`, QTE reservado a la fase final de `L12` y eliminación de `Game.score` (`NaN`). | Implementado y verificado (`TST-10`) | `10_boss.js`, `14_render.js` |
| **GP-07** | Pipeline reproducible desde raíz hacia `./build` (`scripts/sync-build.mjs`), scripts `check:js` y `build:web` en `package.json`, y compilación automática en `.github/workflows/deploy-pages.yml`. | Implementado y verificado (`build/index.html` 14/14 PASS) | `scripts/sync-build.mjs`, `package.json`, `.github/workflows/deploy-pages.yml` |
| **DEC-03 / DEC-05** | Precios de mejoras unificados (`getUpgradeCost`) entre Menú y Tienda; persistencia real de `bestiaryData`, `loreFragmentsData`, `stats.endingsSeen` y `stats.bossTypes`; validación regex compatible de `keepsakesFound` (`L22`..`L24`/`S6`); `resetAllProgress()` completo. | Implementado y verificado (`TST-11`) | `06_game_state.js`, `25_upgrades.js`, `29_shop.js` |

---

## 2. Desglose por subsistema implementado

### Subsistema 1 — Input y controles (`03_controls.js`, `18_input.js`, `22_controls_remap.js`)
- Se añadieron las acciones `inventory` (`Tab`, `KeyI`) y `potion` (`KeyP`) al esquema de `Controls` con fusión retrocompatible en `Controls.load()` para usuarios con `emoShift_controls_v3` ya guardado.
- `18_input.js` ahora consulta `Controls.wasJustPressed()` para `inventory`, `potion` e `interact` (QTE de jefe, fragmentos de lore, diálogo con el hermano y cierre de tienda).
- `22_controls_remap.js` expone `crouch`, `inventory` y `potion` en la pantalla de reasignación de controles.
- Se verificó `clearAllInput()` ante pérdida de foco (`window.blur` / `visibilitychange`).

### Subsistema 2 — Movimiento terrestre (`01_config.js`, `07_player.js`)
- Aceleración diferenciada en suelo (`MOVE_ACCEL = 0.72`), giro rápido (`TURN_ACCEL_GROUND = 1.15`), control aéreo (`MOVE_ACCEL_AIR = 0.56`) y frenado terrestre determinista (`DECEL_GROUND = 0.85`, parada completa en ≤ 5 ticks).
- Velocidad de carrera bajo Ira ajustada a `×1.06` (`IRA_SPEED_MUL`) para evitar descontrol en plataformas estrechas.
- Agacharse permitido a cualquier velocidad y desplazamiento agachado controlado a `MAX_RUN_CROUCH = 1.6 px/tick`.

### Subsistema 3 — Salto, coyote time, jump buffer y wall-jump (`01_config.js`, `07_player.js`)
- Corte de salto variable (`JUMP_CUT = 0.52`) aplicado exactamente una vez al soltar Espacio (`_jumpCutApplied`).
- Gravedad diferenciada: reducción en el ápice (`APEX_VY_THRESHOLD = 1.5`, `APEX_GRAV_MUL = 0.82`) y caída más nítida (`FALL_GRAV_MUL = 1.12`).
- `upgrades.doubleJump` dejó de afectar `CFG.JUMP_VEL` del salto normal (solo potencia el doble salto de Alegría).
- Corregido el orden de decremento de `coyote` y `jumpBuffer` (se decrementan después de evaluarse), garantizando exactamente 6 ticks completos (100 ms) de coyote time y 8 ticks efectivos (133 ms) de jump buffer.
- Guardia de proximidad al suelo (`LAND_BUFFER_GUARD_PX = 6`) para evitar gastar doble salto de Alegría cuando el jugador pulsa salto justo antes de aterrizar.
- Deslizamiento de pared direccional y `WALL_COYOTE_FRAMES = 4` para saltos de pared más precisos.

### Subsistema 4 — Dash y colisiones ofensivas (`01_config.js`, `07_player.js`)
- Búfer de dash de 4 ticks (`DASH_BUFFER_FRAMES = 4`), límite de 1 dash aéreo (`airDashUsed`) recargado al aterrizar, en pared, en agua-Calma, en resortes, en viento y en vapor.
- Conservación de inercia de salida controlada (`DASH_END_VX_MUL = 1.15`) y cancelación por salto en suelo durante los últimos 3 ticks.
- Protección de compromiso inicial (`DASH_COMMIT_FRAMES = 4`) en `switchEmotion()` para impedir cancelaciones accidentales por cambio rápido de emoción.
- Gracia post-impacto de dash (`DASH_HIT_GRACE = 4`) y detección `_dashingThisTick` + caja AABB ofensiva generosa (`+4/+2 px`) en `updateEnemies()` para evitar daño mutuo o túnel en el último frame del dash.

### Subsistema 5 — Emociones y desbloqueo de capítulos (`01_config.js`, `07_player.js`, `15_level_manager.js`, `index.html`, `33_inventory.js`, `05_levels.js`)
- Unificación de la etiqueta visible `CALMA` / `CALMA · MAREA` (eliminando restos visuales de `TRISTEZA`).
- Corrección de signo en la mejora `slowFall` de Calma (`Math.max(0.95, CFG.SLOW_FALL_CALMA - sfLvl * 0.22)`).
- Sincronización del sensor de suelo con `p.fearReleaseTimer` para que los 400 ms (24 ticks) de persistencia al salir de Miedo sobre `H` mantengan soporte estable.
- Corrección crítica `CRT-02`: `15_level_manager.js` captura `prevMaxChapter` antes de registrar `completedLevels.push()`, `checkEmotionUnlockOnLevelComplete(key, prevMaxChapter)` dispara el aviso `NUEVA EMOCIÓN` y `getMaxChapterReached()` reconoce capítulos desbloqueados no secretos para quitar el candado en el HUD al instante.

### Subsistema 6 — Interacciones del mundo (`07_player.js`, `08_tiles.js`, `19_game_loop.js`)
- Extracción de `updateWorldValves()` y `updateEnemies()` fuera de `updatePlayer()` hacia `fixedUpdate()` en `19_game_loop.js`, eliminando la duplicación de velocidad `2×` en cooperativo local.
- Nuevo `updateTileTimers()` en `08_tiles.js`: enfriamiento por resorte (`SPRING_COOLDOWN = 6`) que evita doble conteo y recarga `usedDoubleJump`/`airDashUsed`; cristales `Y` con `+15` ticks de aguante bajo Miedo y regeneración tras `240` ticks cuando no están ocupados por un jugador.

### Subsistema 7 — Daño, enemigos, jefes y recuperación (`07_player.js`, `10_boss.js`, `14_render.js`, `40_game_feel.js`)
- `applyDamageKnockback()` corregido para evaluar `p.facing < 0 || p.facing === 'left'` y recibir `fromX` real desde enemigos y jefes.
- `triggerHitStop()` acotado a un máximo de `4` ticks (`67 ms < 80 ms`) para evitar sensación de congelación.
- Enemigos terrestres validan soporte de suelo antes de avanzar (`updateEnemies()`) y `gotita` respeta el paso seguro bajo Alegría.
- Nuevo flujo `triggerHazardHit(p)` para pinchos `X` y caídas al abismo con registro continuo de último suelo seguro `safeX/safeY`.
- Jefes actualizados con HP continuo por fase, `Boss.lightningTells` (renderizado en `14_render.js`), teletransporte precalculado visible con Miedo (`tpTargetX/Y`) y pilones del Guardián con extensión de ventana de daño.

### Subsistema 8 — Guardado, economía y despliegue (`06_game_state.js`, `25_upgrades.js`, `29_shop.js`, `scripts/sync-build.mjs`, `package.json`, `.github/workflows/deploy-pages.yml`)
- `getUpgradeCost()` centralizado y compartido por menú de mejoras y tienda.
- Serialización y carga compatibles (`version: 1..SAVE_VERSION`) incluyendo `bestiaryData`, `loreFragmentsData`, `stats.endingsSeen` y `stats.bossTypes`.
- Regex de validación de `keepsakesFound` ampliada a `/^[LS]\d+:[0-9]+:[0-9]+$/`.
- `resetAllProgress()` limpia completamente reliquias, diálogos del hermano, bestiario y lore.
- Generación de `./build` automatizada y validada con `node --check` sobre los 47 scripts cargados por `index.html` + `server.js`.

---

## 3. Archivos creados y modificados

### Creados
- [scripts/sync-build.mjs](file:///c:/Users/jeiro/Documents/Carpincho%20Emo%20shift/Emo_shift_travel/scripts/sync-build.mjs)
- [docs/redesign/04_IMPLEMENTACION_GAMEPLAY.md](file:///c:/Users/jeiro/Documents/Carpincho%20Emo%20shift/Emo_shift_travel/docs/redesign/04_IMPLEMENTACION_GAMEPLAY.md)
- [docs/redesign/04_PARAMETROS_GAMEPLAY.md](file:///c:/Users/jeiro/Documents/Carpincho%20Emo%20shift/Emo_shift_travel/docs/redesign/04_PARAMETROS_GAMEPLAY.md)
- [docs/redesign/04_REPORTE_DE_PRUEBAS.md](file:///c:/Users/jeiro/Documents/Carpincho%20Emo%20shift/Emo_shift_travel/docs/redesign/04_REPORTE_DE_PRUEBAS.md)
- [docs/redesign/04_REGRESIONES_Y_LIMITACIONES.md](file:///c:/Users/jeiro/Documents/Carpincho%20Emo%20shift/Emo_shift_travel/docs/redesign/04_REGRESIONES_Y_LIMITACIONES.md)

### Modificados (fuente de verdad en raíz)
- [index.html](file:///c:/Users/jeiro/Documents/Carpincho%20Emo%20shift/Emo_shift_travel/index.html)
- [package.json](file:///c:/Users/jeiro/Documents/Carpincho%20Emo%20shift/Emo_shift_travel/package.json)
- [.github/workflows/deploy-pages.yml](file:///c:/Users/jeiro/Documents/Carpincho%20Emo%20shift/Emo_shift_travel/.github/workflows/deploy-pages.yml)
- [MANUAL_COMPLETO_DEL_JUEGO.md](file:///c:/Users/jeiro/Documents/Carpincho%20Emo%20shift/Emo_shift_travel/MANUAL_COMPLETO_DEL_JUEGO.md) (solo sección de controles y reglas básicas de movimiento)
- [js/01_config.js](file:///c:/Users/jeiro/Documents/Carpincho%20Emo%20shift/Emo_shift_travel/js/01_config.js)
- [js/03_controls.js](file:///c:/Users/jeiro/Documents/Carpincho%20Emo%20shift/Emo_shift_travel/js/03_controls.js)
- [js/05_levels.js](file:///c:/Users/jeiro/Documents/Carpincho%20Emo%20shift/Emo_shift_travel/js/05_levels.js) (solo texto del letrero tutorial de `L2`, 0 cambios de geometría)
- [js/06_game_state.js](file:///c:/Users/jeiro/Documents/Carpincho%20Emo%20shift/Emo_shift_travel/js/06_game_state.js)
- [js/07_player.js](file:///c:/Users/jeiro/Documents/Carpincho%20Emo%20shift/Emo_shift_travel/js/07_player.js)
- [js/08_tiles.js](file:///c:/Users/jeiro/Documents/Carpincho%20Emo%20shift/Emo_shift_travel/js/08_tiles.js)
- [js/10_boss.js](file:///c:/Users/jeiro/Documents/Carpincho%20Emo%20shift/Emo_shift_travel/js/10_boss.js)
- [js/14_render.js](file:///c:/Users/jeiro/Documents/Carpincho%20Emo%20shift/Emo_shift_travel/js/14_render.js)
- [js/15_level_manager.js](file:///c:/Users/jeiro/Documents/Carpincho%20Emo%20shift/Emo_shift_travel/js/15_level_manager.js)
- [js/18_input.js](file:///c:/Users/jeiro/Documents/Carpincho%20Emo%20shift/Emo_shift_travel/js/18_input.js)
- [js/19_game_loop.js](file:///c:/Users/jeiro/Documents/Carpincho%20Emo%20shift/Emo_shift_travel/js/19_game_loop.js)
- [js/22_controls_remap.js](file:///c:/Users/jeiro/Documents/Carpincho%20Emo%20shift/Emo_shift_travel/js/22_controls_remap.js)
- [js/25_upgrades.js](file:///c:/Users/jeiro/Documents/Carpincho%20Emo%20shift/Emo_shift_travel/js/25_upgrades.js)
- [js/29_shop.js](file:///c:/Users/jeiro/Documents/Carpincho%20Emo%20shift/Emo_shift_travel/js/29_shop.js)
- [js/33_inventory.js](file:///c:/Users/jeiro/Documents/Carpincho%20Emo%20shift/Emo_shift_travel/js/33_inventory.js)
- [js/40_game_feel.js](file:///c:/Users/jeiro/Documents/Carpincho%20Emo%20shift/Emo_shift_travel/js/40_game_feel.js)

### Regenerado automáticamente
- `build/` (copiado íntegramente desde la raíz mediante `node scripts/sync-build.mjs`).

### No modificados (intactos por restricción)
- `EmoShiftTravel_v13.28.zip` (archivo histórico preservado).
- `assets/` (sin eliminaciones ni reemplazos).
- `js/16_cinematics.js`, `js/20_screens.js` (selector de campaña reservado para Prompt 05), `js/37_online_multiplayer.js`, `server.js` y todos los módulos de sprites/arte/audio.
