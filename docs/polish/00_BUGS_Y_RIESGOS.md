# 00 — BUGS, INCONSISTENCIAS Y RIESGOS DETECTADOS

| ID | Severidad | Descripción | Plan de mitigación |
|---|---|---|---|
| `POL-01` | Alto | Los marcadores de Lore en el mundo son diamantes geométricos grandes y el mapa usa triángulos SVG / glifos `◆◇◈` en lugar de notas/papeles pixel art | Sustituir por familia de 4 sprites pixel-art de notas (`js/42_pixel_art_pack.js`) manteniendo 100 % de eventos e IDs |
| `POL-02` | Alto | Nara tiene `idle` estático de 1 frame y recicla poses para `dash`, `crouch`, `hurt`, `land`, `talk`; sus cosméticos no cambian silueta ni siguen anclajes por frame | Nuevo motor multicapa de Nara (`js/43_nara_rework.js`) respetando `hitbox 18×26` y migración de desbloqueos |
| `POL-03` | Alto | Los 4 Bosses mezclan dos estilos artísticos distintos y `guardian`/`final` carecen de frames reales de `hurt`/`defeat` | Nuevo renderizador unificado de los 4 jefes (`js/44_boss_and_npc_rework.js`) conservando `Boss.w/h`, HP y patrones intactos |
| `POL-04` | Alto | Todos los NPC comparten el mismo sprite base del hermano | Sprites pixel-art independientes y diferenciados para los 7 habitantes/almas |
| `POL-05` | Medio | Falta advertencia de contenido sensible y opción de suavizar/omitir escenas intensas al abordar temas de abuso, negligencia, extorsión y ausencia parental | Pantalla breve de Advertencia de Contenido + ajuste persistente `reduceIntenseScenes` + `seenCinematics` |
| `POL-06` | Medio | Inventario usa glifos Unicode (`⚗`, `◊`, `♡`) incompatibles con el pixel art de la Tienda | Motor único de iconos pixel-art compartido entre Tienda, Inventario, Mapa y Personalizar |
| `POL-07` | Riesgo | Romper guardados `v10` o hitboxes al mejorar Nara, bosses y zonas sociales | Subir guardado a `SAVE_VERSION = 11` con migración lossless `v1..v11`; preservar todas las hitboxes y ejecutar regresión completa de 30+ checks |
