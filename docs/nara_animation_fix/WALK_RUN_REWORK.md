# Corrección Quirúrgica de Caminar (`walk`) y Correr (`run`)

## Cambios realizados en `tools/repair_nara_sheet.mjs`
1. **Absorción con pies clavados al suelo (`makeGroundedAbsorbFrame`):** `walk_1` y `walk_4` bajan el torso y la cabeza `1 px` manteniendo las botas fijas en `FOOT_Y = 58`, eliminando el hundimiento bajo la línea de suelo.
2. **Frames de paso cohesivos (`makeRunPassingFrame`):** `run_2` y `run_5` inclinan suavemente torso (`+1 px`) y cabeza (`+2 px, +1 px`) hacia adelante manteniendo los pies en `58`, eliminando el efecto de «poste comprimido» entre `run_1` y `run_2`.
3. **Brazos contralaterales limpios (`buildContralateralOppositeFrame`):**
   - Borrado completo de la mano delantera lejana en todo el rango vertical (`y: 29..45`), corrigiendo la doble mano que aparecía en `run_4`.
   - Reemplazo del contorno grueso `5×5` por una manga pixel-art fina de 2 tonos con borde de `1 px` solo en el contorno externo, eliminando el amontonamiento visual sobre el pecho.
4. **Altura controlada en carrera:** `baseRunAir` (`run_1`, `run_4`) ajustado a `FOOT_Y - 1 = 57` en lugar de `56`, reduciendo el rebote vertical total de `3 px` a `1 px`.
5. **Ritmos diferenciados:** `walk` a `8.5 fps` (calmo y apoyado) vs `run` a `12 fps` (atlético y fluido).
