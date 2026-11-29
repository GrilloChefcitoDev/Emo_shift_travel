# EMO-SHIFT TRAVEL v12.3 — El reflejo cercano

> > Estado vigente: v13.0. Este documento conserva su valor histórico; los cambios actuales están en [ACTUALIZACION_v13.0.md](ACTUALIZACION_v13.0.md).

Correcciones de combate, lectura visual y diseño del nivel 19 · 27 de octubre de 2026

## Cinemática de cierre

Se retiraron las dos líneas horizontales del fondo de recuerdo que cruzaban la
escena como una barra. La profundidad ahora viene de siluetas del andén,
lámparas lejanas, color y partículas.

## Enemigos

Los sprites terrestres se anclan por los pies a la plataforma, usando la altura
de la caja de colisión como referencia. Las filas de pixel-art que excedían el
lienzo declarado amplían el canvas antes de pintarse, evitando contornos
recortados. Los enemigos voladores conservan su balanceo y sombra separados del
suelo.

## Jefe Espejo Roto

- Cambia de flanco cerca del jugador, dentro del área visible y del alcance de
  dash. Ya no se teletransporta a coordenadas aleatorias lejanas.
- Alterna un clon que anuncia una embestida y un cambio de posición con una
  recuperación donde el jefe queda expuesto.
- Los clones aparecen cerca, duran menos y anuncian sus embestidas con tiempo
  para reaccionar.
- El jefe puede recibir daño cuando está visible; el paso invisible dura solo
  el breve fundido del cambio de lado.
- La vida por fase pasa de 16 a 8 para que la pelea no requiera 48 golpes.
- Se redujo el brillo diagonal que cruzaba el sprite y tapaba su silueta.

## L19 — Precipicio de Errores

Se rehízo el mapa en una secuencia horizontal de tramos reconocibles. Los
huecos principales miden entre tres y cuatro tiles y tienen repisas próximas;
la barrera central comunica el uso del dash, hay checkpoints distribuidos y los
seis fragmentos están cerca de repisas alcanzables con salto normal. La ruta de
plataformas ocultas es un desvío opcional, no un requisito para avanzar.

El prólogo de entrada ahora enmarca el tramo como avanzar por partes, descansar
y pedir apoyo en vez de glorificar caídas o errores.

## Referencias de diseño

La revisión consultó las páginas oficiales de [Celeste](https://www.celestegame.com/),
[GRIS](https://www.playstation.com/en-us/games/gris/) y
[Spiritfarer](https://thunderlotusgames.com/games/spiritfarer/). Se tomaron como
principios el reto legible con reintentos, la expresión emocional mediante
entorno y mecánicas, y los vínculos que se construyen con actos cotidianos.
Esas ideas orientan el recorrido de L19 y el tono de la historia; no se copiaron
contenidos de esos juegos.

## Alcance

No se modificó `js/07_player.js`, el modelo de Nara, sus sprites ni sus
animaciones. Se revisaron los cambios de manera estática; no se ejecutó la
partida ni el solver de niveles en esta pasada.

La dirección narrativa y las referencias anteriores están en
[ACTUALIZACION_v12.2.md](ACTUALIZACION_v12.2.md).


