# 01 — Mapa de Arquitectura de EMO-SHIFT TRAVEL

**Fecha:** 2026-12-19  
**Base analizada:** `index.html` y `js/` (raíz del repositorio). El orden de carga en `build/index.html` es idéntico (47 scripts), aunque 26 archivos difieren en contenido.

---

## 1. Visión general de la arquitectura

El proyecto usa una **arquitectura clásica de scripts globales secuenciales (`<script src="js/...">`)** sin ES Modules (`import`/`export`), sin empaquetador (bundler) y sin framework de juego.

- **Espacio de nombres:** **456 símbolos de nivel superior** (constantes, variables y funciones) comparten el ámbito global del navegador.
- **Estado centralizado:** el objeto global `Game` (`06_game_state.js`) actúa como *service locator* / almacén mutable leído y escrito por **31 módulos**.
- **Bucle de juego:** `19_game_loop.js` ejecuta `requestAnimationFrame(loop)` con acumulador de paso fijo (`FRAME_DT_MS = 1000/60`, `MAX_STEPS_PER_FRAME = 5`) llamando a `fixedUpdate()` y luego a `render()` (`14_render.js`).
- **Interfaz híbrida:** el mundo jugable, el bestiario, los recuerdos cinemáticos y las intros de jefe se dibujan en `<canvas id="game" width="960" height="540">`; los menús, HUD, tienda, inventario, pausa, selector de niveles y diálogos de prólogo/epílogo se renderizan en overlays HTML/CSS dentro de `#gameContainer`.

---

## 2. Diagrama de capas y flujo de carga

```mermaid
flowchart TD
    subgraph L1["Capa 1: Configuración, Audio, Controles y Paletas"]
        M01["01_config.js (CFG, EMOTION_INFO, DIFFICULTY)"]
        M02["02_audio.js (Audio, Music, WebAudio + MP3)"]
        M03["03_controls.js (Controls, persistencia teclas)"]
        M04["04_palettes.js (paletas base)"]
    end

    subgraph L2["Capa 2: Datos de Sprites, Mundo y Niveles"]
        M05a["05_nara_data.js / 05_world_data.js (RLE)"]
        M05c["05c2_sprite_engine -> 05c3_nara_png -> 05c4_enemy_png -> 05c5_shadow_brother -> 05c_asset_sprites -> 05_sprites"]
        M05L["05_levels.js (LEVELS x30, rebuildLevelRoute, LEVEL_NEXT, LEVEL_SELECT_ORDER)"]
    end

    subgraph L3["Capa 3: Estado, Simulación y Renderizado Core"]
        M06["06_game_state.js (Game, saveGame, loadGameSave, UPGRADES, SHOP_ITEMS, ACHIEVEMENTS)"]
        M07["07_player.js (Player, Player2, físicas, emociones, combate, combo)"]
        M08["08_tiles.js (colisiones, tiles interactivos, agua, vapor, olas)"]
        M09["09_world_art.js (tiles 3-tono, arquitectura biomas, tren, guías)"]
        M10["10_boss.js (4 jefes, fases, QTE resonancia)"]
        M11["11_particles.js (partículas y clima por bioma)"]
        M12["12_camera.js (cámara, seguimiento, shake)"]
        M13["13_ui_helpers.js (HUD, toasts, subtítulos, timer)"]
        M14["14_render.js (renderizado principal Canvas 2D)"]
        M15["15_level_manager.js (loadLevel, exitAnim, completeLevel, rutas)"]
    end

    subgraph L4["Capa 4: Narrativa, Input, Loop y Pantallas UI"]
        M16["16_cinematics.js (prólogo, QTE cinta, cinemáticas, 3 finales)"]
        M18["18_input.js (keys, justPressed, teclado global, remapeo)"]
        M19["19_game_loop.js (fixedUpdate 60Hz, loop rAF)"]
        M20["20_screens.js (menús, mapa de campaña, créditos, pausa)"]
        M21["21_options / 22_controls_remap / 23_customize / 24_achievements / 25_upgrades"]
        M26["26_multiplayer.js + 37_online_multiplayer.js (co-op local y WS relay)"]
        M27["27_ui_wireup.js (eventos DOM de menús y pantallas)"]
    end

    subgraph L5["Capa 5: Sistemas Extendidos y Arranque"]
        M29["29_shop.js / 33_inventory.js (tienda y cuaderno 3 pestañas)"]
        M30["30_memory_cinematics.js / 32_brother_npc.js / 34_boss_intro_cinematics.js"]
        M35["35_boss_sprites / 38_boss_animations / 36_enemy_sprites"]
        M37["37_bestiary.js / 38_lore_fragments.js / 40_game_feel.js"]
        M28["28_boot.js (initUI, initShopUI, showMainMenu, rAF loop)"]
    end

    L1 --> L2 --> L3 --> L4 --> L5
    M05c -. "sobrescribe drawNara()" .-> M05c
    M06 --> M07 & M15 & M20 & M29 & M33 & M37
    M18 --> M07 & M16 & M29 & M33 & M37
    M19 --> M07 & M10 & M11 & M12 & M14 & M15 & M30 & M32 & M37 & M40
    M28 --> M27 & M29 & M20 & M19
```

---

## 3. Inventario completo de módulos (en orden exacto de carga en `index.html`)

| Orden | Archivo | Líneas | Tamaño | Responsabilidad principal |
|---:|---|---:|---:|---|
| 1 | `js/01_config.js` | 47 | 4 KB | Constantes físicas (`CFG`), paletas emocionales (`EMOTION_INFO`) y tabla `DIFFICULTY`. |
| 2 | `js/02_audio.js` | 594 | 28 KB | Motor de audio WebAudio (SFX procedurales, bus `emotionGain` en 3 capas, audio ambiental) y reproducción MP3 desde `assets/musica/`. |
| 3 | `js/03_controls.js` | 250 | 10 KB | Mapa de controles P1/P2 por `event.code`, detección de conflictos y persistencia en `localStorage['emoShift_controls_v3']`. |
| 4 | `js/04_palettes.js` | 26 | 2 KB | Paletas auxiliares de color para sprites/escenas. |
| 5 | `js/05_nara_data.js` | 7 | 79 KB | Datos RLE embebidos de Nara, atuendos (`outfits`) y bufandas (`scarves`). |
| 6 | `js/05_world_data.js` | 7 | 123 KB | Datos RLE embebidos de elementos y utilería de estación (`WORLD_DATA`). |
| 7 | `js/05c2_sprite_engine.js` | 363 | 16 KB | Motor de decodificación/caché de sprites RLE y tintado (`SpriteEngine`); define una primera `drawNara()`. |
| 8 | `js/05c3_nara_png.js` | 325 | 15 KB | Cargador PNG de sprites de Nara; **redefine (sobrescribe) `drawNara()`** con fallback a `SpriteEngine`. |
| 9 | `js/05c4_enemy_png.js` | 173 | 7 KB | Cargador PNG de fotogramas direccionales para enemigos. |
| 10 | `js/05c5_shadow_brother.js` | 211 | 8 KB | Sprites y dibujado del Recuerdo de Tomás (`drawShadowBrother` / sprites hermano). |
| 11 | `js/05c_asset_sprites.js` | 136 | 7 KB | Registro de `SPECIES` (7 especies + eco), hitboxes y precarga de objetos PNG. |
| 12 | `js/05_sprites.js` | 116 | 5 KB | Definición de sombreros (`HATS`) y utilidades de renderizado de accesorios. |
| 13 | `js/05_levels.js` | 1288 | 107 KB | 30 niveles (`LEVELS`), perfiles `LEVEL_DESIGN_PROFILES`, generador `rebuildLevelRoute()`, grafo `LEVEL_NEXT` y `LEVEL_SELECT_ORDER`. |
| 14 | `js/06_game_state.js` | 465 | 24 KB | Estado global `Game`, `setSessionMode()`, `ACHIEVEMENTS`, `UPGRADES`, `SHOP_ITEMS`, `loadGameSave()`, `saveGame()`, `resetAllProgress()`. |
| 15 | `js/07_player.js` | 1320 | 59 KB | Físicas de `Player`/`Player2`, salto/coyote/buffer/wall-jump, dash, cambio y desbloqueo de emociones, combate, combos, daño, muerte y reaparición. |
| 16 | `js/08_tiles.js` | 421 | 20 KB | Consulta de colisión sólida (`isSolidAt`), tiles interactivos (`B`, `H`, `Y`, `G`, `O`, `V`, `W`, `^`, `J`), persistencia de Miedo y olas minerales. |
| 17 | `js/09_world_art.js` | 709 | 32 KB | Render de terreno 3-tono (`drawGroundTile` v13.29), fondos/biomas, faroles-guía (`initGuides`) y tren de fondo (`initTrain`, `updateTrain`). |
| 18 | `js/10_boss.js` | 713 | 31 KB | Máquina de estados de los 4 jefes (`menor`, `guardian`, `espejo`, `final`), proyectiles, ondas, clones, teletransporte y QTE de resonancia final. |
| 19 | `js/11_particles.js` | 555 | 27 KB | Pool/emisión de partículas y sistema de clima ambiental por bioma (`initLevelWeather`, `updateParticles`). |
| 20 | `js/12_camera.js` | 58 | 3 KB | Seguimiento suave de cámara, soporte co-op y decaimiento de `shake`. |
| 21 | `js/13_ui_helpers.js` | 137 | 5 KB | Cola de toasts, subtítulos, barras de cooldown, formato de temporizador de nivel y temporizadores de pantalla (`scheduleScreen`). |
| 22 | `js/14_render.js` | 2237 | 103 KB | **Módulo más grande del proyecto.** Orquesta todo el renderizado Canvas 2D: parallax, mundo, tiles, entidades, cabello emocional de Nara, jefes, partículas, HUD debug, cinemáticas de memoria, intros de jefe, bestiario y lore. |
| 23 | `js/15_level_manager.js` | 498 | 24 KB | `loadLevel()`, generación de entidades desde la matriz ASCII, animación de puerta (`startExitSequence`), `completeLevel()`, desbloqueo de secretos y modal `openTravelRoute()`. |
| 24 | `js/16_cinematics.js` | 1038 | 58 KB | Prólogo `STORY_INTRO` (15 escenas + QTE de cinta), viñetas Canvas de historia, cinemáticas de nivel y `showFinalCinematic()` (Finales A, B y C). |
| 25 | `js/18_input.js` | 238 | 10 KB | Listeners globales `keydown`/`keyup`/`click`, máquina de despacho de entrada por `Game.state` y captura de remapeo. |
| 26 | `js/19_game_loop.js` | 202 | 8 KB | Acumulador de paso fijo `60 Hz`, `fixedUpdate()`, control de `hitStop`, pulso de HUD de combo y bucle `loop()`. |
| 27 | `js/20_screens.js` | 430 | 25 KB | Menú principal, selector de dificultad, **mapa de campaña por zonas + enlaces SVG (`showLevelSelect`, `drawJourneyLinks`)**, pausa y créditos con viaducto animado. |
| 28 | `js/21_options.js` | 100 | 5 KB | Sincronización de pantalla de opciones (volúmenes, sacudida, asistencia salto, FPS, partículas, debug y reset). |
| 29 | `js/22_controls_remap.js` | 60 | 3 KB | UI de reasignación de teclas P1/P2 y restauración por defecto. |
| 30 | `js/23_customize.js` | 154 | 7 KB | Pantalla de personalización de Nara (atuendo, bufanda, sombrero) con vista previa Canvas. |
| 31 | `js/24_achievements.js` | 32 | 2 KB | Renderizado de la cuadrícula de 22 logros. |
| 32 | `js/25_upgrades.js` | 49 | 2 KB | Pantalla de mejoras permanentes desde el menú principal (usa `UPGRADES.costs`). |
| 33 | `js/26_multiplayer.js` | 14 | 1 KB | Envoltura mínima para abrir la pantalla multijugador. |
| 34 | `js/37_online_multiplayer.js` | 97 | 5 KB | Cliente WebSocket experimental `OnlineCoop` (se carga **antes** que `27_ui_wireup.js` pese a su numeración `37`). |
| 35 | `js/27_ui_wireup.js` | 209 | 10 KB | Enlace de todos los botones del DOM (`initUI`) y verificación de `emoShift_v3_storySeen`. |
| 36 | `js/29_shop.js` | 428 | 18 KB | Tienda in-level (puesto pixel-art animado, 3 categorías, compra con `SHOP_ITEMS.price` y `useConsumable`). |
| 37 | `js/30_memory_cinematics.js` | 743 | 35 KB | Escenas cinemáticas de recuerdo al completar niveles (`MEMORIES_BY_LEVEL`, dibujo Canvas directo). |
| 38 | `js/32_brother_npc.js` | 651 | 27 KB | NPC del Recuerdo de Tomás en nivel (tile `Q`), diálogos base, charla ambiental y diálogos reactivos al progreso. |
| 39 | `js/33_inventory.js` | 318 | 13 KB | Inventario / cuaderno de viaje translúcido con 3 pestañas (`items`, `powers`, `relics`). |
| 40 | `js/34_boss_intro_cinematics.js` | 359 | 16 KB | Secuencias de presentación de los 4 jefes antes del combate. |
| 41 | `js/35_boss_sprites.js` | 238 | 14 KB | Registro y carga de sprites PNG/rotaciones de jefes (`BOSS_PX_SPRITES`). |
| 42 | `js/38_boss_animations.js` | 133 | 6 KB | Hojas de animación frame a frame para los jefes (se carga **antes** que `36_enemy_sprites.js` pese a numerarse `38`). |
| 43 | `js/36_enemy_sprites.js` | 471 | 25 KB | Sprites de enemigos + diccionario `ENEMY_LORE` (8 especies) y helpers de lore/pistas. |
| 44 | `js/37_bestiary.js` | 718 | 22 KB | Sistema `Bestiary`, UI en Canvas, pistas flotantes y reactividad emocional de enemigos (`applyEmotionalReactivity`). Exporta 8 símbolos en `window.*`. |
| 45 | `js/38_lore_fragments.js` | 693 | 20 KB | Sistema `LoreFragments` (19 entradas en `LORE_FRAGMENT_CATALOG`), detección por proximidad/interacción y visor Canvas. Exporta 8 símbolos en `window.*`. |
| 46 | `js/40_game_feel.js` | 273 | 11 KB | `hitStop`, viñeta de daño, textos flotantes, retroceso, anillos de impacto y *look-ahead* de cámara. |
| 47 | `js/28_boot.js` | 103 | 4 KB | **Punto de arranque** (cargado último pese a numerarse `28`): listeners `resize`/`blur`/`visibilitychange`, desbloqueo de audio, `initUI()`, `initShopUI()`, `showMainMenu()` y `requestAnimationFrame(loop)`. |

### Archivos en `js/` NO cargados por `index.html`

| Archivo | Tamaño | Estado / Propósito detectado |
|---|---:|---|
| `js/05_sprites_data.js` | 11 KB | **Obsoleto** — mapas de píxeles 16×32 de v5.0 reemplazados por `05_nara_data.js` + `05c3_nara_png.js`. |
| `js/05b_assets_data.js` | 37 KB | **Obsoleto** — data-URLs base64 de v6.0 reemplazados por carga directa de PNG en `assets/`. |
| `js/presskit.js` | 4 KB | Script independiente de un presskit web (junto con `css/presskit.css`); no forma parte del juego ni hay `presskit.html` en la raíz. |

*(También faltan los números `17`, `31` y `39` en la secuencia de nombres de archivo; `17` vive embebido dentro de `16_cinematics.js`.)*

---

## 4. Variables globales compartidas y acoplamiento crítico

Top de símbolos globales con mayor abanico de dependencia entre los 47 scripts cargados:

| Símbolo global | Definido en | Módulos consumidores | Riesgo de acoplamiento |
|---|---|---:|---|
| `Game` | `06_game_state.js` | 31 | Cualquier cambio de clave o estado afecta a casi toda la base de código. |
| `Audio` | `02_audio.js` | 20 | Llamado directamente sin interfaz desacoplada; depende del desbloqueo de gesto del navegador. |
| `Player` / `Player2` | `07_player.js` | 17 / 7 | Múltiples módulos leen/escriben campos internos (`fearReleaseTimer`, `comboState`, `tomásTableau`, `attackCombo`). |
| `CFG` / `EMOTION_INFO` | `01_config.js` | 16 / 8 | Fuente única de constantes físicas y paletas. |
| `ctx` / `canvas` | `14_render.js` | 16 / 15 | Declarados en el módulo 14 pero usados por módulos posteriores (`18`, `30`, `32`, `34`, `37`, `38`, `40`). |
| `saveGame` | `06_game_state.js` | 14 | Llamado por bestiario y lore, pero `saveGame()` ignora sus campos. |
| `showToast` | `13_ui_helpers.js` | 14 | Acopla lógica de gameplay directamente a notificaciones DOM. |
| `keys` / `justPressed` | `18_input.js` | 11 | Mutados por `18_input.js`, `19_game_loop.js` (limpieza de `justPressed`) y `28_boot.js` (`clearAllInput`). |
| `LEVELS` | `05_levels.js` | 9 | Mutado al cargar por `rebuildLevelRoute()`. |

---

## 5. Dependencias implícitas, orden sensible y responsabilidades mezcladas

### 5.1 Puntos de orden de carga estrictamente sensibles
1. **Colisión silenciosa de `drawNara()`:** `05c2_sprite_engine.js` define `function drawNara(...)` y `05c3_nara_png.js` la sobrescribe inmediatamente después. Invertir el orden rompe el sprite PNG de Nara sin error en consola.
2. **Ejecución inmediata al parsear `06_game_state.js`:** la línea 380 ejecuta `loadGameSave()` al cargarse el script, antes de que existan `Player`, `Bestiary`, `LoreFragments` o `initUI()`. Requiere que `LEVELS`, `NARA_DATA` y `HATS` ya estén cargados previamente.
3. **Mutación de `LEVELS` al parsear `05_levels.js`:** la línea 1236 ejecuta `rebuildLevelRoute()` en tiempo de carga del script.
4. **Numeración engañosa:** `37_online_multiplayer.js` debe ir antes de `27_ui_wireup.js`; `38_boss_animations.js` antes de `36_enemy_sprites.js`; `28_boot.js` siempre debe ser el último script. Además hay dos prefijos repetidos (`37_*` y `38_*`).
5. **`canvas` y `ctx` en `14_render.js`:** `18_input.js` adjunta `canvas.addEventListener('click', ...)` asumiendo que `14_render.js` ya definió la variable global `canvas`.

### 5.2 Módulos con responsabilidades mezcladas ("God modules")
- **`js/14_render.js` (2,237 líneas / 103 KB):** mezcla renderizado de mundo, capas parallax, animación de cabello de Nara, render de partículas (v13.29), dibujo de enemigos/efectos emocionales, HUD de depuración y llamadas a UI de bestiario/lore/cinemáticas.
- **`js/07_player.js` (1,320 líneas / 59 KB):** mezcla físicas de movimiento, colisión de jugador, IA/actualización de enemigos (`Game.echoes`), sistema de combate/combos, daño/respawn, HUD de combos/estrellas y progresión de desbloqueo emocional.
- **`js/05_levels.js` (1,288 líneas / 107 KB):** mezcla datos estáticos de 30 mapas, metadatos narrativos (`intro`, `keepsakeName`), generador procedural de niveles (`rebuildLevelRoute`), tabla de progresión (`LEVEL_NEXT`) y orden de interfaz (`LEVEL_SELECT_ORDER`).
- **`js/16_cinematics.js` (1,038 líneas / 58 KB):** mezcla el guion de texto, el motor de render de retratos y viñetas, el QTE de la cinta y las reglas de evaluación de los 3 finales.
- **`js/15_level_manager.js` (498 líneas):** mezcla carga de nivel, actualización de corazones del HUD DOM (`updateHpBar`), animación de salida, evaluación de logros, reglas de desbloqueo de secretos y creación dinámica del overlay DOM `#routeChoice`.
- **`js/20_screens.js` (430 líneas):** mezcla navegación de pantallas, lógica de desbloqueo de secretos (duplicada de `15_level_manager.js`), cálculo topológico del grafo de campaña, renderizado SVG del mapa y animación Canvas de créditos.
