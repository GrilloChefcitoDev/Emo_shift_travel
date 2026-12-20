# EMO-SHIFT TRAVEL — Registro de Cambios de la Fase de Cinemáticas

**Fecha:** 2026-12-20

### Añadido
- [`js/46_cinematic_director.js`](file:///c:/Users/jeiro/Documents/Carpincho%20Emo%20shift/Emo_shift_travel/js/46_cinematic_director.js): controlador cinematográfico determinista a 60 Hz (`CinematicDirector`) con pausa por foco/pestaña, soporte Gamepad, detección de tecla reasignada, microescena no intrusiva de fragmentos, banner de región y outros diferenciados para los 4 jefes (`L3`, `L6`, `L9`, `L12`).
- Opción de accesibilidad `Accesibilidad QTE (L12)` (`normal`, `extended`, `hold`, `auto`) en `index.html`, `js/06_game_state.js` y `js/21_options.js`.
- Sección **Archivo de Recuerdos (Repetibles)** dentro de **Diario del Andén** (`js/41_narrative_choices.js`).
- 14 documentos técnicos y de dirección en `docs/cinematics/` + 9 capturas verificadas en `docs/cinematics/screenshots/`.

### Corregido y Rediseñado
- **Unificación total de canon (0 contradicciones de coma):** corregidos `js/16_cinematics.js` (Prólogo 12 beats + Finales A, B, C), `js/41_narrative_choices.js` (Aviso de contenido, Interludios de hospital L3/L6/L9, Decisión final), `js/30_memory_cinematics.js` (`L1`, `L14`, `L19`, `L20`), `js/05_levels.js` (`L1.intro`), `js/32_brother_npc.js` (`L20`) y `js/34_boss_intro_cinematics.js` (`espejo`).
- **Prólogo y recuerdos con arte unificado:** reemplazado el legacy `drawShadowBrother` por `NPCRework` v2 (8 poses) y añadidos retratos `96×96` + fase de ensamblaje de fragmentos + guardado transaccional al inicio.
- **Intros de jefes:** revelaciones diferenciadas por jefe + versión corta de reintento (`86` ticks) + limpieza de toasts/banners.
- **QTE del clímax (`L12`):** UI pixel-art de casete con etiqueta dinámica de control, pausa ante pérdida de foco y 4 modos accesibles.
- **Créditos:** andén con Nara y Recuerdo de Tomás observando el tren + pausa en `document.hidden`.
