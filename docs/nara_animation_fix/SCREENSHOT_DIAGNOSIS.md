# Diagnóstico Técnico de Capturas — Nara y «VISTA PREVIA»

## 1. Evidencia inspeccionada
- Capturas reales **ANTES** tomadas en Chrome Headless sobre `#customizeScreen` («VISTA PREVIA») con mochila equipada:
  - `docs/nara_animation_fix/screenshots/before/before_preview_strip.png`
  - `docs/nara_animation_fix/screenshots/before/before_customize_run1.png`
  - `docs/nara_animation_fix/screenshots/before/before_customize_run2.png`
- Hoja de contacto de 36 frames v3.2: `docs/nara_animation_repair/screenshots/qa_all_36_frames_restored.png`

## 2. Causas raíz confirmadas por defecto observado
| Síntoma reportado | Causa raíz exacta verificada en código y píxeles | Archivo / Frame afectado |
|---|---|---|
| Zancada sobreextendida + salto brusco de altura | `baseRunAir` (`run_1`, `run_4`) se horneaba a `FOOT_Y - 2` (`56`) y `run_2` aplicaba `shiftCell(basePass, 1, 1)` hundiendo las botas a `y = 59` (1 px por debajo de la línea de suelo `58`), generando un rebote vertical de 3 px (`56 ↔ 59`). | `tools/repair_nara_sheet.mjs` (`run_1`, `run_2`, `run_4`) |
| Torso comprimido y brazos/mochila amontonados | `detectAnchors()` calculaba `backX = coatMinX + 1`, enganchando la mochila a la manga trasera extendida (`x = 20..21`) en `run_0`/`run_1` y saltando `+8 px` hacia el centro del pecho (`x = 28`) en los frames de paso (`run_2`, `run_5`, `walk_2`, `walk_5`). Además, `buildContralateralOppositeFrame()` usaba un borde negro de `5×5 px` en el brazo cercano y dejaba sin borrar la mano alta lejana en `run_4` (doble mano frontal). | `tools/repair_nara_sheet.mjs`, `js/43a_nara_atlas.js` |
| Hundimiento bajo la línea de suelo | `walk_1`, `walk_4` y `run_2` desplazaban la celda entera `+1 px` hacia abajo (`maxY = 59 > FOOT_Y = 58`). | `tools/repair_nara_sheet.mjs` |
| Vista previa con escala fraccional, sin `CAMINAR`, y `DASH` congelado | `#customPreview` medía `180×210` con `scale = 2.65` (`drawScale = 2.2525`, escala no entera con mixels), avanzaba por `requestAnimationFrame` variable sin paso fijo de 60 Hz, omitía el botón `CAMINAR` (`walk`) y no reiniciaba ni ciclava `dash` (`loop: false`). | `js/23_customize.js`, `index.html` |
