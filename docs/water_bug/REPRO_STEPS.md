# PASOS DE REPRODUCCIÓN — BUG DEL AGUA Y CALMA (2ª HABILIDAD)

## Entorno
- Nivel principal de prueba: **`L4` — Estación Marea** (primer espejo de agua `'W'` en tile `(47, 11)`).
- Script automatizado reproducible: `scratch/profile_water_before.js` (antes) y `scratch/test_water_and_rework_qa.js` (después).

## Matriz de 12 casos reproducibles
1. Entrar al agua (`'W'`) sin activar Calma (emoción Ira `1`).
2. Permanecer en superficie de agua con Calma (`2`) sin moverse.
3. Caminar/desplazarse sobre la superficie del agua con Calma (`2` + `A`/`D`).
4. Entrar al agua llevando Calma (`2`) ya activada.
5. Activar Calma (`2`) estando ya sumergido dentro del agua.
6. Mantener Calma (`2`) mientras se flota de forma continua (120+ ticks).
7. Desactivar Calma (cambiar a Ira `1` / Miedo `3` / Alegría `4`) estando sobre el agua.
8. Saltar y salir del agua con Calma (`2`) hacia suelo sólido `#`.
9. Entrar y salir repetidamente del agua (`9` ciclos seguidos, 180 ticks) verificando que no crecen partículas ni decaen los FPS.
10. Caer al agua desde una plataforma alta con Calma (`2`).
11. Recibir daño o cambiar de estado mientras se interactúa con agua.
12. Probar en **Co-op local** (`P1` en agua con Calma + `P2` en movimiento) verificando ausencia de doble actualización.
