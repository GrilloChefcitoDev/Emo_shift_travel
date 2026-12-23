# Mapa de Frames, Pivotes y Anclajes — Nara v3.3

- **Spritesheet:** `assets/char/nara_v2/nara_master_sheet.png` (`576 × 256 px`, `9 × 4` celdas de `64 × 64 px`)
- **Origen raíz único (pivote de suelo):** `root = (32, 58)` (`FOOT_Y = 58`)
- **Hitbox física intacta:** `18 × 26` de pie / `18 × 16` agachada (sin modificar física ni colisiones).

## Verificación de estabilidad de anclajes y línea de suelo (v3.3)
| Frame | `feet.y` | `torso (x,y)` | `back (x,y)` | `head (x,y)` | Ancho `bbox.w` |
|---|---|---|---|---|---|
| `idle_0` | `58` | `31, 37` | `25, 38` | `32, 16` | `20` |
| `walk_0` | `58` | `31, 36` | `25, 37` | `35, 16` | `30` |
| `walk_1` | `58` | `31, 37` | `25, 38` | `35, 17` | `30` |
| `walk_2` | `58` | `30, 37` | `24, 38` | `35, 17` | `24` |
| `walk_3` | `58` | `31, 37` | `25, 38` | `35, 16` | `29` |
| `walk_4` | `58` | `31, 38` | `25, 39` | `35, 17` | `29` |
| `walk_5` | `58` | `32, 38` | `26, 39` | `36, 18` | `25` |
| `run_0`  | `58` | `31, 35` | `25, 36` | `35, 17` | `29` |
| `run_1`  | `57` | `31, 36` | `25, 37` | `35, 17` | `31` |
| `run_2`  | `58` | `31, 37` | `25, 38` | `36, 18` | `25` |
| `run_3`  | `58` | `31, 36` | `25, 37` | `35, 17` | `28` |
| `run_4`  | `57` | `31, 37` | `25, 38` | `35, 17` | `31` |
| `run_5`  | `58` | `32, 38` | `26, 39` | `36, 18` | `25` |
| `dash_0` | `58` | `31, 40` | `24, 41` | `36, 21` | `34` |
| `dash_1` | `57` | `31, 39` | `24, 40` | `37, 19` | `36` |
| `dash_2` | `58` | `30, 38` | `23, 39` | `36, 19` | `36` |

- Variación horizontal del anclaje `back` en toda la locomoción (`walk` + `run`): **máximo ±1 px** (`24..26`), eliminando por completo el salto previo de `+8 px` (`20 → 28`).
- Todos los frames de apoyo están estrictamente sobre `feet.y = 58` (cero hundimiento bajo la línea de suelo).
