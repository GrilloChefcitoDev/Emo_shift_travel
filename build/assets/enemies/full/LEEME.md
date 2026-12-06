# ASSETS — ENEMIGOS (v6)

> > Estado vigente: v13.0. Este documento conserva su valor histórico; los cambios actuales están en [ACTUALIZACION_v13.0.md](../../../docs/ACTUALIZACION_v13.0.md).

Frames reales recortados de los packs del autor y organizados por acción/tipo.
Cada carpeta contiene `frame_N.png` ya normalizados (mismo lienzo por animación).

| Carpeta | Fuente | Frames | Tamaño |
|---|---|---|---|
| murcielago | Bat_Fly.png | 4 | 19x21 |
| rata | Rat_Run.png | 6 | 19x15 |
| cangrejo | Crab_Run.png | 6 | 24x15 |
| golem | Golem_Armor_Run.png | 4 | 26x27 |
| craneo | Bones_SingleSkull_Fly.png | 4 | 19x13 |
| lobo | Canine_White_Run.png | 6 | 47x25 |
| lobo_oscuro | Canine_Black_Run.png | 6 | 47x25 |

En el juego se embeben como data-URLs en `js/05b_assets_data.js` para que
el HTML funcione sin servidor. Estas carpetas son la versión editable.

Fuentes: Enemy_Galore (Bat/Rat/Crab/Golem/Skull) y Winter Canines.
Ambos packs incluyen su archivo de licencia (uso libre en juegos).

Actualización v12.2: las paletas procedurales de Voltio y Pétalo ya cuentan con los colores de contorno usados por sus mapas. El Vigía y el modelo de Nara quedan fuera de este cambio. Dirección visual y fuentes: `docs/ACTUALIZACION_v12.2.md`.


