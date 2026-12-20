# PIPELINE REPRODUCIBLE DE SPRITESHEETS, ANCLAJES Y RETRATOS

## 1. Herramientas de producción (exclusivas de desarrollo en `tools/`, excluidas de `./build` e itch.io)
1. **`tools/build_nara_v2.mjs`:**
   - Extrae, normaliza a escala uniforme y empaqueta el spritesheet maestro `64 × 64` de Nara (`assets/char/nara_v2/nara_master_sheet.png`, `27` frames, `root = (32, 58)`).
   - Detecta y exporta los `10` anclajes anatómicos por frame a `assets/char/nara_v2/nara_atlas.json` y `js/43a_nara_atlas.js`.
   - Extrae los `6` accesorios equipables, `5` objetos de mano y `11` iconos `32 × 32`.
2. **`tools/build_unified_art.mjs`:**
   - Unifica los `7` NPCs a spritesheets `128 × 64` (2 frames idle `64 × 64`, `root = (32, 58)`) en `assets/char/npcs_v2/` aplicando contorno `#141824` y biselado Terraria × Voxel 2D.
   - Genera las `8` expresiones faciales `96 × 96` de Nara (`assets/portraits/nara_*.png`) y los `11` retratos enmarcados de NPCs y Bosses (`assets/portraits/{npc,boss}_*.png`).
   - Genera la hoja de verificación `docs/art_unification/screenshots/qa_unified_cast_and_portraits.png`.
3. **`tools/nara_preview.html`:**
   - Inspector visual interactivo para probar animaciones, giro Este/Oeste, combinaciones de ropa/accesorios/objetos y depurar anclajes/hitbox.

## 2. Flujo de exportación a producción
```powershell
node tools/build_nara_v2.mjs      # Si cambia Nara o sus accesorios/objetos
node tools/build_unified_art.mjs  # Si cambian NPCs o retratos
npm run package:itch              # Verifica sintaxis JS, regenera ./build y empaqueta dist/emo-shift-travel-itchio.zip
```
