# Corrección del Renderer «VISTA PREVIA» (`js/23_customize.js`)

## Mejoras implementadas
1. **Escala entera exacta `3×` y encuadre generoso:** `#customPreview` actualizado a `200 × 200 px` con `scale = 3.0 / baseDrawScale` (`drawScale efectivo = 3.0`), garantizando píxeles nítidos sin mixels fraccionales ni recortes de mochila, gorros o botas.
2. **Paso fijo determinista a `60 Hz`:** Acumulador `STEP_MS = 1000 / 60` (con clamp `dt <= 100 ms`), eliminando la aceleración en monitores de 120/144/240 Hz.
3. **Línea de suelo y centro horizontal fijos:** `groundY = H - 32` (`168 px`) y `cx = W / 2` (`100 px`) constantes en todos los estados; nunca recentra por bounding box opaco.
4. **Cobertura completa de poses:** Agregado botón `CAMINAR` (`walk`), reinicio de ciclo al cambiar de pose, `crouch` estacionario en `crouch_0` (idéntico al gameplay), y repetición limpia con pausa breve en poses no-loop (`dash`, `jump`).
5. **Controles internos de inspección QA (ocultos al jugador normal):** Activables solo mediante `?debug=1`, `?qa=1`, `window.DEBUG_NARA_PREVIEW = true` o `Ctrl+Shift+D` dentro de Personalizar:
   - `PAUSA / PLAY`, `◀ F-1`, `F+1 ▶`, `↺ 0`, lectura de estado y frame (`run [3/6] run_2`), `PIVOTE` (pivotes + hitbox + línea de suelo), `FONDO` (andén / oscuro / claro) y `SILUETA`.
