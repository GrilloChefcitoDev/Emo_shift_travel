# Actualización v13.26 — Rutas entre recuerdos

**Fecha:** 29 de noviembre de 2026  
**Base:** `EMO-SHIFT_TRAVEL_v13.25.1_STARTUP_FIX`  
**Objetivo:** dar unidad al arte, convertir el selector en mapa de aventura y conectar las rutas jugables entre niveles.

## Dirección artística

- Se comparten paletas mates de cielo, suelo y utilería por bioma. La emoción aporta un acento contenido; ya no determina por sí sola toda la identidad de cada mundo.
- Los cinco biomas usan familias propias de piedra, tierra, césped, cielo y objetos. Los objetos de superficie y hitos de arquitectura conservan contornos y sombras pixeladas.
- El skyline suma motivos legibles para estación, canal, archivo, azotea y memoria; los motivos quedan detrás de las plataformas y no usan degradados ni neón.
- Nara, su sprite, sus físicas de movimiento y sus controles no cambiaron. El código de jugador solo añade el contacto con reliquias opcionales `R` para registrar la historia y los finales.

## Mapa de aventura

El selector ahora organiza la campaña en bandas por bioma y dispone los nodos en una ruta serpenteante de tres carriles. Los enlaces salen del grafo `LEVEL_NEXT`/`next`; los secretos descubiertos se muestran junto a su nivel de entrada. Las rutas bloqueadas conservan el nombre, pero no se pueden cargar. El mapa acepta flechas, Tab, Enter y toque.

La comparación ciega se hizo con capturas del mismo tamaño y recorrido, en tres iteraciones. La última revisión prefirió el mapa nuevo (`review_copper_map.png`): los conectores permanecen bajo las tarjetas opacas, salen por sus bordes, no cruzan rótulos y se redibujan al desplazarse para no cortarse en el marco. La versión anterior (`review_moss_map.png`) es más limpia, pero deja la progresión sin explicar. Las escenas quedaron casi empatadas; la versión anterior tuvo una leve ventaja por la pose del enemigo. No se tomó ese fotograma distinto como diferencia de arte permanente.

## Flujo continuo y niveles

Al salir, el juego conserva la recompensa y el recuerdo del nivel. Si existe una única salida, carga el siguiente nivel directamente. Si hay dos o más rutas disponibles, ofrece una elección breve sobre el escenario; el mapa global puede abrirse desde ese panel. Los desvíos secretos regresan a la bifurcación desde donde se entró.

Se añadieron tres destinos después de L21:

- **L22 · Archivo de las Voces:** recuerdo de conversaciones pendientes.
- **L23 · Patio entre Estaciones:** descanso cotidiano con ruta de repisas y resorte.
- **L24 · Andén de la Mañana:** convergencia de ambas rutas antes de L12.

Los perfiles geométricos de los recorridos reconstruidos alteran cotas, longitud de tramos, repisas y huecos. L19 conserva su secuencia propia. No se tocaron controles ni propiedades de movimiento de Nara.

## Reliquias y finales

Las letras `R` representan recuerdos opcionales en desvíos laterales. Cada reliquia se apoya sobre una repisa alcanzable y su colección se guarda. No abre ni bloquea la puerta; los fragmentos `F` siguen cumpliendo la regla de salida del nivel.

El final C ahora pide las rutas L13 y L14, S1 y las tres reliquias de L22, L23 y L24. Los finales A y B conservan sus condiciones de progreso y exploración.

## Comparación ciega de escenas

Las capturas de nivel quedaron casi empatadas. El revisor prefirió una captura por la pose más legible de un enemigo; la otra mostraba la misma especie en un fotograma y desplazamiento distintos. No es una diferencia permanente de arte. La captura nueva sí muestra un hito de estación que faltaba antes, pero se conserva la silueta de Nara y no se cambia el primer plano de forma que reduzca su contraste.

**Evidencias:** `dev/artifacts/v13.26/review_copper_map.png`, `review_moss_map.png`, `review_copper_level.png`, `review_moss_level.png`, `map_viewport.png`, `map_board.png`.

## Validación

- `node --check`: **47/47** módulos JavaScript válidos.
- `dev/validate_levels_v9.py`: **30/30** mapas alcanzables; incluye las salidas P/D y los tres niveles nuevos. El validador estático no simula cada salto ni la interacción de R.
- Chromium a 1440×900: menú, prólogo, mapa, selección de L1 y flujo directo a L2; bifurcación con destinos principales y secretos; `Game.state` llega a `playing` y mantener D cambia la posición horizontal de Nara. Sin errores de página ni solicitudes fallidas.
- Suite de regresión actualizada a los 30 niveles y al flujo L1→L2: **15/15** comprobaciones aprobadas, cero fallos de recursos inesperados.
- Reliquias: los tres niveles cargan un objeto `R` sobre repisa, se procesa su estado de colección y el final consulta las tres claves persistentes.
- Comparación ciega independiente: mapa nuevo preferido; nivel casi empatado, sin una ventaja estable.

## Alcance y límites

La actualización mejora organización, lectura, variación de fondos y progresión del juego existente. No puede garantizar una calidad equivalente a un juego AAA ni compararse objetivamente con títulos comerciales completos mediante capturas sueltas. Las arenas, colisiones, todos los saltos y dispositivos aún requieren una partida humana nivel por nivel.
