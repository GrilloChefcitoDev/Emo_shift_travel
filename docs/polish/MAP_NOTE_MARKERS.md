# MARCADORES DE NOTAS Y PAPELES PIXEL ART (MAPA Y MUNDO)

**Módulos:** `js/42_pixel_art_pack.js`, `js/20_screens.js`, `js/15_level_manager.js`, `js/38_lore_fragments.js`, `css/styles.css`.

## 1. Familia de 4 sprites pixel-art (`16 × 16` → `32 × 32`, sin triángulos ni rombos)
| Variante | Apariencia pixel art | Uso en Mapa de Campaña | Uso en Fragmentos de Lore (mundo) |
|---|---|---|---|
| **`common`** | Hoja crema rayada con esquina doblada y alfiler de latón | Estaciones principales disponibles y siguiente destino | Categorías `note`, `memory` |
| **`folded`** | Papel plegado en dos con pliegue sombreado y sello | Rutas alternas y nodos completados | Categorías `diary`, `log`, `ticket` |
| **`torn`** | Fragmento rasgado de página con tinta destacada | Estaciones aún bloqueadas y chips de reliquia pendiente | Categorías `graffiti`, `mirror`, `nature`, `mechanism`, `object` |
| **`sealed`** | Sobre/documento sellado con lacre del color de la región | Jefes (`L3, L6, L9, L12`), secretos (`S1–S6`) y reliquias halladas | Categorías `secret`, `audio`, `photo`, `water` |

## 2. Reemplazo completo de triángulos y diamantes
- **Mapa de Campaña (`js/20_screens.js`):** reemplazados los `<polygon>` triangulares de SVG por remaches analógicos de latón (`<rect>`) y eliminados todos los glifos `◆`, `◇`, `◈` de nodos, leyenda y panel inspector (`svgPolygons = 0`, `noDiamonds = true`).
- **Selector de bifurcaciones (`js/15_level_manager.js`):** tarjetas con sprites pixel-art de nota + respuesta visual de elevación y brillo en hover/foco.
- **Mundo jugable (`js/38_lore_fragments.js`):** los 19 diamantes geométricos fueron reemplazados por notas flotantes pixel art con sombra en el suelo y etiqueta `E · LEER NOTA`.
- **Evidencia visual:** `docs/polish/screenshots/01_mapa_notas_pixelart.png` y `02_L1_refugio_nara_notas.png`.
