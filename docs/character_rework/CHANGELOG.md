# CHANGELOG — RECONSTRUCCIÓN VISUAL DE NARA Y SISTEMA DE OBJETOS

## [Nara v2.0] — 2026-12-20
### Añadido
- Hoja de concepto y diseño definitivo de Nara en equilibrio Terraria × Voxel 2D (`docs/character_rework/nara_concept_sheet.jpg`).
- Spritesheet maestro `64 × 64` (`assets/char/nara_v2/nara_master_sheet.png`) con `27` frames únicos y `19` estados animados (`idle`, `walk`, `run`, `brake`, `turn`, `jump`, `ascend`, `djump`, `fall`, `land`, `dash`, `wall`, `crouch`, `hurt`, `recover`, `interact`, `talk`, `lookup`, `victory`).
- Sistema de origen raíz único `(32, 58)` y `10` anclajes anatómicos por frame exportados a `nara_atlas.json` y `js/43a_nara_atlas.js`.
- `6` accesorios equipables pixel-art reales (`cap`, `beanie`, `flower`, `crown`, `halo`, `backpack`), `5` objetos de mano (`cassette`, `potion`, `shield`, `lantern`, `note`) y `11` iconos `32 × 32` compartidos entre Tienda, Inventario y Guardarropa.
- Categoría de guardarropa `ESPALDA` (`Mochila de viaje`) y controles de prueba en vivo (`AGACHAR`, `HABLAR`, `GIRAR ⇄`, selector de objeto en mano) en Personalización (`js/23_customize.js`).
- Herramienta interna de inspección y depuración de anclajes (`tools/nara_preview.html`) y pipeline reproducible (`tools/build_nara_v2.mjs`), excluidos automáticamente de `./build` y de itch.io.

### Corregido
- Eliminado el desfase de accesorios al agacharse, saltar, hacer dash o girar: todas las capas comparten ahora una única transformación raíz y rotación por frame.
- Eliminados los overlays procedurales toscos (`drawNaraHairOverlay` de triángulos, `drawTomasMemory` de 3 cajas, cuadrados sueltos de `p.scarf` y `ctx.filter` borroso en `hitFlash`).
- Diferenciados estructuralmente los 8 atuendos (`hoodie` con capucha real, `station` con charreteras y doble botón, `longcoat` con faldón, `berry` con lazo y vuelo, `vest` con mangas crema, `shortjacket` con ribete bomber, `starnight` con estrellas y ribete astral).
