# EMO-SHIFT TRAVEL v9.1 — Lista de cambios

> > Estado vigente: v13.0. Este documento conserva su valor histórico; los cambios actuales están en [ACTUALIZACION_v13.0.md](docs/ACTUALIZACION_v13.0.md).

## Arreglos solicitados

### Personaje (animación frame-by-frame desde los GIFs)
- **NUEVO motor de sprites PNG** (js/05c3_nara_png.js): extrae los 40
  frames reales de los GIFs del autor (idle/run/jump east/west) a
  assets/char/*.png y los dibuja directamente.
- **Run sin titilar**: el ciclo de carrera pasa a 8 fps (en lugar de
  12 fps que era demasiado rápido y parecía "titilante"). Ahora se
  ven las 8 zancadas con claridad.
- **Walk = Run a media velocidad** (mismo frame, no salta de frame
  al transitar caminar→correr).
- **Idle**: vuelve a respirar en cuanto te detienes.
- **Jump**: salto con 8 frames que cubre todo el arco (subida, ápex,
  bajada, aterrizaje). Doble salto = frames del ápex alto.
- **Crouch animado (no squash)**: al pulsar flecha abajo, el
  personaje baja por una mini-animación de 3 frames (jump 0→1→2,
  que son las posiciones de "agachándose"). Al llegar al último
  frame se queda CONGELADO ahí mientras sigas pulsando flecha abajo.
  Al soltar, vuelve a idle. Ya no hay "aplastamiento" visual.

### Música real (Musica.zip)
Se reemplazaron los 9 MP3 de assets/musica/ por los temas nuevos:
- menu       ← Maelstrom_Pursuit_Menu_Theme.mp3
- ira         ← Maelstrom Pursuit.mp3
- calma       ← farming clavel.mp3
- miedo       ← Maelstrom Pursuit 2.mp3
- alegria     ← The Challenge.mp3
- secreto     ← farming clavel (1).mp3
- boss        ← Crusider Fight (Heavier Rhythm).mp3
- finalboss   ← Belzebu_Get DOWN!!.mp3
- ending      ← Revenge_Song.mp3

### Bosses que no atacaban (bug CRÍTICO)
- En 10_boss.js el `Boss.attackTimer` se inicializaba a 90 pero
  NUNCA se decrementaba, así que el jefe se quedaba en 'idle'
  indefinidamente y jamás llamaba a `chooseAttack()`.
- FIX: añadido `if(Boss.state === 'idle' && Boss.attackTimer > 0)
  Boss.attackTimer--;` al inicio de updateBoss(). Ahora los 4 jefes
  (Eco Menor, Guardián del Silencio, Espejo Roto, La Voz Original)
  disparan/embisten/teletransportan/clonan según su fase.

### Objetos que no funcionaban
- Verificados: resortes (J), botones (O), compuertas (G),
  interruptores de emoción (Z), cristales frágiles (Y), válvulas
  (V) con vapor, agua (W), plataformas ocultas (H), corrientes
  de viento (^). Todos disparan su lógica correctamente.
- El resorte (J) ahora dispara con `noCut=34` para que el impulso
  NO se recorte al soltar el salto (sube los ~6 tiles completos).
- El botón (O) abre TODAS las compuertas (G) del nivel al pisarlo.
- El interruptor (Z) cicla a la siguiente emoción (ira→calma→
  miedo→alegria).

### Tamaño de la ventana
- El canvas interno sigue siendo 960×540 (no se toca la matemática
  del motor). Pero el #gameContainer se escala con
  `transform:scale(s)` calculado por JS (ver js/28_boot.js →
  `resizeGame()`), donde `s = min(viewportW/960, viewportH/540)`.
- Así, sin importar el tamaño del monitor o la ventana del chat,
  TODO el juego queda a la vista y es legible. En pantallas grandes
  se ve a 1.0x; en ventanas pequeñas se reduce proporcionalmente.
- Responde a `resize` y `orientationchange`.

## Cómo arrancar
1. Descomprime el zip.
2. Abre `index.html` en tu navegador (doble-clic o
   `python3 -m http.server` para servirlo).
3. Pulsa JUGAR → elige dificultad → selecciona nivel.

## Actualización del proyecto · v12.2 · 27-10-2026

Este documento mantiene su registro histórico. La versión vigente es v12.9: consulta [docs/ACTUALIZACION_v12.9.md](docs/ACTUALIZACION_v12.9.md) y el [guion de historia](docs/GUION_HISTORIA_COMPLETA.md) para el contenido actual.


