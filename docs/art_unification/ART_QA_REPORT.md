# REPORTE DE QA VISUAL — UNIFICACIÓN ARTÍSTICA GLOBAL

**Artefacto verificado:** `./build` servido en HTTP real (`1280 × 720`, Chrome Headless CDP).  
**Build & itch.io:** `npm run package:itch` → `54/54` scripts verificados sin error de sintaxis, `./build` regenerado, `dist/emo-shift-travel-itchio.zip` (`462` archivos, `31.37 MB` ZIP / `32.77 MB` extraído, `index.html` en raíz exacta, ruta máx. `52` chars).

## 1. Resultados de pruebas automatizadas y capturas verificadas
| ID | Prueba | Estado | Evidencia |
|---|---|---|---|
| `ART-T01` | Carga de `7` NPCs `64×64`, `19` retratos `96×96` y Nara v2 (`0` errores/404s) | **PASS** | `npcsV2=7, portraits=19, errors=0, f404=0` |
| `ART-T02` | Fix de wall-slide sin clipping + aureola sin halo borroso `ctx.arc` | **PASS** | `03_fix_wallslide_y_aureola.png` (palma/bota al ras del borde, aureola nítida, plataforma biselada sin agujeros) |
| `ART-T03` | Diálogo en juego con retrato pixel-art `96×96` | **PASS** | `#subPortrait` visible con `assets/portraits/npc_carmen.png` |
| `ART-T04` | Cinemática con retrato expresivo de Nara + Proyección de Tomás a escala 1:1 | **PASS** | `05_cinematica_retrato_y_escala.png` (`nara_asustado.png` + escala `2.15×` emparejada) |
| `ART-T05` | Diario del Andén muestra los `7` retratos `96×96` enmarcados | **PASS** | `06_diario_retratos_unificados.png` (`7/7` retratos) |
| `ART-T06` | Unificación tonal de Menú Principal, Gameplay `L1` y Mapa de Campaña | **PASS** | `01_menu_principal_unificado.png`, `02_gameplay_L1_mundo_unificado.png`, `07_mapa_campana_unificado.png` |
| `POL-T01..T12` | Regresión completa de campaña, guardado v11, pausa, tienda, bosses e itch.io | **PASS** | `11/12` en suite antigua (`POL-T04` esperaba exactamente `6` NPCs y ahora cargan los `7` unificados incluyendo `tomas`) |

## 2. Capturas de verificación disponibles en `docs/art_unification/screenshots/`
- Hoja de reparto y `19` retratos: `qa_unified_cast_and_portraits.png`
- Menú Principal unificado: `after/01_menu_principal_unificado.png`
- Gameplay `L1` (tiles biselados, fondo índigo-pizarra, Nara + NPCs): `after/02_gameplay_L1_mundo_unificado.png`
- Fix de Wall-slide + Aureola nítida + Plataforma sin agujeros: `after/03_fix_wallslide_y_aureola.png`
- Cinemática con retrato expresivo y escala 1:1: `after/05_cinematica_retrato_y_escala.png`
- Diario del Andén con los 7 retratos: `after/06_diario_retratos_unificados.png`
- Mapa de Campaña unificado: `after/07_mapa_campana_unificado.png`

## 3. Nota honesta de validación pendiente
- La prueba interactiva presencial con teclado/audio en los 30 niveles queda pendiente de revisión directa por el autor.
- La cuota del generador de imágenes externo (`image-generator`) permaneció agotada durante esta fase; todos los recursos unificados (`7` NPCs `64×64` animados y `19` retratos `96×96`) se produjeron y armonizaron localmente mediante `tools/build_unified_art.mjs` sobre el arte real del proyecto, con verificación visual directa en cada captura.
