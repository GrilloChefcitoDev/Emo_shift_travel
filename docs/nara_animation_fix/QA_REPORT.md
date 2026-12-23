# Reporte de QA Visual y Técnico — Nara v3.3

## Comparativa visual verificada
- **Antes:** `docs/nara_animation_fix/screenshots/before/before_preview_strip.png` y `before_customize_run1.png`
- **Después:** `docs/nara_animation_fix/screenshots/after/after_preview_strip.png`, `after_customize_normal.png`, `after_customize_qa_debug.png`, `after_gameplay_l1_run.png`

## Checklist de aceptación
- [x] `walk` claramente distinto de `run`, apoyado en línea de suelo (`feet.y = 58`) y bucle fluido.
- [x] `run` sin zancada sobreextendida, sin rebote de 3 px, sin torso comprimido y sin doble mano en `run_4`.
- [x] `dash` direccional limpio (`dash_0 → dash_1 → dash_2`) y reproducible en ciclo dentro de «VISTA PREVIA».
- [x] Mochila fija a la espalda (`back.x ∈ [24..26]`) sin saltar `+8 px` hacia el torso ni flotar sobre el codo.
- [x] «VISTA PREVIA» usa `drawNaraGameplay`, escala entera `3×` sin mixels y reloj fijo `60 Hz`.
- [x] Barra QA oculta para el jugador normal y funcional con `?debug=1` / `Ctrl+Shift+D`.
- [x] Resto de animaciones (`idle`, `jump`, `ascend`, `fall`, `land`, `crouch`, `float`, `hurt`, cinemáticas) intactas.
- [x] 0 errores de consola y 0 recursos 404.
