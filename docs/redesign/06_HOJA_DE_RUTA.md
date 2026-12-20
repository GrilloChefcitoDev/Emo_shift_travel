# EMO-SHIFT TRAVEL — Hoja de Ruta Post-Prompt 05 (Prompts 07 a 12)

**Fecha:** 2026-12-19  
**Principio rector:** minimizar retrabajo. Ninguna fase masiva (como reconstruir 30 escenarios o rediseñar 18 pantallas) debe ejecutarse sobre narrativa en conflicto o físicas sin validación humana.

---

## 1. Mapa de dependencias y paralelismo

```mermaid
flowchart TD
    P06["Prompt 06 · Auditoría y Hoja de Ruta (ACTUAL)"] --> P07["Prompt 07 · Canon Narrativo, Cinemáticas, Terminología + Validación Manual P04-P05"]
    P07 --> P08["Prompt 08 · Rediseño de los 30 Escenarios + 19 Lore Fragments + Tiles Q"]
    P07 --> P10A["Prompt 10 (Diseño/Inventario) · Dirección de Arte y Licencias (paralelo a P08)"]
    P08 --> P09["Prompt 09 · Expansión de NPC, Diálogos Reactivos y Presencia Narrativa"]
    P08 --> P10B["Prompt 10 (Integración) · Sprites, Fondos, Tiles, VFX y Depuración de assets/"]
    P10A --> P10B
    P07 --> P11["Prompt 11 · Rediseño Integral de la Interfaz Global (17 Overlays + HUD)"]
    P10B --> P11
    P09 --> P12["Prompt 12 · Audio, Accesibilidad, Rendimiento, Regresión Total y Release Candidate"]
    P10B --> P12
    P11 --> P12
```

### Qué puede hacerse en paralelo vs qué debe esperar
- **Secuencial obligatorio:**
  - `Prompt 07` **antes** de `Prompt 08`, `Prompt 09` y `Prompt 11`: cierra la contradicción narrativa activa en prólogo/finales/recuerdos, limpia `TRISTEZA` en Bestiario/Lore y confirma con prueba humana que las físicas de Prompt 04 no requieren reajuste antes de tocar 30 mapas.
  - `Prompt 08` **antes** de `Prompt 09`: las posiciones definitivas de suelo y zonas seguras determinan dónde colocar NPCs (`Q`) y fragmentos de Lore sin retrabajo.
  - `Prompt 12` **al final**: consolida mezcla de audio, rendimiento, accesibilidad, limpieza de obsoletos y regresión completa de la candidata a lanzamiento.
- **Paralelizable sin conflictos:**
  - La **especificación de arte e inventario de licencias** (primera mitad de `Prompt 10`) puede avanzar mientras se ejecutan los lotes de mapas de `Prompt 08`.
  - La **arquitectura de UI global** (`Prompt 11`) puede diseñarse en cuanto cierre `Prompt 07`, e integrarse visualmente tras consolidar la paleta/iconografía de `Prompt 10`.

---

## 2. Definición detallada de fases (Prompts 07–12)

---

### PROMPT 07 — Coherencia narrativa, cinemáticas al canon oficial, unificación terminológica y cierre manual de P04–P05
- **Objetivo y alcance:** erradicar todas las contradicciones narrativas y terminológicas vivas en el código sin tocar geometría de mapas ni arte; incorporar los ajustes menores derivados de la prueba manual humana de Prompt 04 y Prompt 05.
- **Archivos afectados (verificados):**
  - [js/16_cinematics.js](file:///c:/Users/jeiro/Documents/Carpincho%20Emo%20shift/Emo_shift_travel/js/16_cinematics.js) (`STORY_INTRO`, `STORY_ANIMS`, `showFinalCinematic`, `victoryMsg`, `triggerStoryQTE`)
  - [js/30_memory_cinematics.js](file:///c:/Users/jeiro/Documents/Carpincho%20Emo%20shift/Emo_shift_travel/js/30_memory_cinematics.js) (`MEMORIES_BY_LEVEL` — ~18 entradas en conflicto + typo `reclambaba`)
  - [js/36_enemy_sprites.js](file:///c:/Users/jeiro/Documents/Carpincho%20Emo%20shift/Emo_shift_travel/js/36_enemy_sprites.js), [js/37_bestiary.js](file:///c:/Users/jeiro/Documents/Carpincho%20Emo%20shift/Emo_shift_travel/js/37_bestiary.js), [js/38_lore_fragments.js](file:///c:/Users/jeiro/Documents/Carpincho%20Emo%20shift/Emo_shift_travel/js/38_lore_fragments.js) (19 referencias residuales `TRISTEZA` → `CALMA`)
  - Opcionalmente [js/01_config.js](file:///c:/Users/jeiro/Documents/Carpincho%20Emo%20shift/Emo_shift_travel/js/01_config.js) solo si el playtest humano solicita microajustes numéricos aprobados.
- **Prerrequisitos:** Prompt 06 revisado; confirmación del autor sobre `DEC-06` (Clarity) y sobre retirar/simplificar el QTE del prólogo (`DEC-05` pendiente de ratificación explícita para QTE).
- **Fuera de alcance:** rediseño de mapas, nuevos sprites, nuevos NPC, rediseño visual de overlays o borrado de assets.
- **Entregables:** código alineado al canon + `./build` regenerado + `docs/redesign/07_ACTUALIZACION_CANON_Y_CINEMATICAS.md` + `docs/redesign/07_CHECKLIST_PLAYTEST_MANUAL.md` (resultados reales).
- **Criterios de aceptación verificables:**
  - `0` menciones de *"Nara en coma"*, *"accidente"*, jerga (*"parce", "mi reina", "vaina", "carajo"*) ni `PTS` en texto visible al jugador.
  - `0` apariciones visibles de `TRISTEZA` en Bestiario, Lore, HUD y menús (`CALMA` unificada al 100%).
  - Prólogo (`storyIntro`), los 30 recuerdos (`MEMORIES_BY_LEVEL`) y los Finales A/B/C reproducidos sin errores de consola y coherentes con `02_BIBLIA_NARRATIVA_Y_CANON.md`.
  - Regresión `TST-01..14` y `MAP-01..08` en verde (`100% PASS`) en raíz y `./build`.
- **Riesgos de regresión:** desajuste de claves en `STORY_ANIMS` al reescribir `STORY_INTRO` (verificar mapeo 1:1 de los beats) y truncamiento de texto en canvas de cinemáticas si una línea es demasiado larga.

---

### PROMPT 08 — Rediseño de los 30 escenarios físicos, colocación de Fragmentos de Lore y anclaje de tiles `Q`
- **Objetivo y alcance:** elevar la calidad de diseño de niveles de los 24 mapas de campaña/ruta y 6 secretos aplicando la curva de aprendizaje (`03_CURVA_DIFICULTAD_Y_APRENDIZAJE.md`) y la identidad espacial de cada región (`02_DIRECCION_DE_MUNDO.md`), corrigiendo además la colocación de los 19 Fragmentos de Lore y los tiles `Q` faltantes (`L10`, `L13`).
- **Sistemas/archivos afectados:** [js/05_levels.js](file:///c:/Users/jeiro/Documents/Carpincho%20Emo%20shift/Emo_shift_travel/js/05_levels.js), [js/38_lore_fragments.js](file:///c:/Users/jeiro/Documents/Carpincho%20Emo%20shift/Emo_shift_travel/js/38_lore_fragments.js), [js/05c_asset_sprites.js](file:///c:/Users/jeiro/Documents/Carpincho%20Emo%20shift/Emo_shift_travel/js/05c_asset_sprites.js) (mezcla de enemigos si aplica). *Recomendación operativa:* ejecutar en 2–3 sublotes ordenados (Tramos I–II, Tramos III–IV, Tramo V + Secretos) validando cada lote antes de seguir.
- **Prerrequisitos:** Prompt 07 terminado y métricas de movimiento de Prompt 04 confirmadas en playtest manual.
- **Fuera de alcance:** cambiar conexiones del grafo (`LEVEL_NEXT`/`next` salvo ajuste expresamente aprobado para `S1`/`S3`), crear nuevos jefes o cambiar arte/UI.
- **Entregables:** 30 mapas revisados (preservando dimensiones compatibles o justificando cambios), 19 fragmentos de Lore apoyados en tiles alcanzables (`CFG.TILE = 28`), `docs/redesign/08_DISENO_NIVELES_POR_TRAMO.md` y `docs/redesign/08_REPORTE_VALIDACION_30_MAPAS.md`.
- **Criterios de aceptación verificables:**
  - Validador BFS `30/30 OK` (`errors=0`, `ability-gated-doors=0`).
  - Ningún nivel exige una emoción aún bloqueada por capítulo (incluyendo resolución explícita de `S1`/`S3` respecto a Miedo).
  - `19/19` fragmentos de Lore fuera de `#` (`insideSolid=0`, `OOB=0`) y físicamente alcanzables desde `P`.
  - Todos los niveles con diálogo en `32_brother_npc.js` (`L1, L4, L7, L10, L13, L15, L16`) poseen tile `'Q'` sobre suelo seguro.
- **Riesgos de regresión:** introducir saltos imposibles con límite de 1 dash aéreo, desalinear reliquias (`keepsakesFound` usa claves `Lxx:tx:ty` — requiere compatibilidad/migración si cambia la coordenada de una `R`!).

---

### PROMPT 09 — Desarrollo de NPC, diálogos reactivos y presencia narrativa in-level
- **Objetivo y alcance:** enriquecer la presencia narrativa dentro de los niveles mediante el `Recuerdo de Tomás` y microinteracciones ambientales coherentes con el canon, sin saturar el ritmo de plataformas.
- **Sistemas/archivos afectados:** [js/32_brother_npc.js](file:///c:/Users/jeiro/Documents/Carpincho%20Emo%20shift/Emo_shift_travel/js/32_brother_npc.js), [js/05_levels.js](file:///c:/Users/jeiro/Documents/Carpincho%20Emo%20shift/Emo_shift_travel/js/05_levels.js) (solo tiles `Q` o puntos interactivos nuevos), [js/14_render.js](file:///c:/Users/jeiro/Documents/Carpincho%20Emo%20shift/Emo_shift_travel/js/14_render.js) (indicadores discretos `E · HABLAR` y poses).
- **Prerrequisitos:** Prompt 07 (canon) y Prompt 08 (geometrías y zonas de descanso definidas).
- **Fuera de alcance:** diálogos extensos que bloqueen combate, alterar al Recuerdo de Tomás para que conozca el presente real del hospital.
- **Entregables:** diálogos ampliados (Tramos IV–V: `L11`, `L20`, `L24` + secretos opcionales), estados de reacción por progreso/reliquias, `docs/redesign/09_SISTEMA_NPC_Y_DIALOGOS.md` y pruebas de interacción con tecla `interact` reasignada.
- **Criterios de aceptación verificables:**
  - Todos los NPC activos respetan línea de visión, cooldown anti-repique, pausa segura de simulación durante diálogo y tecla `interact` configurable en `Controls`.
  - Diálogos 100% fieles a las reglas de `02_BIBLIA_NARRATIVA_Y_CANON.md` (qué sabe y qué no sabe el Recuerdo de Tomás).
  - Persistencia correcta de `brotherTalked` al guardar/recargar.
- **Riesgos de regresión:** bloqueo de input al cerrar diálogo con `ESC`/`Enter` o interferencia con el QTE/tienda/lore cercanos a `'Q'`.

---

### PROMPT 10 — Dirección de arte, inventario legal de recursos y producción visual por región
- **Objetivo y alcance:** llevar la dirección visual a un estándar indie cohesivo por Tramo (siluetas, materiales, atmósfera, paletas sobrias no neón, legibilidad figura/fondo), depurar duplicados de `assets/` y cerrar el registro de licencias de recursos de terceros.
- **Sistemas/archivos afectados:** [js/04_palettes.js](file:///c:/Users/jeiro/Documents/Carpincho%20Emo%20shift/Emo_shift_travel/js/04_palettes.js), [js/09_world_art.js](file:///c:/Users/jeiro/Documents/Carpincho%20Emo%20shift/Emo_shift_travel/js/09_world_art.js), [js/14_render.js](file:///c:/Users/jeiro/Documents/Carpincho%20Emo%20shift/Emo_shift_travel/js/14_render.js), [js/11_particles.js](file:///c:/Users/jeiro/Documents/Carpincho%20Emo%20shift/Emo_shift_travel/js/11_particles.js), [scripts/sync-build.mjs](file:///c:/Users/jeiro/Documents/Carpincho%20Emo%20shift/Emo_shift_travel/scripts/sync-build.mjs) (exclusión limpia de no-runtime en `./build`) y carpetas seleccionadas de `assets/` (sin borrado masivo no aprobado).
- **Prerrequisitos:** `02_DIRECCION_DE_MUNDO.md`; fase de integración después de Prompt 08; confirmación del autor sobre `DEC-06` y `DEC-07`.
- **Fuera de alcance:** cambiar mecánicas, hitboxes o sustituir arte por placeholders/rectángulos genéricos.
- **Entregables:** `docs/redesign/10_INVENTARIO_ARTE_Y_LICENCIAS.md`, mejoras visuales diferenciadas para los 5 Tramos, optimización de empaquetado en `./build` y capturas comparativas antes/después en `960 × 540`.
- **Criterios de aceptación verificables:**
  - Contraste claro entre fondo, suelo sólido `#`, peligros `X` y elementos interactivos (`B, H, Y, J, V, W, ^`) en los 5 Tramos.
  - `0` imágenes rotas o HTTP 404 en raíz y `./build`.
  - `60 FPS` estables en Canvas `960 × 540` sin picos de memoria por frame.
- **Riesgos de regresión:** caída de FPS por capas de parallax/partículas sin cachear o pérdida de legibilidad de plataformas ocultas `H` y avisos de jefes.

---

### PROMPT 11 — Rediseño integral de la interfaz global (Menús, HUD, Tienda, Inventario, Mejoras, Bestiario, Opciones y Controles)
- **Objetivo y alcance:** unificar las 17 pantallas restantes y el HUD bajo el lenguaje visual, tipográfico y de accesibilidad establecido en el mapa de campaña de Prompt 05, limpiando la deuda acumulada de `css/styles.css`.
- **Sistemas/archivos afectados:** [index.html](file:///c:/Users/jeiro/Documents/Carpincho%20Emo%20shift/Emo_shift_travel/index.html), [css/styles.css](file:///c:/Users/jeiro/Documents/Carpincho%20Emo%20shift/Emo_shift_travel/css/styles.css), [js/21_options.js](file:///c:/Users/jeiro/Documents/Carpincho%20Emo%20shift/Emo_shift_travel/js/21_options.js), [js/22_controls_remap.js](file:///c:/Users/jeiro/Documents/Carpincho%20Emo%20shift/Emo_shift_travel/js/22_controls_remap.js), [js/23_customize.js](file:///c:/Users/jeiro/Documents/Carpincho%20Emo%20shift/Emo_shift_travel/js/23_customize.js), [js/24_achievements.js](file:///c:/Users/jeiro/Documents/Carpincho%20Emo%20shift/Emo_shift_travel/js/24_achievements.js), [js/25_upgrades.js](file:///c:/Users/jeiro/Documents/Carpincho%20Emo%20shift/Emo_shift_travel/js/25_upgrades.js), [js/29_shop.js](file:///c:/Users/jeiro/Documents/Carpincho%20Emo%20shift/Emo_shift_travel/js/29_shop.js), [js/33_inventory.js](file:///c:/Users/jeiro/Documents/Carpincho%20Emo%20shift/Emo_shift_travel/js/33_inventory.js), [js/37_bestiary.js](file:///c:/Users/jeiro/Documents/Carpincho%20Emo%20shift/Emo_shift_travel/js/37_bestiary.js), [js/27_ui_wireup.js](file:///c:/Users/jeiro/Documents/Carpincho%20Emo%20shift/Emo_shift_travel/js/27_ui_wireup.js).
- **Prerrequisitos:** Prompt 07 (terminología unificada `CALMA` / `★`), decisión sobre marca `Clarity` (`DEC-06`) y lineamientos visuales de Prompt 10.
- **Fuera de alcance:** reescribir el mapa de campaña ya aprobado en Prompt 05 o ampliar multijugador online.
- **Entregables:** sistema de overlays y HUD unificados, `css/styles.css` saneado sin capas contradictorias, `docs/redesign/11_REDISENO_UI_GLOBAL.md` y pruebas en `1280×720`, `960×540` y `640×480` / `360×640`.
- **Criterios de aceptación verificables:**
  - Navegación completa por teclado (`Flechas/Tab/Enter/ESC`) en los 18 overlays sin trampas de foco.
  - Botones táctiles `≥ 44 × 44 px` y cero desbordamiento horizontal en móvil.
  - Cero rotura de IDs esperados por `27_ui_wireup.js`, tienda, inventario, mejoras y guardado.
- **Riesgos de regresión:** romper listeners de `27_ui_wireup.js` o perder controles táctiles virtuales en pantalla pequeña.

---

### PROMPT 12 — Audio, mezcla, accesibilidad, rendimiento, regresión integral y versión candidata (RC)
- **Objetivo y alcance:** cerrar calidad de publicación: balance audible de música/SFX, accesibilidad verificada, optimización de rendimiento, limpieza aprobada de archivos obsoletos, actualización final de `MANUAL_COMPLETO_DEL_JUEGO.md` / `README.md` y verificación end-to-end de la versión candidata en `./build`.
- **Sistemas/archivos afectados:** [js/02_audio.js](file:///c:/Users/jeiro/Documents/Carpincho%20Emo%20shift/Emo_shift_travel/js/02_audio.js), [js/21_options.js](file:///c:/Users/jeiro/Documents/Carpincho%20Emo%20shift/Emo_shift_travel/js/21_options.js), [scripts/sync-build.mjs](file:///c:/Users/jeiro/Documents/Carpincho%20Emo%20shift/Emo_shift_travel/scripts/sync-build.mjs), [MANUAL_COMPLETO_DEL_JUEGO.md](file:///c:/Users/jeiro/Documents/Carpincho%20Emo%20shift/Emo_shift_travel/MANUAL_COMPLETO_DEL_JUEGO.md), [README.md](file:///c:/Users/jeiro/Documents/Carpincho%20Emo%20shift/Emo_shift_travel/README.md) y saneamiento autorizado de archivos obsoletos.
- **Prerrequisitos:** Prompts 07–11 cerrados y aprobados.
- **Fuera de alcance:** añadir mecánicas o contenido nuevo no planeado.
- **Entregables:** `docs/redesign/12_REPORTE_RC_Y_REGRESION.md`, paquete `./build` final verificado y checklist de publicación GitHub Pages.
- **Criterios de aceptación verificables:**
  - `100% PASS` en suite completa automatizada (sintaxis, BFS 30/30, gameplay `TST-01..14`, mapa `MAP-01..08`, lore `19/19`, NPC, guardado/migración) en raíz y `./build`.
  - Playtest manual completo firmado (campaña 1P de principio a fin + 1 sesión co-op local + 1 sesión móvil).
  - Licencias de terceros documentadas y `0` archivos rotos o huérfanos en `./build`.
- **Riesgos de regresión:** borrar un archivo referenciado dinámicamente durante la limpieza final (mitigar con prueba de carga completa de los 30 niveles y todos los overlays verificando `http404s = []`).
