# Mejora de cinemáticas — 30 de octubre de 2026

## Objetivo

Aplicar al juego una puesta en escena más legible y expresiva: cada recuerdo debe comunicar un lugar y una relación concreta, mientras el movimiento y los objetos ayudan a contar lo que el texto no dice. Se conserva el lenguaje pixel-art de EMO-SHIFT TRAVEL, su paleta contenida y la identidad visual y jugable de Nara.

## Referencias entregadas

- *Celeste — All Cutscenes, Dialogues + Ending — Full Movie 2024*.
- *Hollow Knight — All cutscenes (no watermarks)*.
- *Enter cutscenes like this… — One Minute Game Design — Cinematics*.

Se toman como referencias de lenguaje audiovisual y ritmo. No se copian sus sprites, escenas, música ni diálogos. Las decisiones aplicadas son propias del juego: encuadres que orientan la mirada, cambios de escala discretos, composición por planos, utilería narrativa y pausas para que una interacción se entienda antes de aparecer el siguiente texto.

### Observaciones de los videos

Se revisaron muestras visuales a lo largo de los tres archivos (Celeste cada 120 segundos; Hollow Knight cada 15 segundos; el video de diseño cada 4 segundos). No se usaron sus recursos originales.

- **Celeste:** las conversaciones se quedan dentro del espacio del juego; los personajes y el escenario siguen presentes bajo el diálogo. Los planos alternan entre vista amplia, momentos de interacción y acercamientos; las tarjetas de capítulo separan los grandes cambios de ritmo.
- **Hollow Knight:** varias escenas cuentan con siluetas, escala y luz antes de recurrir a palabras. Dejar quieta la composición durante un momento vuelve legible el gesto y le da peso al silencio.
- **Diseño de cinemáticas:** las escenas nacen de una acción reconocible del juego —entrar, tocar algo o activar un encuentro— y usan el encuadre para mostrar qué cambió. El ejemplo también marca que una escena breve necesita una razón clara para interrumpir el control.

Se usan estas decisiones como guía: un diálogo tiene que pertenecer al espacio donde ocurre, cada plano debe aportar información emocional, y el texto debe entrar después de que la imagen haya orientado la mirada.

## Cambios incorporados

- Los recuerdos de campaña ya no comparten un andén genérico. Cada nivel selecciona un ambiente —autobús, casa, hospital, caverna, archivo, espejo, azotea, jardín, agua, descenso, teléfono, cinta o arena— relacionado con su recuerdo.
- Las escenas muestran capas de fondo y primer plano con pequeños movimientos deterministas: ventanas, reflejos, agua, gotas, luces, vegetación y objetos. La animación es moderada para que el texto siga siendo legible.
- Nara y Tomás ocupan posiciones adecuadas para el objeto o lugar representado. Sus entradas, miradas e interacciones se distribuyen a lo largo de la escena, sin crear una segunda Nara ni cambiar su modelo.
- El prólogo recibe un acercamiento de cámara muy sutil, aplicado al arte de la escena y no a su etiqueta o texto.
- Las intros de jefes diferencian el lugar narrativo: reflejos para Espejo Roto, arquitectura pétrea para el Guardián, pasillo y luz cálida para La Voz Original, y andén para Eco Menor. El combate y las reglas de los jefes no cambian.
- Las cinemáticas de diálogo ahora muestran una placa de subtítulos dentro del plano, con fondos y utilería distintos para hospital, casa, bus, agua, jardín, archivo, espejo y estación. La composición usa un acercamiento suave y deja a la vista el entorno.
- Se reescribieron el prólogo, las presentaciones de niveles, los recuerdos, las voces de jefes, las ayudas de nivel y los tres desenlaces. Se quitaron explicaciones que sonaban a tutorial en medio de una conversación; los controles siguen explicados en las ayudas breves.
- Los diálogos de los desenlaces dejaron espacio para dudas, pausas y límites. Ninguno promete una recuperación instantánea ni hace responsable a Nara de la salud de Tomás.
- Se mantiene la posibilidad de saltar los recuerdos e intros y no se añade una barra de progreso a las escenas.

## Archivos

- `js/30_memory_cinematics.js`: composición y puesta en escena de recuerdos por nivel.
- `js/16_cinematics.js`: movimiento y cortinillas del prólogo, encuadres y acciones ambientales para los diálogos.
- `js/34_boss_intro_cinematics.js`: fondos y utilería propios para intros de jefes.

## Alcance y límites

La revisión usa muestras de imagen espaciadas, no un análisis plano por plano ni una transcripción de audio. Las escenas y textos implementados son originales y propios de EMO-SHIFT TRAVEL. No se modificaron el sprite, las animaciones base ni las mecánicas de Nara.

## v13.11 — cierres con puesta en escena propia

Los tres desenlaces dejan de reutilizar el mismo tipo de plano. El final A vuelve a la sala de espera y centra la primera llamada; el B lleva la conversación a una parada de bus con una cinta y un asiento vacío; el C se instala en una cocina con dos tazas, fruta y una nota familiar. La ilustración muestra un paso pequeño y posible, no una recuperación instantánea. La placa identifica el final sin cubrir la etiqueta del lugar. Una inspección en Chrome a 1280×800 confirmó que el diálogo conserva espacio para leerse y que el final C cambia a una paleta doméstica cálida.

El informe de interfaz v13.11 documenta además el estándar tipográfico, el roll de créditos y sus controles manuales: [ACTUALIZACION_v13.11.md](ACTUALIZACION_v13.11.md).

## Segunda pasada — acciones visibles por recuerdo

Tras la revisión visual se detectó que la variedad de fondos no bastaba: muchos recuerdos conservaban el mismo ritmo y los objetos no participaban en lo que contaba el texto. Esta pasada agrega microacciones con una intención narrativa específica:

- **Andén / bus:** el vehículo se acerca y se marcha; la mandarina queda entre los dos hermanos como gesto compartido.
- **Hospital:** una silla vacía, la bolsa y el café frío organizan la espera; una mandarina rueda hacia el asiento de Tomás. La escena no añade un segundo sprite de Nara.
- **Teléfono:** la pantalla pulsa y el timbre se representa con ondas discretas; el momento de llamar se vuelve visible.
- **Casa:** la puerta se cierra mientras ambos hermanos quedan cerca de una pequeña luz doméstica. Se sugiere tensión familiar sin representar violencia explícita.
- **Cinta:** los carretes giran y el botón PLAY cambia de estado.
- **Espejo, agua, jardín, archivo, azotea y descenso:** grietas que se alinean, gotas con ondas, flores movidas por viento, páginas de calendario, cinta llevada por la brisa y un boleto que cae por la escalera hacen que cada recuerdo tenga una acción propia.
- **Prólogo:** la sala de espera ahora incluye a la madre junto a una nota y una taza. Las viñetas entran con una cortinilla corta para hacer legible el cambio de escena.
- **Intros de jefes:** cada jefe se aproxima según su turno de diálogo; ventanas, reflejos y luces responden al encuentro. Un trazo de ataque anuncia su presencia, sin golpear a Nara ni cambiar el combate.
- **Diálogos de campaña y desenlaces:** el plano varía entre encuadres amplios y cercanos; la mandarina pasa entre hermanos en el recuerdo del bus, la casa respira alrededor de la puerta, el hospital suma el vapor del café y una nota que se mueve, y el espejo revela su grieta durante la conversación.

La puesta en escena usa formas pixeladas dibujadas en código y sprites existentes. Se mantienen la paleta no neón, el modelo de Nara, sus animaciones jugables y sus mecánicas.

### QA de esta pasada

- `dev/test_v9_full.py`: **13/13** comprobaciones correctas en Chrome; cero errores de página y cero recursos fallidos.
- Se capturaron fotogramas del bus y la sala de espera tras completar un nivel para revisar la composición y la legibilidad del subtítulo.
- Se abrió una conversación desde un nivel cargado y se mostró el prólogo; ambos flujos dibujaron sus canvas y terminaron sin errores de página.
- No se hizo una pasada manual completa de los 27 recorridos ni se modificó la secuencia de controles de los jefes.
