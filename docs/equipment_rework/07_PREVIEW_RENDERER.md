# 07 — Renderer Compartido entre «VISTA PREVIA» y Gameplay

- Tanto «VISTA PREVIA» (`js/23_customize.js`) como el gameplay (`js/14_render.js`) y las cinemáticas (`drawNaraCinematic`) invocan el mismo pipeline `NaraRework.draw()` (`js/43_nara_rework.js`).
- Ambos leen exactamente los mismos perfiles (`NaraRework.EQUIPMENT_PROFILES`), los mismos anclajes por frame (`js/43a_nara_atlas.js`), las mismas 6 capas intercaladas y el mismo movimiento secundario de mochila.
- «VISTA PREVIA» utiliza escala entera exacta `3×` (`200×200`), reloj fijo `60 Hz`, centro y línea de suelo constantes al cambiar de accesorio, y controles QA ocultos al jugador normal (`?debug=1` / `Ctrl+Shift+D`).
