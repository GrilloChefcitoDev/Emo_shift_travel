# Revisión de EMO-SHIFT_TRAVEL_v13.5_Z.ai.zip

**Destino de referencia:** EMO-SHIFT TRAVEL v13.12, actualizado en la copia v13.13.  
**Resultado:** no había sprites ni recursos visuales que mejoraran lo ya integrado. No se reemplazó el arte ni la UI.

## Qué contiene realmente el ZIP

El archivo tiene 408 archivos y 30,868,580 bytes descomprimidos. Su raíz interna se llama `EMO-SHIFT_v13.2.1/`, aunque el ZIP se titula v13.5. Contiene 294 PNG, 12 GIF, 63 JS, manifiestos JSON, música, hojas de paletas, documentación, una hoja CSS y un módulo de UI.

## Comparación de arte y recursos

Contrasté los recursos normalizando las rutas antiguas (`bosses/`, `enemies/`, `char/`, `musica/`, `objects/`, `palettes/`) contra `assets/` en el proyecto actual. Los sprites de Nara, Tomás, enemigos, jefes, objetos, paletas, música, rotaciones, cuadros de animación, GIF fuente y manifiestos de tiempos ya están integrados en `assets/`. Resultado de SHA-256 por ruta normalizada: **0 recursos exclusivos y 0 recursos distintos** en los grupos comparados.

Los README de jefes y enemigos terrestres que incluye el ZIP también tienen su equivalente en `assets/bosses/README.md` y `assets/enemies/ground_v13/LEEME.md`. La organización actual bajo `assets/` mantiene claro qué contenido es runtime y cuál es código.

## UI y organización: qué aportaba y qué no

El `index.html` de v13.5 sí enlaza `css/v13.5_pixelart.css` y `js/39_pixelart_ui.js`; la hoja también solicita Press Start 2P y VT323 desde Google Fonts. El módulo se integra con `20_screens.js`, `33_inventory.js` y `updateHpBar()`. No es código muerto en esa build. El selector serpenteante de una columna y el inventario en cuadrícula son aportaciones de diseño identificables.

No trasladé estas piezas directamente porque:

- `css/v13.5_pixelart.css`: fuerza estilos con `!important`, usa gradientes radiales y desenfoque, y carga fuentes desde Google Fonts. Su selector y escala tipográfica están diseñados para el DOM v13.5; no se mezclan con la UI de v13.12. Los gradientes además contradicen la dirección actual de colores planos.
- `js/39_pixelart_ui.js`: su `renderPath()` elimina la estructura actual y la reemplaza por nodos en un único camino largo. Es una referencia útil para la sensación de recorrido, pero pierde la agrupación y lectura por capítulo que tiene la versión actual. El inventario genera elementos con emojis y el mapa elimina/modifica nodos DOM, por lo que no es un reemplazo directo de la implementación posterior. `bossSplash()` solo está definido en el módulo, no se invoca desde la secuencia de jefes del ZIP; el proyecto actual ya usa escenas animadas propias.
- Las fuentes no vienen empaquetadas localmente. La pantalla queda sujeta a Google Fonts, mientras la versión actual incluye la fuente Silkscreen en `assets/fonts/` y funciona sin esa descarga.

El inventario, el selector por capítulos y la secuencia de jefes de v13.12 ya cubren esas funciones con la arquitectura actual. El recorrido serpenteante del ZIP es la idea más aprovechable, pero la versión actual conserva mejor los nombres, descripciones, estados de desbloqueo y avance por capítulo. Se mantiene como referencia de composición, sin copiar su implementación ni sus efectos de color.

## Decisión

Se conserva la versión actual: sus sprites ya incluyen este arte y no se encontró una alternativa visual más consistente. Tampoco se añadió una segunda copia de esos recursos ni una capa CSS incompatible. Esta revisión solo actualiza la documentación de procedencia; no cambia jugabilidad, historia, niveles, audio, UI funcional o código del jugador.
