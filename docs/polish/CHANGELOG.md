# CHANGELOG — PULIDO NARRATIVO, ARTÍSTICO Y DE MUNDO

## [Pulido Integral v11] — 2026-12-20

### Mapa y Mundo: Notas Pixel Art (`js/42_pixel_art_pack.js`, `js/20_screens.js`, `js/15_level_manager.js`, `js/38_lore_fragments.js`)
- Reemplazados todos los diamantes geométricos del mundo (19 Fragmentos de Lore) y todos los triángulos SVG / glifos `◆◇◈` del Mapa de Campaña y Bifurcaciones por una familia coherente de **4 sprites pixel art de notas/papeles** (`common`, `folded`, `torn`, `sealed`) y remaches analógicos de latón.

### Rediseño de Nara, Capas Modulares, 4 Bosses y 7 NPC (`js/43_nara_rework.js`, `js/44_boss_and_npc_rework.js`)
- Rehecha **Nara** en rejilla pixel art unificada (`32 × 36`) con **16 animaciones reales** (`idle` vivo con parpadeo, `walk`, `run`, `brake`, `turn`, `jump`, `djump`, `fall`, `land`, `dash`, `crouch`, `hurt`, `recover`, `interact`, `talk`, `victory`) y **6 capas modulares** (8 siluetas reales de atuendos, 7 bufandas con cola fluida, 6 accesorios anclados por frame a `headAnchor`).
- Rehechos visualmente los **4 Bosses** (`menor`, `guardian`, `espejo`, `final`) en estética analógico-liminal unificada con 6 estados animados cada uno, conservando sus hitboxes y patrones.
- Creados **7 sprites pixel art únicos** para los habitantes y almas (`Proyección de Tomás`, `Don Aurelio`, `Lira`, `El Maquinista`, `Mateo`, `Doña Carmen`, `Beto`).

### Canon de la Proyección de Tomás, Cinemáticas y Temas Sensibles (`js/16_cinematics.js`, `js/32_brother_npc.js`, `js/41_narrative_choices.js`)
- Reescritos prólogo, diálogos y finales para consolidar a la **Proyección de Tomás** como construcción afectiva de la memoria de Nara (sin omnisciencia, con lagunas humanas y contraste claro frente a `TOMÁS · HOSPITAL`).
- Añadida **Advertencia de Contenido** y ajustes persistentes (`Suavizar escenas intensas`, `Omitir escenas ya vistas`, `seenCinematics`) en `SAVE_VERSION = 11`.
- Renovadas las cinemáticas con marco letterbox analógico, contador de cinta y sprites unificados de Nara y Proyección de Tomás a escala armónica.

### Mundo Vivo, Zonas Sociales y Tiendas Unificadas (`js/45_social_world.js`, `js/29_shop.js`, `js/33_inventory.js`)
- Añadidos **5 Refugios sociales** (`L1`, `L4`, `L7`, `L10`, `L20`) con **Doña Carmen**, **Mateo** y **Beto**, bancas curativas (`E · DESCANSAR`) y criaturas ambientales pacíficas (polillas de farol y aves de papel).
- Unificados los iconos pixel art `16 × 16 → 32 × 32` en Tiendas e Inventario (sin símbolos `◆`/`◇`).
