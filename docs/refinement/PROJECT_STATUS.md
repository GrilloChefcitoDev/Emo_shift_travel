# Puerta de Calidad (Etapas B–D) y Reporte de Regresión / itch.io

- **Etapa B (Limpieza de textos):** PASS — `GUIDES` reducido de 19 a 9 paneles esenciales sin tokens ASCII internos.
- **Etapa C (Farolas guía):** PASS — farolas silenciosas `route`/`checkpoint`/`branch`/`exit` activas en `L1..L24`, ausentes en secretos `S1..S6`.
- **Etapa D (Criaturas menores):** PASS — 28 frames terrestres pulidos moderadamente + `centella`/`centinela` pixel-art + reloj determinista en voladoras; 0 cambios de estadísticas ni hitboxes.
- **Etapa E (Personalización):** PASS — 15 nuevos iconos 32×32 para 100 % de atuendos y bufandas + guardia anti-doble compra; mochila no tocada.
- **Validadores automáticos:** `validate_levels.mjs` (`30 niveles, 0 issues`), `validate_animations.mjs` (`0 errores`), `validate_assets.mjs` (`0 FAIL`).
- **Empaquetado itch.io:** `dist/emo-shift-travel-itchio.zip` regenerado desde la raíz y verificado fuera del entorno de desarrollo (verificación en Chrome Headless sobre el ZIP extraído).
- **Respaldo previo:** `C:\Users\jeiro\.gemini\antigravity\brain\3ecd71fa-1ac4-4d61-85f5-10c2ff89d2b2\scratch\backup_pre_refinement_v13`.
- **Pendiente manual:** recorrido completo jugado por humano y prueba de cooperativo local con 2 jugadores.
