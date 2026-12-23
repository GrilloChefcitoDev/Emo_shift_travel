# Corrección Quirúrgica de `dash`

## Cambios realizados
- **Fases limpias y ancladas:**
  - `dash_0` (arranque): apoyado en `FOOT_Y = 58`, `back = (24, 41)`, `rot = 0.07`.
  - `dash_1` (impulso máximo): elevación controlada `FOOT_Y - 1 = 57`, `back = (24, 40)`, bufanda tendida atrás sin solapar con la mochila.
  - `dash_2` (recuperación): apoyado en `FOOT_Y = 58`, `back = (23, 39)`, transición directa y limpia hacia `run` o `idle`.
- **Cadencia en gameplay y vista previa:** `dash` configurado a `14 fps` (`dash_0 → dash_1 → dash_1 → dash_2`). En gameplay sigue gobernado por el mapeo normalizado de `AnimationSystem.getPlayerAnimTime()` (0–22 % arranque, 22–78 % impulso, 78–100 % recuperación); en «VISTA PREVIA» reproduce el ciclo completo con una breve pausa de 18 ticks antes de reiniciar en lugar de quedarse congelado en `dash_2`.
