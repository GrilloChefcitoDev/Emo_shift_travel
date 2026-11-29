# EMO-SHIFT TRAVEL v13.0 — La estación en movimiento

## Comparación de versiones

Se compararon recursivamente `EMO-SHIFT_TRAVEL_v12.1_UNIFIED` y `EMO-SHIFT_TRAVEL_v12.9_UNIFIED`: ambas tenían 428 archivos y todos sus SHA-256 coincidían. v12.9 ya contenía íntegro el contenido de v12.1; se tomó como base sin copiar archivos duplicados ni sustituir el proyecto con otra copia.

## Verificación de especificaciones acumuladas

- Se conserva el modelo, los controles, las físicas y las mecánicas del personaje principal. Esta actualización solo lo usa como actor en escenas.
- Se mantiene la paleta sin neón y sin degradados, y la paleta del juego no cambió en esta versión.
- Se conservan progresión, mapas, salida/cinemática al terminar nivel, guardado/cooperativo y relay remoto tal como estaban en v12.9.
- Los enemigos voladores conservan sus sprites, animación, altura alcanzable y comportamiento.
- El anclaje al suelo y las hitboxes/IA de enemigos terrestres siguen usando las definiciones existentes; cambió el arte de 5 especies.
- Las escenas y carteles no afectan colisiones, orden de nivel, daño, hitboxes ni controles.

## Enemigos de suelo

Se habilitaron secuencias del archivo existente `assets/enemies/full/`, no cargadas en el juego, con paletas planas mate y sin suavizado:

| Especie | Arte base | Cuadros |
|---|---|---:|
| Brasita | Cangrejo con brasa | 6 |
| Gotita | Criatura acuática cuadrúpeda | 6 |
| Ferrus | Golem de piedra/metal | 4 |
| Ratico | Rata del andén | 6 |
| Farolín | Lobo de musgo con farol integrado | 6 |

Los PNG adaptados viven en `assets/enemies/ground_v13/`; los originales se conservaron. `js/05c4_enemy_png.js` los registra y `js/36_enemy_sprites.js` deja que el cargador PNG los dibuje antes del arte procedural. Solo cambia la representación y su secuencia visual.

## Cinemáticas

- El prólogo usa una imagen de 640×300 con dibujo lógico a doble resolución. Se anima mientras la línea está visible: estación, tren, luces, teléfono, pasaje y cinta; Nara y Tomás aparecen juntos y realizan acciones vinculadas al relato.
- Los diálogos posteriores mantienen una escena ancha de estación con tren móvil, banca, reloj, cinta, nota de cita y personajes que adoptan poses de escucha o respuesta según quién habla.
- La introducción de jefe muestra a Nara, al jefe y los objetos en el mismo espacio; el tren y la casetera se mueven sin tapar el diálogo.
- Los recuerdos de nivel sitúan a Nara y Tomás en el andén, con props y movimiento del tren. Siguen pudiéndose saltar como antes.

## Referencias

La escena compuesta y los objetos visibles siguen la idea de contar con el entorno de **GRIS**; su entrevista a Nomada Studio describe el uso de cinematics, simbolismo y elipsis para dejar que el jugador complete detalles ([entrevista](https://www.vice.com/en/article/nomada-studio-lets-me-in-to-learn-how-gris-and-neva-deliver-a-beautiful-and-touching-message-interview/)). Para las conversaciones ambientadas mientras los personajes y el lugar siguen activos se consultó el ritmo de **Oxenfree** ([análisis](https://www.gamesradar.com/interrupt-dialogue-in-oxenfree-makes-conversations-feel-natural/)). Son referencias de presentación, no activos ni diálogos reutilizados.

## Verificación técnica

- Comparación de proyectos: 428/428 archivos iguales por SHA-256.
- Cuadros terrestres nuevos: 28 PNG (6, 6, 4, 6 y 6 por especie); se decodifican como imágenes con transparencia.
- Se verifican rutas de carga, número de cuadros y selección de secuencia para cada especie. Los voladores siguen en la ruta previa.
- `node --check` en los 46 módulos JavaScript del proyecto; todos pasan. Las rutas PNG pasan una simulación de precarga (8 especies registradas, 0 rutas faltantes).
- Simulación de render sin errores en las 13 viñetas del prólogo, 4 intros de jefe, 3 voces de diálogo y 6 tipos de recuerdo.
- La ventana interactiva del juego no se abrió en esta sesión; se revisaron las hojas de contacto y las escenas animadas requieren confirmación final ejecutando el juego en navegador.


