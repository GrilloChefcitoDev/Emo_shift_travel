# EMO-SHIFT TRAVEL · v13.11 — lectura clara, recorrido y puesta en escena

**Fecha:** 31 de octubre de 2026  
**Base:** v13.10  
**Alcance:** legibilidad de interfaz, mapa de campaña, inventario y tienda, créditos, cierres narrativos y geometría de los 27 mapas.

## Cambios visibles

- Se definió un estándar reutilizable de texto en `css/styles.css`: `--type-caption` (12 px), `--type-label` (13 px), `--type-ui` (14 px), `--type-body` (16 px), `--type-dialogue` (19 px), `--type-heading` (22 px) y `--type-display` (32 px). Las reglas de pantalla pueden superar esos mínimos cuando el espacio lo permite. La fuente pixel se reserva para títulos y etiquetas; lectura corrida y diálogo usan la fuente de lectura.
- El mapa agrupa la campaña por capítulos y presenta tarjetas en una cuadrícula de dos columnas, con tramo, título y descripción en jerarquía legible. En pantallas estrechas vuelve a una columna; se elimina el zigzag aleatorio de las tarjetas.
- El inventario ahora usa tres tarjetas amplias, iconos más grandes y texto de descripción separado. Permanece translúcido sobre el mundo y mantiene la pausa del juego.
- El puesto exterior de recuerdos se redibujó como una caseta pixel-art. El panel interior presenta título, saldo, categorías, artículos y estados de compra dentro de la misma paleta mate.
- Los créditos recuperan sus apartados y nombres anteriores. Se desplazan hacia abajo lentamente; rueda, arrastre, tacto y teclado permiten leer en ambos sentidos. La pausa automática vuelve a activarse tras la interacción y el final de la lista no reinicia el recorrido.
- Los tres finales ahora terminan en espacios visuales distintos: sala de espera, parada nocturna y cocina familiar. Cada uno incorpora utilería vinculada a su desenlace y evita repetir el rótulo de escena. Las conversaciones conservan el tiempo de lectura del diálogo.
- Las cinemáticas y los retratos mantienen escenas temáticas (casa, hospital, bus, agua, jardín, archivo y espejo), con objetos y cambios sutiles que acompañan la línea actual. Nara sigue usando su sprite existente.

## Recorrido de los mapas

`js/05_levels.js` reconstruye en carga la geometría transitable de los 27 mapas a partir de sus metadatos. La ruta principal tiene suelo continuo, terrazas de alturas acotadas, escalones breves, huecos cortos y plataformas laterales opcionales. Se conservan las paletas, fondos, identidad, diálogos y cantidades de elementos definidos por cada mapa. Las arenas de jefes tienen suelo amplio y repisas laterales despejadas. El resorte tutorial de L2 se puso en una zona con espacio vertical libre y su cartel lo señala.

El validador estructural reconoce los 27 mapas y no detecta problemas de alcanzabilidad en su grafo conservador. La comprobación automática no sustituye jugar cada salto, jefe y combinación de objetos dentro del navegador; los recursos y la historia no se han reescrito en este pase.

## QA de esta edición

- `node --check` en los módulos JavaScript modificados.
- `dev/validate_levels_v9.py`: 27/27 mapas válidos; cero avisos de alcanzabilidad.
- `dev/test_v9_full.py`: suite heredada 13/13 tras mover el resorte tutorial; cero solicitudes fallidas y sin errores de recursos inesperados.
- Inspección visual en Chrome a 1280×800 de mapa, inventario, tienda, créditos y una cinemática de cierre. Capturas en `dev/artifacts/v13.11/`.
- La suite es heredada de v9 y no demuestra una pasada manual por los 27 niveles ni todas las resoluciones. No se han certificado juego en red, sincronización multijugador ni rendimiento en hardware móvil.

## Restricciones respetadas

No se cambió el modelo de Nara, su movimiento, sus controles, física ni mecánicas. Se mantienen pixel-art y colores no neón; los fondos existentes se conservan. Los sistemas de tienda, inventario, progreso y niveles continúan usando sus datos y funciones existentes.

## Archivos principales

- `css/styles.css`: tokens tipográficos y pieles responsivas.
- `js/05_levels.js`: reorganización de rutas y posición del cartel del resorte.
- `js/14_render.js`: caseta exterior de la tienda.
- `js/16_cinematics.js`: encuadres y utilería diferenciada de los finales.
- `js/20_screens.js`: mapa por capítulos y roll manual/automático de créditos.
- `index.html`, `js/27_ui_wireup.js`: créditos recuperados y navegación.
- `MANUAL_COMPLETO_DEL_JUEGO.md`, `README.md`, `docs/COMO_FUNCIONA_EL_JUEGO.md`, `CHANGELOG.md`: referencia actualizada.
