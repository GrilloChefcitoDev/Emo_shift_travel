# Actualización v13.12 — escenas y rutas más intencionales

**Fecha:** 31 de octubre de 2026  
**Base de trabajo:** v13.11, contrastada con los archivos y capturas disponibles de v12.1 y v13.10.  
**Alcance:** legibilidad de escenas, orientación de enemigos, ritmo de niveles y dificultad.

## Cambios

- **Cinemáticas:** el número de ventanas ahora depende del lugar. Las escenas de bus, jardín y archivo ya no reciben por defecto una pared genérica de ventanas. Mesa, nota y grabadora aparecen solo en planos donde tienen un motivo; los finales conservan sus elementos específicos. Cada lugar tiene un vaivén de cámara de baja amplitud y ritmo propio; no cambia de escala bruscamente al avanzar el diálogo.
- **Hermano:** `js/05c5_shadow_brother.js` ya no pinta un rectángulo de baja opacidad en todo el lienzo del sprite ni un círculo durante la entrada. La aparición conserva el fundido progresivo de la silueta.
- **L19:** `makeL19FairMap()` queda protegido de `rebuildLevelRoute()`. El mapa mantiene checkpoints, barrera rompible y desvío de plataformas de Miedo; sus cuatro saltos ahora tienen longitudes distintas (1, 3, 2 y 3 tiles) para crear ritmo y descansos, en vez de repetir el mismo corte.
- **L17:** se conservan dos válvulas, separadas en el recorrido; se retiran tres interacciones redundantes del tramo.
- **Ratico:** la auditoría de los seis PNG muestra que todos miran hacia el este. Se retiró la excepción que espejaba los frames 3 y 4 como si miraran al oeste; el render voltea la secuencia completa según `e.dir`.
- **Dificultad:** se conserva el rediseño de tarjetas de v13.11 y se confirma visualmente su lectura/espaciado. La selección usa contraste mate y tres bandas discretas por modo.

## Comparación y decisión

v13.10 y v13.11 comparten el generador común de mapas, así que no son dos diseños independientes para usar como “antes/después”. El archivo disponible de v12.1 conserva trazados a mano, pero también tiene fallos documentados de alcanzabilidad, incluido un fragmento de L2. Se mantiene la navegación, la tienda, el inventario y el estándar tipográfico actual; se recupera la excepción manual de L19 y se reduce la repetición de mecanismos. El detalle está en [AUDITORIA_COMPARATIVA_v13.12.md](AUDITORIA_COMPARATIVA_v13.12.md).

## Verificación ejecutada

- `py -3 dev/validate_levels_v9.py`: **27/27 mapas**, sin incidencias BFS reportadas.
- `py -3 dev/test_v9_full.py`: **15/15 pruebas**. Incluye carga de mapas, modo individual tras cooperativo, socket remoto obsoleto, resorte, transiciones narrativas, jefes y secretos.
- `node --check` sobre **46 módulos JavaScript**: sin errores de sintaxis.
- Chrome 1280×800: capturas visuales de dificultad, viñeta doméstica y final; confirmados contraste, tamaño de diálogo de 19 px, Tomás sin halo/placa y fondos menos genéricos. Capturas: `dev/artifacts/v13.12/`.
- Se inspeccionaron los seis cuadros de Ratico; las poses inclinadas no son cambios de dirección.

## Alcance pendiente

La suite de 13 pruebas es heredada y no equivale a jugar manualmente los 27 niveles. El BFS es aproximado y no certifica los tiempos de salto, las colisiones en todas las resoluciones ni el balance completo. Se comprobaron en pantalla las composiciones capturadas, no cada cinemática de toda la campaña. No se certificaron multijugador en redes distintas ni hardware móvil.

## Restricciones

No se tocó `js/07_player.js`, el sprite o las mecánicas de Nara. No se añadieron colores neón, gradientes ni utilería decorativa nueva; se quitaron elementos redundantes.

