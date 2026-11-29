# EMO-SHIFT TRAVEL · Corrección de errores de capturas v13.8

**Fecha:** 30 de octubre de 2026  
**Base:** EMO-SHIFT_TRAVEL_v13.7_UNIFIED  
**Alcance:** superposición en cinemática, guía de pausa, tarjetas de inventario, apoyo de salidas y fragmento.

## Correcciones

- **Cinemática del Andén Cero:** se quitó la banda rectangular con ventanas que pasaba por delante de la arquitectura y chocaba con los ventanales de la estación. El movimiento del plano continúa mediante dos luces pequeñas en el horizonte; el decorado queda legible.
- **Pausa:** la ayuda para abrir el inventario ahora ocupa una fila completa debajo del mapa de teclas, sin tapar los controles de Jugador 1.
- **Inventario:** las filas del grid tienen la altura efectiva de las tarjetas. El texto de ayuda se mantiene debajo de los objetos incluso en la disposición adaptable.
- **L17 y S6:** las puertas de salida se movieron a celdas respaldadas por terreno sólido.
- **L5:** un fragmento que aparecía sobre agua se movió a una repisa sólida.
- No se modificaron el sprite de Nara, sus mecánicas, controles, colisiones ni física.

## Verificación ejecutada

Se revisaron las capturas de pausa, inventario, cinemática, L5, L17 y S6 a resolución de juego. Las guías y tarjetas quedan separadas; los ventanales ya no están cubiertos por la franja móvil; las salidas se ven sobre sus plataformas. Una auditoría de soporte de marcadores comprobó que todas las puertas y fragmentos de los 27 mapas tienen suelo/plataforma válida debajo (las puertas usan la convención de dos celdas). Las capturas están en `dev/artifacts/v13.8/`.

Resultado de la ejecución final: 46 módulos JavaScript pasan `node --check`; `dev/validate_levels_v9.py` revisa 27/27 mapas y no detecta incidencias de reachability (L14 sigue requiriendo las habilidades indicadas por su diseño); `dev/test_v9_full.py` pasa 11/11 comprobaciones, con cero errores inesperados de página o recursos. Los ocho cuadros idle opcionales ausentes de Nara activan su fallback previsto y no se consideran errores inesperados.

## Límites

La verificación automatizada y las capturas puntuales no equivalen a una partida manual completa de los 27 mapas. No se afirma que esta pasada sustituya pruebas de salto y combate con teclado/mando.

