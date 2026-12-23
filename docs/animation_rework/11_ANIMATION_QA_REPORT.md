# Reporte de QA de Animación y Estado del Proyecto (v3.2)

## Validación automatizada (`tools/art_qa/validate_animations.mjs`)
- **Nara v3.2:** `576 × 256`, `19` animaciones, `36` frames, `100 %` dentro de límites y con anclajes completos (`root`, `head`, `back`, `handFront`).
- **Entidades:** `11 / 11` spritesheets verificados (`tomas.png` `512×64`, 6 NPC `128×64`, 4 bosses `768×128`), **`ERRORS: 0`**.

## Pruebas en Chrome Headless CDP (`scratch/test_animation_system_qa.mjs`)
- `AnimationSystem` cargado y activo en `index.html`.
- `dashSeq`: `["dash_0", "dash_1", "dash_2"]` (las 3 fases completas sin mezcla).
- `crouchIdleFrames`: `["crouch_0"]` (cero vibración en reposo).
- `waterMoveStates`: `["float"]` (cero mezcla con `walk` o `fall` al desplazarse en agua con Calma).
- `CONSOLE_ERRORS: 0`, `FAILED_REQS: 0`.

## Estado y pendientes manuales
- **Estado:** **COMPLETADO Y VERIFICADO** (raíz + `./build` + `dist/emo-shift-travel-itchio.zip`).
- **Pendiente humano:** Playtest manual a velocidad normal en navegador para confirmar sensación subjetiva de zancada, frenado, dash y combates de jefes.
