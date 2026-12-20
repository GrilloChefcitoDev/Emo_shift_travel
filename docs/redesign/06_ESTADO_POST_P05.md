# EMO-SHIFT TRAVEL — Estado Real del Repositorio Post-Prompt 05 (Prompt 06)

**Fecha de verificación directa:** 2026-12-19  
**Workspace verificado:** `c:\Users\jeiro\Documents\Carpincho Emo shift\Emo_shift_travel`  
**Tipo de etapa:** Auditoría técnica de solo lectura (sin modificaciones a código, mapas, arte, recursos, guardados ni `./build`).

---

## 1. Preparación segura, control de cambios y respaldos

- **Identidad del workspace:** Confirmado como **EMO-SHIFT TRAVEL** (HTML/CSS/JS/Canvas 2D, `960 × 540`, tiles `28 × 28 px`, 30 mapas).
- **Git local:** `git` **no está instalado** en el entorno (`Get-Command git` devuelve vacío).
- **Mecanismo real de restauración verificado:**
  - Respaldo previo a Prompt 04: `C:\Users\jeiro\.gemini\antigravity\brain\3ecd71fa-1ac4-4d61-85f5-10c2ff89d2b2\scratch\backup_pre_p04\` (`19` archivos: `.github/workflows/deploy-pages.yml`, `index.html`, `package.json` y 16 módulos `js/`).
  - Respaldo previo a Prompt 05: `C:\Users\jeiro\.gemini\antigravity\brain\3ecd71fa-1ac4-4d61-85f5-10c2ff89d2b2\scratch\backup_pre_p05\` (`5` archivos: `index.html`, `styles.css`, `15_level_manager.js`, `18_input.js`, `20_screens.js`).
  - Archivo histórico intacto: [EmoShiftTravel_v13.28.zip](file:///c:/Users/jeiro/Documents/Carpincho%20Emo%20shift/Emo_shift_travel/EmoShiftTravel_v13.28.zip) (`38.25 MB`, sin modificar). Note: `EmoShiftTravel_v13.29.zip` no existe en el repositorio.

---

## 2. Verificación de fuente de verdad y publicación (`./build`)

| Comprobación | Evidencia directa en disco | Estado |
|---|---|---|
| **Raíz como copia vigente** | [index.html](file:///c:/Users/jeiro/Documents/Carpincho%20Emo%20shift/Emo_shift_travel/index.html) carga 47 módulos de `js/` + `css/styles.css` + `assets/`. | **Completado y verificado** |
| **Script reproducible** | [scripts/sync-build.mjs](file:///c:/Users/jeiro/Documents/Carpincho%20Emo%20shift/Emo_shift_travel/scripts/sync-build.mjs) existe y soporta `--check-only` (solo lectura). | **Completado y verificado** |
| **`package.json`** | Contiene `check:js`, `build:web`, `build` y `lint` apuntando a `scripts/sync-build.mjs` sin añadir dependencias nuevas. | **Completado y verificado** |
| **CI GitHub Pages** | [.github/workflows/deploy-pages.yml](file:///c:/Users/jeiro/Documents/Carpincho%20Emo%20shift/Emo_shift_travel/.github/workflows/deploy-pages.yml) configura Node 20, ejecuta `npm run build:web` y publica `./build`. | **Completado y verificado** |
| **Sintaxis JS solo lectura** | `node scripts/sync-build.mjs --check-only` → `OK — 48 archivos verificados (47 cargados por index.html + server.js)`. | **Completado y verificado** |
| **Paridad SHA-256 raíz ↔ `./build`** | Comparación directa archivo por archivo: `Root managed: 499 | Build total: 499 | Identical: 499 | Diff: 0 | MissingInBuild: 0 | ExtraInBuild: 0`. Ningún cambio exclusivo en `build/`. | **Completado y verificado** |

---

## 3. Verificación de la documentación de Prompts 01–05

Se comprobó directamente la existencia de los **24 documentos Markdown** y **3 capturas PNG** en `docs/redesign/`:

- **Prompt 01 (5/5 presentes):** `01_AUDITORIA_TECNICA.md`, `01_MAPA_DE_ARQUITECTURA.md`, `01_INVENTARIO_DE_SISTEMAS.md`, `01_VERSIONES_Y_DESPLIEGUE.md`, `01_BACKLOG_TECNICO.md`.
- **Prompt 02 (5/5 presentes):** `02_BIBLIA_MAESTRA_GDD.md`, `02_BIBLIA_NARRATIVA_Y_CANON.md`, `02_DIRECCION_DE_MUNDO.md`, `02_PILARES_Y_CRITERIOS_DE_CALIDAD.md`, `02_DECISIONES_PENDIENTES.md`.
- **Prompt 03 (6/6 presentes):** `03_GDD_GAMEPLAY.md`, `03_ESPECIFICACION_MOVIMIENTO.md`, `03_MATRIZ_EMOCIONES.md`, `03_DISENO_INTERACCIONES_Y_COMBATE.md`, `03_CURVA_DIFICULTAD_Y_APRENDIZAJE.md`, `03_DECISIONES_DE_GAMEPLAY_PENDIENTES.md`.
- **Prompt 04 (4/4 presentes):** `04_IMPLEMENTACION_GAMEPLAY.md`, `04_PARAMETROS_GAMEPLAY.md`, `04_REPORTE_DE_PRUEBAS.md`, `04_REGRESIONES_Y_LIMITACIONES.md`.
- **Prompt 05 (4/4 presentes + 3 capturas):** `05_DISENO_MAPA_CAMPANA.md`, `05_GRAFO_DE_PROGRESION.md`, `05_IMPLEMENTACION_MAPA.md`, `05_REPORTE_PRUEBAS_MAPA.md`, más `screenshots/05_mapa_vista_general.png`, `05_mapa_tramo_bifurcacion.png`, `05_overlay_bifurcacion.png`.

---

## 4. Auditoría real por sistema (Estado verificado post-Prompt 05)

| Sistema / Área | Estado real | Evidencia directa en código / disco | Qué falta o qué divergencia existe |
|---|---|---|---|
| **Gameplay núcleo (movimiento, salto, coyote, buffer, dash, emociones, daño, checkpoints)** | **Completado y verificado** *(automatizado)* / **Implementado, no verificado** *(tacto humano)* | `js/01_config.js`, `js/07_player.js`, `js/08_tiles.js`, `js/10_boss.js`, `js/19_game_loop.js`; `TST-01..14` = `14/14 PASS` en raíz y `./build`. | Falta validación humana de game feel (teclado real, móvil táctil y mezcla audible). |
| **Cooperativo local (`Player2`, `1×` enemigos/válvulas)** | **Completado y verificado** *(simulación)* / **Implementado, no verificado** *(2 jugadores humanos)* | `updateWorldValves()` y `updateEnemies()` en `19_game_loop.js` (`TST-12` `dSingle=dCoop=1.8750`). | Falta prueba manual con 2 personas simultáneas en teclado físico. |
| **Persistencia (Bestiario, Lore, finales, mejoras, controles)** | **Completado y verificado** | `js/06_game_state.js`, `js/25_upgrades.js`, `js/29_shop.js`, `js/03_controls.js`; `TST-11` y `TST-13` `PASS`. | Mantener compatibilidad al añadir futuros datos narrativos/UI. |
| **Mapa de campaña y bifurcaciones (`#levelSelect`, `#routeChoice`)** | **Completado y verificado** *(automatizado)* | `index.html`, `js/20_screens.js`, `js/15_level_manager.js`, `css/styles.css`; `MAP-01..08` = `8/8 PASS` en raíz y `./build`, 24 campaña + 6 secretos, 35 enlaces SVG, 0 retrocesos. | Falta validación táctil en teléfono físico (`360 × 640`). |
| **Nombre `CALMA` (2.ª emoción)** | **Regresión / inconsistente** *(parcialmente residual)* | HUD, `01_config.js`, `07_player.js`, `20_screens.js`, `33_inventory.js` usan `CALMA`, **PERO** `js/36_enemy_sprites.js` (12 líneas), `js/37_bestiary.js` (3 líneas) y `js/38_lore_fragments.js` (4 líneas) aún muestran o evalúan `'TRISTEZA'` / `'tristeza'`. | Unificar esas 19 referencias en Bestiario, Lore y textos de especies. |
| **Canon narrativo: prólogo y finales (`js/16_cinematics.js`)** | **Regresión / inconsistente** | Líneas `341–420` y `428–470`: mantiene el guion rechazado *"Todo empezó con un accidente. Nara lleva semanas en coma"*, jerga (*"parce", "mi reina", "vaina", "carajo"*), los 3 finales con Nara despertando del coma y `+15 PTS DE MEMORIA` (L469). | Reescribir `STORY_INTRO`, `STORY_ANIMS` y `showFinalCinematic` (A/B/C) al canon oficial (`Tomás` hospitalizado y vivo; `Nara` espera noticias; español sobrio; retirar/ajustar QTE y `PTS`). |
| **Canon narrativo: recuerdos por nivel (`js/30_memory_cinematics.js`)** | **Regresión / inconsistente** *(más amplio de lo reportado antes)* | Auditoría línea por línea (`L36–277`): **al menos 18 de los 30 recuerdos** conservan la trama vieja (*"al lado de mi cama en el hospital"*, *"La noche del accidente"*, violencia explícita de padre borracho, pastillas/humo de madre) o voseo/jerga (*"parcera"*, *"vos"*, typo *"reclambaba"*). Solo `L22–L24` y algunos secretos coinciden con el tono sobrio. | Reescribir las entradas en conflicto de `MEMORIES_BY_LEVEL` al canon de `02_BIBLIA_NARRATIVA_Y_CANON.md` y `GUION_HISTORIA_COMPLETA.md`. |
| **Intros de jefes (`js/34_boss_intro_cinematics.js`)** | **Completado y verificado** *(canon alineado)* | `BOSS_INTROS` (`menor`, `guardian`, `espejo`, `final`, L14–63) ya usa español sobrio y coincide con el canon oficial. | Solo revisar enlace visual si cambian retratos/UI. |
| **Fragmentos de Lore ambiental (`js/38_lore_fragments.js`)** | **Regresión / inconsistente** | `19` fragmentos contra `js/05_levels.js` (`TILE=28`): **`3` dentro de piedra `#`** (`L1_wall_01`, `L13_valve_01`, `L16_root_01`), **`15` flotando en el aire** y solo **`1` apoyado sobre suelo** (`L24_mirror_01`). Comentario en L84 asume `tiles * 32` en vez de `28`. | Recolocar sobre tiles reales junto al rediseño de los 30 escenarios y corregir `emotionHint: 'tristeza'` → `'calma'`. |
| **Escenarios físicos (30 mapas en `js/05_levels.js`)** | **Pendiente** *(intactos por diseño de P01–05)* | BFS `30/30 OK` (`errors=0`), pero geometrías no rediseñadas; además `S1`/`S3` anclados a `L6` (Cap. 2) contienen tiles `H` de Miedo (Cap. 3). | Rediseño completo de ritmo, exploración, señales y geometría por Tramo (I–V + Secretos). |
| **NPC y presencia narrativa (`js/32_brother_npc.js`)** | **Parcial / prototipo** | `Recuerdo de Tomás` (`BrotherNPC`, tile `'Q'`) tiene diálogos canónicos para **7 niveles** (`L1, L4, L7, L10, L13, L15, L16`), pero `js/05_levels.js` solo coloca `'Q'` en **5** (`L1, L4, L7, L15, L16`) → **`L10` y `L13` son inalcanzables hoy**. Ningún otro NPC existe in-level (Mamá, Tía Clara solo existen en texto; `M` es máquina sin personaje). | Colocar `'Q'` en `L10`/`L13`, expandir presencia en Tramos IV–V (`L11`, `L20`, `L24`) y definir si aparecen otros personajes en escenas/estaciones. |
| **Arte, sprites y recursos (`assets/` + módulos `05*`)** | **Parcial / prototipo** *(con gran volumen no utilizado/duplicado)* | `441` archivos (`38.55 MB`). En uso real: `assets/musica/` (9 MP3, `28.35 MB`), `assets/char/` (46 PNG), `assets/enemies/` (100 PNG), `assets/bosses/` (156 archivos), `assets/ui/` (`logo.png` + 5 corazones SVG), `assets/fonts/` (2 TTF), `assets/logos/` (4–5 PNG). **No usados o duplicados en disco y copiados hoy a `./build`:** `assets/music/` (`4.30 MB`, duplicado byte-a-byte de `musica/calma.mp3` y `menu.mp3`), `assets/objects/` (29 PNG), `assets/sprites/` (23 PNG), `assets/icons/` (19 SVG), `assets/characters/` (6 sheets), `assets/palettes/` (9 PNG), `assets/promo/` (3 PNG, `2.18 MB`), `assets/screenshots/` (21 PNG, `0.65 MB`). Además 3 JS no cargados (`05_sprites_data.js`, `05b_assets_data.js`, `presskit.js`) y `test_write.txt` en raíz. | Auditar licencias `itch.io`, separar recursos de desarrollo de `./build`, eliminar duplicados tras aprobación y producir arte diferenciador de biomas/fondos/tiles según `02_DIRECCION_DE_MUNDO.md`. |
| **Interfaz global (17 overlays aparte de `#levelSelect`)** | **Parcial / prototipo** | `index.html` mantiene 18 overlays (`mainMenu`, `storyIntro`, `difficultySelect`, `customizeScreen`, `multiplayerScreen`, `achievementsScreen`, `upgradesScreen`, `optionsScreen`, `controlsScreen`, `pauseScreen`, `cinematic`, `gameOverScreen` [código muerto parcial], `victoryScreen`, `memoryCinematic`, `shopScreen`, `inventoryScreen`, `creditsScreen` + `bestiaryScreen` dinámico). Coexisten estilos acumulados de v5, v13.15, v13.19, v13.25 y v13.30 (`css/styles.css` tiene `1,920+` líneas), falta uniformidad de tecla `ESC` y permanecen logos **Clarity** (`index.html` L48–49 y L240–241). | Rediseño unificado bajo la línea visual sobria de Prompt 05, limpieza de CSS duplicado y resolución de marca `Clarity`. |
| **Audio y mezcla** | **Implementado, no verificado** *(mezcla audible)* | `js/02_audio.js` carga 9 MP3 reales + WebAudio SFX. No se verificó balance audible en navegador con altavoces reales. | Prueba manual de mezcla, crossfade y volumen en navegador real. |
| **Multijugador online (`js/37_online_multiplayer.js`, `server.js`)** | **Parcial / prototipo** *(pospuesto)* | Sin tocar durante P01–P05 por restricción expresa. | Mantener fuera de alcance de campaña individual salvo decisión posterior. |

---

## 5. Diferencias clave entre informes previos y hallazgos directos de Prompt 06

1. **`js/30_memory_cinematics.js` tenía más conflictos de canon de los reportados:** los informes previos mencionaban "4 restos" en `30_memory_cinematics.js`; la lectura completa de las líneas `36–277` mostró que **al menos 18 de 30 entradas** (incluyendo `L1`, `L2`, `L4`, `L5`, `L12`, `L14`, `L19`, `L20`, `L21`) todavía reflejan el guion rechazado de Nara en coma/accidente o usan voseo/jerga.
2. **Residuos visibles de `TRISTEZA` en Bestiario y Lore:** aunque HUD, menú, inventario y mapa muestran `CALMA`, el Bestiario (`36_enemy_sprites.js` + `37_bestiary.js`) y `38_lore_fragments.js` aún exponen `'TRISTEZA'` en 19 líneas.
3. **Diálogos huérfanos en `js/32_brother_npc.js`:** `L10` y `L13` tienen diálogos canónicos completos ya escritos, pero ningún tile `'Q'` en `js/05_levels.js` los invoca.
4. **Peso muerto dentro de `./build`:** `scripts/sync-build.mjs` logra paridad 499/499 perfecta, pero actualmente copia ~`7.8 MB` de recursos no usados en runtime (`assets/music/` duplicado, `assets/screenshots/`, `assets/promo/`, `assets/palettes/`, etc.) hacia GitHub Pages.
