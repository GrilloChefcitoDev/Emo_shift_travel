# ESPECIFICACIÓN DE ANIMACIONES Y SPRITESHEETS — NARA v2

**Archivo maestro:** `assets/char/nara_v2/nara_master_sheet.png` (`576 × 192` px · rejilla uniforme `9 × 3` celdas de `64 × 64` px)  
**Metadatos de producción:** `assets/char/nara_v2/nara_atlas.json` y `js/43a_nara_atlas.js`  
**Script reproducible:** `tools/build_nara_v2.mjs`  
**Origen raíz único:** `root = (32, 58)` en todas las celdas (`footY = 58` fija; cero recortes, cero píxeles huérfanos, cero mezcla de escalas).

## 1. Catálogo completo de 19 animaciones y 27 frames únicos
| Estado | Frames del atlas | FPS | Loop | Notas de ritmo y pivote |
|---|---|---:|---|---|
| `idle` | `idle_0, idle_0, idle_1, idle_1, idle_2, idle_3, idle_0, idle_0` | `4.5` | Sí | Respiración viva + parpadeo natural en `idle_2`, pies fijos en `y=58` |
| `walk` | `run_0, run_1, run_2, run_3` | `6.5` | Sí | Paso moderado sincronizado con `runCycle` |
| `run` | `run_0, run_1, run_2, run_3` | `10.5` | Sí | Zancada completa con bufanda y melena en estela trasera |
| `brake` | `brake` | `8.0` | No | Inclinación trasera sobre talones, cabeza inclinada `-0.09 rad` |
| `turn` | `turn` | `10.0` | No | Pivote limpio sin salto de silueta |
| `jump` | `jump_start, ascend, ascend` | `12.0` | No | Anticipación agachada + impulso ascendente |
| `ascend` | `ascend` | `8.0` | Sí | Postura aérea ascendente con rodilla delantera elevada |
| `djump` | `ascend, fall` | `10.0` | No | Doble salto de Alegría con transición clara al descenso |
| `fall` | `fall` | `6.0` | Sí | Postura diferenciada de caída con bufanda y cabello flotando arriba |
| `land` | `land` | `10.0` | No | Compresión de impacto absorbiendo peso sobre `y=58` |
| `dash` | `dash_0, dash_1` | `14.0` | Sí | Lanzada horizontal de Ira con mirada decidida y cabeza `+0.14 rad` |
| `wall` | `wall` | `6.0` | Sí | Apoyo de mano y bota contra pared |
| `crouch` | `crouch_0, crouch_1` | `6.0` | Sí | Postura baja compacta (`head.y` baja `12 px`), pasa por túneles de `28 px` |
| `hurt` | `hurt` | `8.0` | No | Retroceso de daño (`-0.11 rad`) sin deformar silueta |
| `recover` | `recover, idle_0` | `7.0` | No | Recuperación controlada a postura erguida |
| `interact` | `interact, idle_1` | `4.0` | Sí | Alcance frontal amable + objeto `note` en `handFront` |
| `talk` | `talk_0, talk_1, idle_1, talk_1` | `6.0` | Sí | Apertura vocal animada en diálogo + `cassette` en `handFront` |
| `lookup` | `lookup` | `4.0` | Sí | Mirada hacia arriba con inclinación de cabeza `-0.10 rad` |
| `victory` | `victory_0, victory_1` | `5.0` | Sí | Celebración alegre anclada al suelo |

## 2. Cómo añadir o reemplazar frames
1. Actualizar las hojas fuente en `tools/build_nara_v2.mjs` y ejecutar `node tools/build_nara_v2.mjs`.
2. Abrir `tools/nara_preview.html` en navegador local para comprobar ciclos, línea de suelo y anclajes.
3. Ejecutar `npm run package:itch` para regenerar `./build` y el paquete de itch.io.
