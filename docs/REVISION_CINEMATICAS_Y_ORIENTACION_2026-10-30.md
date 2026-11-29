# Revisión de cinemáticas y orientación — 30 de octubre de 2026

## Problemas reportados

- En cinemáticas y escenas de entrada aparecían dos figuras con el sprite de Nara.
- El Ratico y algunas criaturas parecían avanzar mirando hacia atrás.

## Causas localizadas en el código

1. `render()` continuaba dibujando el nivel y al jugador durante los estados `cinematic` y `story`, mientras la viñeta narrativa también dibujaba sus personajes. La introducción de jefe, por separado, volvía a pintar al jugador debajo de la composición del jefe.
2. Varias escenas dibujaban la manifestación de Tomás reutilizando `drawNara()` con otro vestuario. La silueta seguía siendo la protagonista, por lo que visualmente parecía otra Nara.
3. Los PNG de `assets/enemies/ground_v13/ratico/` y `brasita/` miran al este; `ENEMY_PNG` aplicaba el volteo general previsto para sprites orientados al oeste.

## Cambios aplicados en v13.5

- `js/14_render.js`: los estados `cinematic` y `story` limpian el canvas y no pintan el nivel debajo. La introducción de jefe ya no dibuja de nuevo al jugador o al jefe bajo su escena.
- `js/16_cinematics.js` y `js/30_memory_cinematics.js`: Nara sigue usando su sprite actual; la manifestación del hermano usa `drawShadowBrother`, tiene silueta propia y mira hacia Nara. La escena hospitalaria no muestra al hermano espiritual.
- `js/05c4_enemy_png.js`: se declara la orientación original hacia el este de Ratico y Brasita y se espejan únicamente cuando la dirección de movimiento lo requiere.

## Límites de comprobación

La causa y el flujo de dibujo se identificaron en el código. No se ejecutó el juego ni se capturó una comparación antes/después, por lo que el tamaño y la colocación visual exacta del hermano quedan pendientes de revisión en pantalla. No se modificó `js/07_player.js`, el sprite de Nara, sus controles ni sus mecánicas.
