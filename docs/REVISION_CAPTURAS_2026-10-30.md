# Revisión de capturas de errores — 30 de octubre de 2026

Esta revisión se hizo sobre **EMO-SHIFT TRAVEL v13.5 UNIFIED**. Las capturas incluidas en los ZIP muestran varias pantallas anteriores a la presentación actual; se usaron como evidencia del problema, pero no como prueba de que un fallo siga ocurriendo en v13.5. La corrección de Nara duplicada y los enemigos que miraban al revés se detalla en [la revisión de cinemáticas y orientación](REVISION_CINEMATICAS_Y_ORIENTACION_2026-10-30.md).

## Correcciones aplicadas

- **Logro «Caminante»:** se retiró `L13/L14` del texto visible para jugadores.
- **Tarjetas de logros:** el título y la descripción tienen más espacio y tamaño legible; la tarjeta anuncia explícitamente si está conseguida o pendiente. El contenido se inserta como texto, no como HTML.
- **Luz de faroles:** se sustituyó el halo circular liso por una luz pixelada tenue y dispersa para evitar manchas planas que parezcan bloques.
- **Menú de pausa y selección de niveles:** v13.3 ya contiene una sola composición de pausa con controles dinámicos y un mapa de ruta agrupado por capítulos; las imágenes de esas pantallas corresponden al diseño anterior.
- **Inventario:** v13.3 muestra las tres ranuras de consumibles en una cuadrícula uniforme y mantiene el escenario visible con la partida detenida. La tarjeta «Fragmento» de la captura pertenece al diseño previo; los fragmentos ahora se muestran en el resumen inferior del inventario.
- **Jefe Espejo y enemigos terrestres:** v13.3 ya incluye una silueta unificada del Espejo sin el halo ovalado genérico, y los sprites terrestres se dibujan apoyados en la línea del suelo. Las capturas antiguas no bastan para confirmar todos sus estados de animación.

## Pendiente de comprobación en ejecución

- **Elemento magenta cortado en el borde:** en las capturas coincide visualmente con el antiguo icono de nota usado para fragmentos. En v13.3 los fragmentos se sustituyeron por casetes anclados a una superficie válida, lo que debería eliminar ese arte anterior. La forma que sobresale del marco del tren no se puede atribuir con certeza a un sprite, partícula o elemento de interfaz solo con la imagen; queda pendiente reproducirla en la build actual.
- **Altura y contacto de enemigos:** una imagen estática no confirma si el enemigo estaba saltando, recibiendo daño o mal anclado. El render distingue explícitamente enemigos `fly` de `ground`, pero hace falta observar la animación en juego para confirmar el pivote y la colisión.
- **Rótulos de cinemática:** las imágenes muestran escenas del tren con personajes en poses similares. La escena actual tiene gestos y elementos de contexto, pero la comprobación final de recortes y encuadre en distintas relaciones de aspecto requiere abrir la build.

## Archivos modificados en esta revisión

- `js/06_game_state.js`
- `js/24_achievements.js`
- `js/14_render.js`
- `css/styles.css`

No se modificó el personaje jugador ni sus mecánicas.
