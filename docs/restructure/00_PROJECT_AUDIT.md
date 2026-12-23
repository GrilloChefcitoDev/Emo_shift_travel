# Auditoría Integral y Fuente de Verdad — EMO-SHIFT TRAVEL

- **Fuente única de verdad:** Raíz del repositorio (`index.html`, `js/`, `css/`, `assets/`, `scripts/`).
- **Salida generada:** `./build` (regenerada exclusivamente con `node scripts/sync-build.mjs`) y paquete itch.io `dist/emo-shift-travel-itchio.zip` (generado con `npm run package:itch`).
- **Motor y parámetros reales verificados:** HTML5 + CSS + JavaScript modular (55 archivos JS verificados por `node --check`) + Canvas 2D, resolución lógica `960 × 540 px`, tiles `28 × 28 px`, simulación de paso fijo `60 Hz` (`js/19_game_loop.js`).
- **Canon narrativo confirmado:** Tomás real está vivo y hospitalizado; Nara espera noticias; El Andén Cero es el mundo interior de Nara; la figura que la acompaña es el Recuerdo de Tomás (proyección de memoria afectiva sin omnisciencia).
- **Respaldo y rollback:** Respaldo completo previo en `C:\Users\jeiro\.gemini\antigravity\brain\3ecd71fa-1ac4-4d61-85f5-10c2ff89d2b2\scratch\backup_pre_restructure_v9` (61 archivos, incluye copia previa `emo-shift-travel-itchio_pre_v9.zip`). Para revertir, copiar `index.html`, `js/`, `css/` desde el respaldo a la raíz y ejecutar `node scripts/sync-build.mjs`.
- **Hallazgos críticos detectados y resueltos en esta auditoría:**
  1. **Softlock en `L13` (`ESTACIÓN ESPEJO`):** El dintel `#` en `(103, 11)` cerraba el paso hacia la compuerta `G` `(104, 12..13)` dejando la salida `D` inalcanzable incluso tras activar el botón `O`. Corregido en `js/05_levels.js` (`LEVEL_ISSUES: 0`).
  2. **Reliquias opcionales (`R`) sin colocar:** 14 niveles tenían `keepsakeName`/`keepsakeText` escritos pero `0` tiles `R` en su mapa. Ahora `rebuildLevelRoute` coloca `R` en repisas elevadas alcanzables (17 niveles con `R` activo y coleccionable).
  3. **Biomas de secretos repetidos:** `S2`, `S3` y `S4` compartían `world: 1`; reasignados a `world: 5`, `world: 3` y `world: 2` respectivamente para variedad visual real.
  4. **Limpieza pixel art:** `tools/art_qa/validate_assets.mjs` detectó 2 píxeles de residuo magenta en `assets/bosses_v2/menor_sheet.png`, limpiados con `tools/art_qa/clean_magenta_fringe.mjs` (`57/57` assets pixel-art en `PASS`, `0 FAIL`).
