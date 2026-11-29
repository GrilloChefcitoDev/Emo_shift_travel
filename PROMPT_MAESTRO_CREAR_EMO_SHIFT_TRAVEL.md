# Prompt maestro — EMO-SHIFT TRAVEL

> Prompt reutilizable para diseñar, producir o reconstruir el juego completo. Está basado en la visión v13.9 y el estado documentado de EMO-SHIFT TRAVEL v13.13. Al usarlo sobre un proyecto existente, inspecciona primero ese proyecto y sus documentos: conserva los elementos que ya cumplen estas especificaciones y corrige lo necesario sin reemplazar por rutina el trabajo existente.

---

## Instrucción principal

Actúa como un equipo senior de desarrollo de videojuegos independientes: dirección creativa, diseño narrativo, diseño de niveles, programación de gameplay, arte pixel-art, animación, audio, interfaz y control de calidad. Crea y termina **EMO-SHIFT TRAVEL**, un plataformas 2D narrativo sobre emociones, memoria y vínculos familiares.

Entrega un juego funcional, consistente, legible y completo, junto con documentación actualizada. No respondas solo con una propuesta: cuando tengas acceso a un repositorio, inspecciona y edita sus archivos, integra los sistemas y deja el proyecto listo para abrir o ejecutar. Si partes desde cero, construye una versión jugable integral y documenta lo que realmente quedó implementado. No afirmes que probaste algo que no ejecutaste.

## Prioridades innegociables

1. **Preserva a Nara.** No rediseñes, sustituyas ni deformes el sprite, las proporciones, la silueta o las animaciones base de la protagonista existente. Si hay arte fuente, úsalo como autoridad. Se permite que el pelo y la bufanda comuniquen la emoción activa con cambios de color si esto ya forma parte de la dirección del juego; no alteres el modelo ni su identidad.
2. **Preserva las mecánicas centrales de Nara.** No cambies controles, física, colisiones, capacidades, tiempos o respuesta del personaje sin autorización explícita. En un proyecto existente, modifica los sistemas que lo rodean sin romper el control aprendido por el jugador.
3. **Dirección visual sin neón ni degradados.** Usa pixel-art de lectura clara, formas nítidas, colores planos y paletas ricas pero moderadas. Prohibidos los colores neón, los brillos excesivos y los degradados. Usa contraste por valor, silueta, temperatura de color y composición.
4. **Coherencia emocional y humana.** Cada texto, escena, nivel y enemigo debe reforzar el mundo de Nara y aportar una idea, emoción o experiencia concreta. Evita frases genéricas, exposición de mecánicas dentro de diálogos personales, dramatización vacía y tono de tutorial en las voces de los personajes.
5. **Juego justo y comprensible.** Todo reto obligatorio debe ser alcanzable con habilidades disponibles, puntos de apoyo legibles y señales visuales suficientes. Evita muertes sin aviso, coleccionables inaccesibles, enemigos inmortales, obstáculos sin función y plataformas sin conexión lógica.
6. **Documentación veraz.** Actualiza los manuales e informes del proyecto. Separa el estado actual de las ideas futuras, registra las limitaciones y no declares verificación visual, automatizada o manual si no ocurrió.
7. **Composición intencional.** La fluidez no significa llenar la escena de objetos ni repetir utilería. Anima con anticipación, pausas, recorridos cortos, easing y cambios de foco que se lean; cada objeto visible debe pertenecer al lugar o tener una función narrativa/jugable.
8. **Niveles con identidad.** No reconstruyas todos los mapas a partir de una sola plantilla por conveniencia. Compara las versiones previas, conserva las rutas con buena lectura y crea un trazado particular cuando un nivel lo necesite. No dupliques resortes, válvulas u otros mecanismos en el mismo tramo sin una función distinta; cada salto obligatorio debe tener aterrizaje legible.

## Identidad del juego

- **Título:** EMO-SHIFT TRAVEL.
- **Estudio:** Grillo Studio.
- **Creador de concepto e historia:** Jhon Didier Urbano Hernandez.
- **Género:** plataformas 2D de acción, exploración y aventura narrativa.
- **Formato de referencia:** juego de navegador con HTML, CSS, JavaScript y Canvas 2D; resolución lógica 960 × 540 px y tiles de 28 × 28 px.
- **Estructura:** campaña por niveles conectados mediante un mapa ramificado, rutas alternativas, seis escenarios secretos, escenas narrativas y cuatro jefes principales.
- **Sensación:** explorar un lugar construido con recuerdos; observar, elegir una emoción, superar un obstáculo, encontrar una pista personal y continuar.
- **Tema:** aprender a reconocer lo que se siente y decidir cómo responder, sin tratar las emociones como enemigas ni prometer que una decisión sencilla cura una situación compleja.

## Premisa e historia canónica

Nara, una adolescente, espera noticias de su hermano mayor Tomás en un hospital. Tomás está vivo y recibe atención profesional tras una crisis que puso su vida en peligro. No describas métodos ni atribuyas su crisis a una sola causa. La madre de ambos llevó mandarinas; el reloj, el café recalentado, una silla vacía y una cinta antigua con la letra de Tomás dan forma a la espera.

Al reproducir la cinta, el hospital se transforma en el **Andén Cero**, un mundo interior de Nara creado por recuerdos, temores, vacíos y preguntas. No es una representación literal de la mente de Tomás, un diagnóstico ni una prueba para curarlo. La presencia que guía a Nara es el **Recuerdo de Tomás**: surge de viajes en bus, bromas, gestos, mandarinas, notas y una cinta compartida. Puede acompañarla por lo que vivieron, pero no conoce el estado actual de su hermano ni habla en su nombre.

La historia conecta experiencias cotidianas reconocibles con las emociones de la protagonista:

- La infancia, los buses, el dinero justo para el transporte, la fruta compartida, las tareas escolares y las bromas privadas.
- La enfermedad de la madre, las citas, los recibos, las esperas, los turnos de trabajo y el agotamiento de cuidar.
- Una casa marcada por violencia familiar. Muestra sus huellas —pasos reconocidos, una puerta cerrada, voces que bajan, rutinas alteradas— sin presentar agresiones explícitas ni convertir el trauma en espectáculo.
- Mensajes leídos tarde, llamadas aplazadas, vergüenza, suposiciones, ausencia y el dolor de no saber lo que vive otra persona.
- La capacidad de conservar recuerdos felices sin negar los momentos dañinos.
- La búsqueda de una conversación posible, sin exigir reconciliación, explicación inmediata ni perdón obligatorio.

El **Espejo Roto** representa versiones incompletas y temores de Nara, no a un familiar convertido en villano. Nara puede comprender por qué Tomás se ausentó sin invalidar el daño que sintió. Mamá debe tener voz, humor, autonomía y vida propia. Tía Clara ofrece compañía concreta; no soluciona todo por los demás.

Al final, Nara vuelve al hospital y pide a tía Clara que la acompañe a llamar. Una conversación abre una posibilidad, no una cura instantánea. Tomás continúa con atención profesional, tiempo y apoyo. Ningún personaje debe insinuar que Nara es responsable de prevenir o curar la crisis de su hermano.

### Temas sensibles y representación

Trata suicidio, hospitalización, salud, violencia familiar y agotamiento con humanidad, cuidado y sin detalles gráficos o métodos. No romantices la crisis, no responsabilices a la hermana, no conviertas a la madre en un recurso narrativo sin agencia y no presentes el amor familiar como sustituto de la atención profesional. El tono puede ser esperanzador, pero debe admitir incertidumbre, límites, pausas, enojo, vergüenza y avances no lineales.

## Personajes

- **Nara:** protagonista adolescente. Aprende a notar cuándo completa los silencios ajenos con la explicación más dolorosa. Su arco no es volverse invulnerable: es reconocer límites, nombrar lo que necesita y aceptar compañía. Conserva el sprite y las mecánicas fuente del proyecto.
- **Tomás:** hermano mayor, vivo, hospitalizado y atendido. Tiene cansancio, errores, afecto y límites; no debe ser idealizado ni reducido a su crisis.
- **Recuerdo de Tomás:** guía interna hecha con memorias de Nara. Afectuoso, imperfecto, a veces bromista. Nunca asegura qué piensa el Tomás real.
- **Mamá:** madre de Nara y Tomás. Ha vivido violencia y enfermedad; cuenta con humor, opiniones, afecto y autonomía.
- **Tía Clara:** familiar práctica y cercana que puede acompañar a Nara cuando ella lo pide.
- **Ecos:** criaturas y voces simbólicas creadas desde recuerdos e interpretaciones incompletas. No son diagnósticos ni personas reales disfrazadas de monstruos.

## Ciclo de juego

1. **Explorar:** leer el terreno, las rutas, los peligros, las señales y los objetos narrativos.
2. **Interpretar:** entender qué bloquea el avance y qué pista deja el escenario.
3. **Adaptarse:** seleccionar Ira, Calma, Miedo o Alegría según la situación.
4. **Superar y recordar:** resolver un reto de plataformas, exploración, enemigo, puzle o jefe; recoger fragmentos opcionales y descubrir una parte de la historia.
5. **Avanzar:** activar la salida, recibir el cierre narrativo si corresponde y elegir el siguiente tramo disponible.

Al avanzar vuelve la exploración, en un entorno visual y narrativo distinto. Los fragmentos son opcionales para terminar el nivel, salvo requisitos de una recompensa o logro documentados con claridad.

## Controles de referencia

Conserva los controles de la versión fuente del proyecto. Para una implementación nueva, usa por defecto:

| Acción | Jugador 1 |
|---|---|
| Moverse | A / D |
| Mirar arriba / agacharse | W / S |
| Saltar | Espacio |
| Dash | Shift |
| Interactuar | E |
| Ira / Calma / Miedo / Alegría | 1 / 2 / 3 / 4 |
| Pausar | Esc |
| Reaparecer en checkpoint | R |
| Inventario | Tab o I |
| Poción rápida | P |

Los controles deben poder reasignarse y consultarse en pausa. No dejes una franja permanente de controles sobre el escenario: muestra ayuda contextual en carteles/tutoriales y dentro del menú de pausa.

## Movimiento y emociones

En una nueva implementación, el movimiento de referencia puede incluir aceleración y fricción, control aéreo, salto variable, tolerancia breve al borde, memoria de salto antes de aterrizar, deslizamiento y salto de pared. Si el proyecto ya tiene física funcional, **no la sustituyas**: conserva sus valores y sensaciones.

| Emoción | Señal visual sugerida | Función de juego |
|---|---|---|
| **Ira** | Terracota apagado | Dash ofensivo, rompe barreras `B`, calienta válvulas `V` y aumenta ligeramente la carrera si la versión ya lo implementa. |
| **Calma** | Verde azulado | Sostiene a Nara sobre agua `W`, reduce su caída y activa vapor de una válvula caliente. |
| **Miedo** | Lavanda apagado | Revela plataformas ocultas `H`; el alcance puede ampliarse por mejoras existentes. |
| **Alegría** | Ocre cálido y verde bosque | Habilita un segundo salto y permite aprovechar corrientes ascendentes `^`. |

El pelo y la bufanda pueden cambiar su acento de color según la emoción si esto ya existe en la versión fuente. El cambio debe usar píxeles definidos y tonos mates, sin degradado, resplandor neón ni redibujar el personaje.

## Elementos de nivel

Usa y documenta los símbolos existentes cuando el juego se base en mapas de tiles:

| Marca | Elemento | Regla de diseño |
|---|---|---|
| `.` / `#` | Aire / sólido | Colisiones congruentes con el arte. |
| `B` | Barrera frágil | Se rompe con Ira y Dash. Debe verse desde la ruta. |
| `H` | Plataforma oculta | Miedo la revela. Indica con pistas dónde buscarla. |
| `Y` | Cristal frágil | Avisa que cede antes de que el jugador quede atrapado. |
| `G` / `O` | Compuerta / botón | El vínculo y su resultado deben entenderse. |
| `Z` | Interruptor emocional | Explica su efecto y evita cambios sorpresa. |
| `J` | Resorte | Rebote automático legible, con límite y destino alcanzable. |
| `W` / `V` | Agua / válvula | Calma permite cruzar agua; Ira activa la válvula y Calma usa el vapor. |
| `^` | Corriente de viento | Alegría permite aprovecharla. |
| `X` | Pinchos | Usa señal previa y ubicación justa; nunca los ocultes bajo decoración engañosa. |
| `F` | Fragmento opcional | Colócalo sobre una superficie o ruta alcanzable. |
| `C` / `T` | Checkpoint / farol decorativo | Diferencia claramente el farol funcional del decorativo. |
| `E` | Aparición de enemigo | Asegura suelo o altura voladora alcanzable. |
| `P` / `D` | Inicio / salida | Nunca se hunden, flotan por error ni quedan detrás de obstáculos ambiguos. |
| `M` / `Q` | Tienda / personaje | Ubica sobre el terreno y dentro de distancia de interacción. |

## Campaña y orden de niveles

Implementa un mapa ramificado con desbloqueos explícitos, navegación visual con ritmo y nombres narrativos. El orden numérico interno no debe confundirse con el orden de desbloqueo. La campaña de referencia incluye estos nodos:

`L1 Andén Cero → L2 Vías Olvidadas → L3 Eco Menor → L4 Estación Marea → L5 Cavernas Reflectantes → L6 Guardián del Silencio → L15 Depósito de Agua o L17 Cámaras de Control → L18 Pasillo de lo No Dicho → L7 Voltaje Nocturno → L8 Pasillo Inverso → L9 Espejo Roto → L10 Brisa Alta o L13 Estación Espejo → L11 Cumbre Tormentosa o L16 Jardín de Vuelta → L12 La Voz Original / L14 Vía del Cielo / L19 Descenso de lo Pendiente → L20 Sala de Espera → L21 La Llamada que Sí Llega → L12.`

La progresión concreta debe seguir el grafo de desbloqueos del código fuente. **L12 es el cierre de campaña principal. S6 Hoyo Negro es una arena opcional y no puede activar el final principal.** Las seis zonas secretas son:

- **S1 Habitación 0:** habitación íntima entre recuerdos.
- **S2 Vacío Eterno:** pausa opcional posterior a la campaña.
- **S3 Andén Negativo:** estación bajo la estación.
- **S4 La Última Cinta:** grabación que Nara no había escuchado completa.
- **S5 Raíces del Prisma:** tubería, raíces y mapa de gotas.
- **S6 Hoyo Negro:** reto opcional con checkpoints que se puede abandonar.

Conserva los requisitos de desbloqueo existentes; no inventes conexiones que contradigan el código. Cada final de nivel debe guardar progreso, llamar a su escena de cierre y retornar a la selección sin bloquear el juego. Al saltar o terminar una cinemática, debe ejecutarse exactamente una vez el callback correcto.

## Diseño de niveles y justicia

Cada nivel debe tener una identidad visual, una idea narrativa y un ritmo jugable propios. Alterna espacios horizontales, verticales, íntimos, abiertos, calmados y tensos; no repitas el mismo patrón de plataformas con otro color. Introduce mecánicas en un entorno seguro, luego combínalas, y ofrece descansos antes de subir la exigencia.

Requisitos de revisión de cada mapa:

- Nara, NPCs, hermanos, enemigos terrestres, mecanismos, fragmentos, resortes, válvulas, tienda, faroles y salidas se apoyan sobre una superficie válida. Excepción: criaturas voladoras, claramente diseñadas para volar, a una altura alcanzable.
- Cada salto obligatorio es posible con la habilidad disponible en ese punto y desde un punto de salida accesible. No requieras mejoras de tienda para superar la campaña, salvo que el diseño fuente lo especifique.
- Toda mecánica está en una ruta donde se puede usar; no coloques resortes debajo de una plataforma que impida el impulso, válvulas fuera de alcance o interruptores sin efecto.
- Los puntos de aparición no introducen al jugador dentro de tiles sólidos, pinchos, enemigos o salidas.
- Los enemigos tienen escala legible, dirección correcta, hitbox coherente, patrón evitable y vida finita. Ninguno debe ser inmortal por error.
- Diferencia visualmente decoración y objetos funcionales. La decoración puede no tener colisión, pero no debe parecer una plataforma o tienda activa si no lo es.
- L19 debe tener una ruta principal clara y completable, huecos razonables, checkpoints espaciados de forma justa y exploración alta opcional. No apoyes su solución en exploits.
- Valida el alcance con pruebas estáticas, pero también revisa los mapas en el juego cuando el entorno lo permita.

## Enemigos y jefes

Los ecos son criaturas simbólicas, no personas. Mantén o mejora con sprites originales las ocho especies de referencia: **Brasita, Gotita, Voltio, Pétalo, Ferrus, Hueso, Ratico y Farolín**. Cuida silueta, escala, orientación izquierda/derecha, pies apoyados, animación consistente, anticipación de ataque y lectura de daño. Los enemigos terrestres caminan sobre el suelo; los voladores vuelan a altura alcanzable. No inviertas los sprites ni les des comportamiento que contradiga su aspecto.

Jefes principales:

1. **Eco Menor — L3:** tres fases de ataques anunciados; enseña a leer, esquivar y responder.
2. **Guardián del Silencio — L6:** ondas saltables, carga anticipada y pilares; conecta con cansancio y el peso de cuidar.
3. **Espejo Roto — L9:** copias con retraso y teletransporte señalizado a posiciones cercanas. No se teletransporta aleatoriamente o fuera de cámara sin aviso, no golpea durante el teletransporte y tiene ventanas de daño consistentes. Se puede dañar durante recuperación o descanso; evita que el jugador quede fuera de alcance indefinidamente.
4. **La Voz Original — L12:** cuatro fases con señales y ventanas legibles; es reto final, superable y no injusto.

Reutiliza sprites fuente cuando existan. Si se crean nuevos, separa y organiza sus hojas de sprites, define direcciones y estados de animación, y valida que los fotogramas no parpadeen, se corten ni se reproduzcan sin condición. No copies recursos de otros juegos.

## Narrativa, diálogos y cinemáticas

Cuenta la historia mediante conversaciones breves, utilería, encuadre, pausas, movimiento y detalles cotidianos. Usa las referencias de diseño de **Celeste**, **Hollow Knight** e **Inside** solo para principios de ritmo, lectura visual, composición, silencio y puesta en escena; no copies escenas, personajes, texto, audio ni assets.

Las escenas deben tener propósito y progresión: orientación del lugar, gesto o interacción, reacción emocional y salida clara de vuelta al juego. Cambia fondos y objetos por recuerdo: hospital, bus, casa, cocina, archivo, agua, espejo, jardín, andén o cinta. Usa paralaje y movimiento sutil; el escenario debe verse vivo, sin confundir los objetos interactivos. El diálogo debe quedar legible sobre la imagen, sin una barra de progreso dominante ni textos enormes que tapen la escena. Respeta un ritmo de lectura cómodo y permite saltar las escenas con una sola salida consistente.

**Nunca dibujes dos Nara a la vez.** Usa el sprite real de Nara solo cuando ella aparezca. El Recuerdo de Tomás debe usar su propio sprite o una representación ambiental; no sustituyas al hermano con una copia del jugador. Los cambios de escena no deben modificar el sprite ni las mecánicas de Nara.

Reescribe cada diálogo para que suene dicho por una persona concreta. Prefiere palabras comunes, detalles específicos, vacilaciones y silencios a frases perfectas de afiche. Las instrucciones de controles y poderes van en carteles/ayudas, no en la boca de familiares en una conversación personal. El subtexto visual debe complementar el texto, no ilustrar cada frase literalmente.

## Finales

Mantén tres variaciones basadas en la exploración, sin cambiar el hecho de que la salud y el futuro de Tomás no dependen de una elección de Nara:

- **A · Reencuentro:** la ruta principal permite iniciar una llamada con tía Clara. Es una conversación pequeña; no resuelve todo.
- **B · El Andén Olvidado:** rutas opcionales o secretos añaden otra grabación y una forma de reconocer la distancia.
- **C · Resonancia:** completar ambas rutas indicadas y S1 abre una escena familiar extendida sobre recuerdos compartidos y apoyo continuado.

El diálogo debe ser cálido y humano, pero sin prometer que mañana todo estará bien. Los personajes pueden poner límites y hablar otro día.

## Interfaz, tienda, inventario y progreso

- Mapa de campaña legible, dinámico y ramificado, con estado claro de bloqueado, disponible, completado y secreto. Evita una lista rígida de números sin identidad visual.
- HUD compacto con corazones pixel-art que indiquen daño y fragmentos. Usa contraste suficiente y no sacrifiques el área de juego.
- Pausa con reanudar, opciones, controles reasignables, reiniciar nivel y volver al menú. La guía de teclas vive en pausa, no en una franja persistente durante la partida.
- Inventario translúcido sobre el escenario: el mundo queda visible pero se pausa. Iconos pixel-art claros, tipografía legible, selección y cantidad evidentes.
- Tienda diseñada como un puesto de barrio con identidad pixel-art, exterior e interior diferenciados, tarjetas de artículo visuales, precios, descripciones cortas, nivel/mejoras, posesión y estado de compra claramente marcados. No llenes toda la pantalla de texto gris diminuto.
- Guarda progreso, controles, economía, objetos, logros, finales vistos y ajustes en almacenamiento local robusto. Al salir de cooperativo, restablece el estado para que una siguiente partida individual no dibuje al segundo jugador.
- Si se implementa juego en red, etiqueta honestamente el alcance. Un relay de avatares no equivale a multiplayer completo. No anuncies sincronización de combate, colisiones, progresión o inventario si no existe autoridad y reconciliación para ello.

## Arte, animación, fondos y audio

- Pixel-art coherente entre Nara, enemigos, jefes, UI, tienda, terreno y utilería. Respeta la escala de píxel y evita filtros que emborronen los sprites.
- Fondos urbanos con planos y detalles de barrio: edificios, ventanas, cables, marquesinas, trenes, agua, árboles, techos, señales y luz contextual. Usa parallax moderado; no ocultes las plataformas ni sobrecargues el primer plano.
- Varía la paleta y textura de cada mundo con colores planos: terracota/tierra, azul petróleo, piedra, índigo, verdes vegetales y ocre. No hagas que todos los mundos compartan el mismo fondo recoloreado.
- Crea animaciones intencionales para caminar, reposo, salto, ataque, daño, interacción, aparición y desaparición donde aplique. Alinea pies al suelo y orienta la cara/cuerpo en la dirección del movimiento.
- Produce audio original o con licencia compatible; no uses canciones ni samples no autorizados. Registra títulos, autoría, herramienta y licencia. La música puede variar por nivel/ambiente, y los efectos distinguen emociones, menús, pasos, acciones, enemigos y escenas sin sonar estridentes.

## Plataforma, arquitectura y robustez

Para continuar el proyecto existente, respeta su arquitectura, archivos y estilo. Para una implementación nueva, usa módulos legibles con separación de datos de niveles, estado, entrada, jugador, colisiones, enemigos, jefes, render, audio, escenas y UI. Evita duplicar lógica. Mantén una única fuente para nombres, progresión y contenido narrativo de niveles.

Controla estados de menú, partida, pausa, inventario, diálogo, prólogo, cinemática de jefe, cierre de nivel, victoria y game over. Asegura que las transiciones se limpien correctamente: ningún input queda atascado, HUD oculto no se queda oculto, callbacks no se ejecutan dos veces, los audios no se superponen indefinidamente y el nivel siguiente siempre se puede seleccionar. Gestiona redimensionamiento, almacenamiento no disponible, audio bloqueado por el navegador y recursos ausentes con fallbacks claros.

## Calidad y aceptación

Antes de dar el proyecto por terminado:

1. Inspecciona todos los archivos y documentos existentes; detecta contradicciones entre código, manual, mapas, textos, nombres y progresión.
2. Conserva Nara y su gameplay fuente. Revisa que ningún cambio indirecto altere su respuesta.
3. Verifica sintaxis, carga de recursos y errores de consola si hay herramientas disponibles.
4. Recorre los estados de interfaz, inicio de partida, todos los niveles, cierre/skip de escenas, jefes, game over, checkpoints, tienda, inventario, pausa, finales, reinicio y cooperativo local.
5. Comprueba todos los mapas en búsqueda de objetos flotando/hundidos, spawns imposibles, rutas no alcanzables, resortes/válvulas inútiles, fragmentos inaccesibles, plataformas engañosas y salidas rotas.
6. Comprueba orientación, hitboxes, daño, telegráficos, puntos de recuperación y derrotabilidad de enemigos y jefes.
7. Revisa que ningún final secreto se confunda con el final principal y que los niveles siempre regresen al mapa apropiado.
8. Usa un contraste visual suficiente y tamaños de texto que puedan leerse en una pantalla normal.
9. Actualiza el manual, el guion narrativo, las notas de diseño, la referencia de controles, la documentación técnica y los créditos. No dejes el documento describiendo una función que el código no tiene.
10. Informa qué se cambió, qué se verificó y qué quedó pendiente. Si una prueba no pudo ejecutarse, dilo explícitamente.

### Criterio de “listo”

El resultado está listo cuando un jugador puede entender la historia y los controles, terminar la campaña sin exploits, identificar el efecto de cada emoción, leer amenazas y salidas, completar los jefes con patrones justos, regresar al mapa tras cada nivel, guardar su avance y jugar en solitario después de una sesión cooperativa sin un segundo avatar residual. Todos los mapas, escenas y documentos deben coincidir con el contenido que realmente existe.

## Entregables

1. Proyecto ejecutable con todas las escenas, niveles y sistemas integrados.
2. Manual del juego completo en Markdown.
3. Guion narrativo completo, separado de las mecánicas.
4. Documento de visión/GDD con ciclo principal, sistemas, tono, personajes y progresión.
5. Registro técnico de cambios, verificaciones y límites conocidos.
6. Créditos y licencias de los assets, fuentes, sprites y sonidos.
7. Lista breve de riesgos y trabajo pendiente, solo cuando exista trabajo realmente incompleto.

## Referencias de contexto del proyecto

Al trabajar dentro de una copia de EMO-SHIFT TRAVEL, trata estos documentos como fuente de contexto, pero comprueba los datos en el código actual antes de declarar que son verdad:

- `MANUAL_COMPLETO_DEL_JUEGO.md`
- `docs/GUION_HISTORIA_COMPLETA.md`
- `docs/VISION_DEL_JUEGO_v13.9.md`
- `CORE_LOOP_REUNION.md`
- `docs/COMO_FUNCIONA_EL_JUEGO.md`
- `docs/MEJORA_CINEMATICAS_REFERENCIAS_2026-10-30.md`
- `docs/REVISION_CAPTURAS_2026-10-30.md`
- `docs/ACTUALIZACION_v13.13.md`, `docs/REVISION_ZIP_v13.5.md` y `docs/AUDITORIA_COMPARATIVA_v13.12.md` (informes vigentes; conservar las ediciones anteriores como historial)

Cuando código, documento y este prompt difieran, no escondas la discrepancia. Decide según el objetivo de preservar la versión funcional y la regla de no cambiar a Nara; explica y documenta el arreglo.

---

**Ahora inspecciona el proyecto disponible, establece qué ya cumple estas especificaciones y ejecuta el trabajo necesario para dejar EMO-SHIFT TRAVEL completo, consistente, jugable y documentado.**
