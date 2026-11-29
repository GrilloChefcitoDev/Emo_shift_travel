# EMO-SHIFT TRAVEL — Manual completo del juego

**Edición documental:** v13.9 · **Build integrada:** v13.9 (copia de trabajo) · **Fecha:** 30 de octubre de 2026  
**Estudio:** Grillo Studio × Clarity Studio's · **Creador:** Jhon Didier Urbano Hernandez  
**Equipo:** Camila Castro (Diseño) · Natalia Caicedo (Arte) · Kevin Montoya (Programación)

> Este archivo conserva un historial documental extenso y repetido de versiones anteriores. Sus cifras o planes antiguos pueden no describir la copia actual. Para el estado vigente prevalecen «Integración v13.9», el guion en `docs/GUION_HISTORIA_COMPLETA.md`, el informe en `docs/ACTUALIZACION_v13.9.md` y el código de esta carpeta. No se declara completada una prueba manual cuando solo se ejecutó un análisis estático.

> Presentación rápida: [Core loop para reunión (HTML)](00_CORE_LOOP_REUNION.html) · [Versión editable](CORE_LOOP_REUNION.md)

## Integración v13.9

Se reemplazó el skyline repetitivo con fachadas pixel-art a tres profundidades y detalles de barrio distintos para los cinco mundos. La mezcla de colores admite hex y `rgb(...)`, y el parseo de colores admite resultados rgb de mezclas consecutivas, de modo que el canvas no hereda un color previo inválido. No cambian Nara ni las reglas del jugador. La guía de arte registra las referencias oficiales consultadas; el [informe v13.9](docs/ACTUALIZACION_v13.9.md) presenta la revisión de código y las comprobaciones.

## Integración v13.8

Se corrigieron las capas de texto de pausa e inventario para que las instrucciones no invadan controles ni tarjetas. En la cinemática del andén se retiró la franja rectangular móvil que cubría los ventanales y se conservó el movimiento ambiental con luces pequeñas. La salida de L17 y la de S6 quedaron apoyadas sobre terreno firme, y el fragmento de L5 se movió fuera del agua. No se cambió el personaje jugador, sus controles, física ni mecánicas. El [informe v13.8](docs/ACTUALIZACION_v13.8.md) incluye resultados de sintaxis, mapas y navegador, además de sus límites.

## Integración v13.7

Se rehizo la tienda interior y su puesto en el mundo con señalética, productos pixel-art, categorías breves y estados visibles de compra. Las cinemáticas finales presentan los textos como subtítulos compactos y añaden detalles de estación sin ocultar el escenario. Los resortes de L2 y L10 quedaron en suelo accesible con espacio vertical; la animación de Ratico ya no invierte su orientación en los frames de giro. No cambian las compras, precios, controles ni mecánicas del jugador. Ver `docs/ACTUALIZACION_v13.7.md` para resultados de aquella edición y límites de verificación.

## Integración v13.6

La auditoría corrigió la separación entre el cierre de campaña y la arena S6, habilitó el acceso a S5/S6 en el selector, alineó el logro de secretos con los seis mapas existentes, completó sus recuerdos finales y retiró de sus textos las condiciones de tienda que no existen. Consulta el informe v13.6 para el alcance y los límites de verificación. El modelo, los sprites, controles, física y mecánicas del jugador se conservaron.

## Integración v13.3

Esta carpeta parte de los archivos de `EMO-SHIFT_TRAVEL_v13.2_UNIFIED`. Los 72 archivos de código del ZIP `Codigos 13.2.zip` y los 349 recursos del ZIP `assets 13.2.zip` coincidían byte por byte con esa base; se mantuvo intacto al comparar el paquete v13.1.

- El jugador principal conserva sus sprites, proporciones, controles, física, animaciones y acciones. Los cambios de esta edición se concentran en interfaz, mapa, NPC narrativo, enemigos, jefes y presentación.
- La historia actual pone al Tomás real en el hospital, vivo y recibiendo atención; el hermano que acompaña a Nara en el Andén Cero es una manifestación de recuerdos positivos. Los temas de suicidio y violencia doméstica se tratan sin métodos, agresiones explícitas ni culpabilizar a Nara.
- El nivel L19 usa ahora un recorrido principal de suelo continuo con saltos de dos tiles, cuatro faroles de checkpoint, una barrera de Ira y plataformas altas opcionales de Miedo.
- Espejo Roto se mantiene cerca del jugador, tiene una recuperación de 72 frames y puede recibir daño tanto en recuperación como en calma; no se modificaron las acciones del personaje.
- La cinemática de recuerdo no dibuja una barra de progreso; se eliminó la barra fija inferior de controles y se muestran sus teclas en la pausa.
- Las fuentes verificadas pasan `node --check`. El validador BFS de mapas es una aproximación de reachability, no una prueba completa de física ni una sesión visual jugada. La política del navegador impidió cargar la build local en el navegador de QA, así que los flujos visuales requieren una prueba final en la máquina del usuario.
- El modo en línea sigue siendo un prototipo: posiciones y apariencias se sincronizan, el combate no tiene autoridad compartida.

## Índice

1. [Estado vigente](#estado-vigente)
2. [Qué juego es](#qué-juego-es)
3. [Cómo se ejecuta](#cómo-se-ejecuta)
4. [Controles](#controles)
5. [Personaje y reglas de movimiento](#personaje-y-reglas-de-movimiento)
6. [Emociones y mecánicas del mundo](#emociones-y-mecánicas-del-mundo)
7. [Niveles, rutas y progresión](#niveles-rutas-y-progresión)
8. [Enemigos y jefes](#enemigos-y-jefes)
9. [Historia y presentación](#historia-y-presentación)
10. [Coleccionables, economía y progreso](#coleccionables-economía-y-progreso)
11. [Arte, sonido y accesibilidad](#arte-sonido-y-accesibilidad)
12. [Cooperativo](#cooperativo)
13. [Arquitectura y archivos](#arquitectura-y-archivos)
14. [Estado de revisión y límites conocidos](#estado-de-revisión-y-límites-conocidos)
15. [Archivo íntegro de todas las fuentes Markdown](#archivo-íntegro-de-todas-las-fuentes-markdown)

---

## Estado vigente

### Identidad y alcance

EMO-SHIFT TRAVEL es un plataformas 2D narrativo de acción y puzles hecho con HTML5 y Canvas 2D. Su idea central es que el estado emocional de Nara modifica tanto sus opciones de movimiento como ciertos elementos del escenario. Esta carpeta es una **copia integrada v13.9 en revisión**, basada en los archivos v13.2 entregados por el usuario. No se debe confundir el historial incorporado más abajo con la versión ejecutable actual.

El juego contiene 27 mapas (21 de campaña/ruta y 6 secretos), cuatro jefes, ocho especies de enemigos, tres dificultades, tres finales, co-op local, progreso guardado en el navegador, recuerdos narrativos, mejoras y personalización cosmética. La historia vigente sigue a Nara mientras espera en el hospital a que su hermano Tomás reciba atención tras una crisis que puso su vida en peligro. Su guía por el mundo interior es una manifestación de recuerdos compartidos, no el Tomás real. El relato aborda cuidado familiar, violencia doméstica implícita, enfermedad, agotamiento y conversación pendiente, sin atribuir la crisis a una causa única ni responsabilizar a Nara.

### Reglas de continuidad

- Nara permanece como está en la build: modelo, proporciones, hitbox, controles, animaciones y mecánicas no se modifican en la edición documental.
- La paleta usa colores sólidos, apagados pero legibles; no hay colores neón ni degradados.
- Las mecánicas base del personaje que se describen abajo se conservan. Las propuestas o referencias no se presentan como contenido implementado.
- El cambio visual v13.0 afecta las criaturas terrestres Brasita, Gotita, Ferrus, Ratico y Farolín. Los tres enemigos voladores Voltio, Pétalo y Hueso conservan el arte anterior.
- El jefe Espejo Roto cambia de flanco a distancia cercana, permanece vulnerable en calma y durante una recuperación visible de 72 frames; conserva los teletransportes señalizados y los clones.
- El nivel L19 fue reorganizado con suelo principal, cuatro saltos de dos tiles, cuatro checkpoints, barrera de Ira y desvío opcional de plataformas de Miedo.
- Los fragmentos se apoyan en plataformas existentes, agua, resortes o plataformas de Miedo. Los sprites decorativos de personajes/enemigos ya no usan el círculo de aura ni sombra de contacto; se preservan las señales visuales de ataque y la apariencia propia del hermano guía.
- Al cerrar un nivel se limpia el aviso superpuesto antes de abrir la cinemática narrativa. La ruta siguiente usa un grafo explícito; el orden de las tarjetas del menú no decide el avance.
- El co-op remoto es una prueba experimental de transporte de avatares, no una partida en red con autoridad compartida de combate.

### Ficha rápida

| Elemento | Estado de la build v13.0 |
|---|---|
| Plataforma | Navegador de escritorio; HTML, CSS, JavaScript y Canvas 2D |
| Inicio local | Abrir `index.html`; sin instalar dependencias |
| Mapas | 27: 21 campaña/ruta y 6 secretos |
| Protagonista | Nara; sus controles/mecánicas y modelo se conservan |
| Emociones | Ira, Calma, Miedo y Alegría |
| Enemigos | 8 especies: 5 terrestres y 3 voladoras |
| Jefes | Eco Menor, Guardián del Silencio, Espejo Roto y La Voz Original |
| Desenlaces | A, B y C, condicionados por rutas y secretos |
| Guardado | Automático en `localStorage` del navegador |
| Audio | 9 pistas MP3 y efectos/motivos con Web Audio |
| Cooperativo | Local; relay en línea experimental, con sincronización limitada |

## Qué juego es

El jugador recorre una estación fragmentada por recuerdos. Cambiar de emoción cambia la lectura del mundo: Ira rompe ciertos obstáculos y permite atacar con dash; Calma permite avanzar sobre el agua y aprovechar vapor; Miedo revela plataformas ocultas; Alegría habilita el doble salto y corrientes ascendentes. Los mapas presentan combinaciones y secuencias de esas reglas.

El relato evita explicar el distanciamiento familiar como un misterio con una única persona culpable. Nara y Tomás recuerdan de forma diferente los mismos años: ella leyó las ausencias como falta de cariño, mientras él se agotó cuidando a su madre y creyó que alejarse evitaría cargar a su hermana con más problemas. La historia trata el agotamiento, el cuidado, el dinero y la comunicación pendiente mediante escenas cotidianas y conversaciones; no diagnostica a los personajes ni promete que una llamada arregle todo.

## Cómo se ejecuta

1. Abre `index.html` en Chrome, Edge o Firefox.
2. Pulsa una tecla o haz clic una vez para que el navegador habilite el audio.
3. Selecciona **Nueva partida**, dificultad y nivel.
4. Usa **CONTROLES** para remapear teclas. El guardado se conserva en el navegador y perfil donde se jugó.

El modo principal no necesita servidor. También se puede servir como web estática. El relay WebSocket es opcional y solo se requiere para el prototipo de co-op remoto. Si se borra el almacenamiento local del sitio, se reinicia el progreso asociado a las claves `emoShift_v3_*`.

## Controles

| Tecla por defecto | Acción |
|---|---|
| `A` / `D` | Moverse a izquierda / derecha |
| `ESPACIO` | Saltar; Alegría permite un segundo salto |
| `SHIFT` | Dash; con Ira rompe barreras y golpea |
| `1` | Seleccionar Ira |
| `2` | Seleccionar Calma |
| `3` | Seleccionar Miedo |
| `4` | Seleccionar Alegría |
| `S` | Agacharse |
| `W` | Mirar arriba |
| `E` | Interactuar con objetos y carteles cercanos |
| `ESC` | Pausar / continuar / salir de la pantalla activa |
| `R` | Reaparecer en el último checkpoint |

P1 y P2 cuentan con mapeos configurables; la pantalla de controles indica los bindings efectivos. Las cinemáticas se avanzan con las teclas indicadas por la interfaz y se pueden saltar.

## Personaje y reglas de movimiento

Nara conserva los recursos y el motor del personaje de la versión: animaciones idle, run, jump, fall, dash, hurt, crouch, wall, lookup, interact y victory. El dibujo se hace mayor que la caja de colisión para leer mejor el pixel art; hitbox y proporciones físicas quedan separadas de la escala visual. El pelo cambia de tono según emoción y se quitó la sombra elíptica bajo el personaje. Vestuario y accesorios recolorean capas del aspecto existente.

La configuración física documentada usa aceleración horizontal, gravedad, velocidad máxima, fricción, salto variable, salto de pared, dash y buffer de entrada. El coyote time registrado es 7 frames y el buffer de salto es 8. El dash dura 10 frames y su cooldown base es 26 frames. El movimiento del personaje no depende de red ni del estado del cooperativo anterior: el modo local de dos jugadores se activa desde su opción explícita.

Mecánicas generales:

- **Salto variable:** mantener el botón extiende la subida; soltarlo corta el ascenso, excepto durante impulsos externos protegidos.
- **Coyote time y buffer:** toleran una pequeña ventana al dejar una plataforma y guardan brevemente una pulsación de salto anterior al aterrizaje.
- **Salto de pared:** permite despegar de una pared y recuperar posición.
- **Dash:** desplazamiento rápido; el vínculo con Ira rompe barreras y permite dañar criaturas/jefes en condiciones de vulnerabilidad.
- **Resorte:** detecta el contacto en la fila de los pies, lanza alrededor de seis tiles y recarga el doble salto de Alegría. Un bloqueo temporal evita que el salto variable recorte el impulso.
- **Válvula y vapor:** calienta la válvula con un dash de Ira y cambia a Calma para elevarse en la columna; el ascenso está limitado a seis tiles por impulso.
- **Checkpoint:** el farol registra un punto de reaparición.
- **Puerta de salida:** al completarla, Nara camina hacia la puerta, celebra su apertura y la transición conduce al recuerdo correspondiente.

La cámara, partículas, animación y render se dibujan en capas. Los textos de carteles y consejos enseñan los elementos cuando están cerca, en lugar de requerir una explicación externa.

## Emociones y mecánicas del mundo

| Emoción | Función de juego documentada | Uso visual/narrativo |
|---|---|---|
| Ira | Dash ofensivo; rompe barreras y activa válvulas calientes | Acentos cálidos/terracota; energía y confrontación |
| Calma | Superficie de agua y elevación por vapor | Pizarra, jade y tonos fríos; pausa/escucha |
| Miedo | Hace visibles o sólidas las plataformas ocultas | Lavanda mineral; aquello que se evita o apenas se distingue |
| Alegría | Doble salto y corrientes de viento ascendentes | Musgo y verde sobrio; juego, aire y posibilidad |

El mundo también incluye botones, compuertas, interruptores de emoción, cristales frágiles, pinchos, fragmentos, faroles y señales. La tabla de tiles del código es: `.` aire; `#` suelo; `B` barrera para dash; `H` plataforma oculta; `Y` cristal; `G` compuerta; `J` resorte; `O` botón; `Z` interruptor; `W` agua; `^` corriente de viento; `V` válvula/vapor; `X` pinchos; `F` fragmento; `C` checkpoint; `E` criatura; `T` farol/cartel; `P` aparición; `D` puerta.

## Niveles, rutas y progresión

Los mapas tienen cuadrícula de 120×18 tiles, con tiles de 28 px. El menú ordena los niveles para presentarlos, mientras `next` y `LEVEL_NEXT` describen los destinos reales. Las rutas pueden abrir un mapa opcional y luego converger. El registro de completado y los recuerdos vistos se guardan por separado: volver a completar un nivel puede volver a mostrar su escena aunque el recuerdo ya figure como visto.

### Campaña y rutas (21)

| ID | Nivel | Enfoque/nota de historia registrada |
|---|---|---|
| L1 | Andén Cero | El viaje comienza; primera estación y fragmentos iniciales. |
| L2 | Vías Olvidadas | Último tren de la noche; presenta resorte y su cartel de aprendizaje. |
| L3 | Eco Menor | Primer combate contra jefe y memoria del silencio protector. |
| L4 | Estación Marea | Aguas que recuerdan; introduce Calma/agua. |
| L5 | Cavernas Reflectantes | Bóveda de lluvia; tránsito por reflejos y memoria. |
| L6 | Guardián del Silencio | Jefe del mundo 2; cuidado y agotamiento. |
| L7 | Voltaje Nocturno | Archivo de cosas no dichas. |
| L8 | Pasillo Inverso | Reúne las cuatro emociones y prepara Espejo Roto. |
| L9 | Espejo Roto | Jefe de copias, flancos y vulnerabilidad en recuperación; permite ruta espejo. |
| L10 | Brisa Alta | Un respiro entre turnos; Alegría y corrientes. |
| L11 | Cumbre Tormentosa | Bifurca hacia clímax, ruta aérea o descenso. |
| L12 | La Voz Original | Jefe final; cierra la campaña y determina el desenlace. |
| L13 | Estación Espejo | Ruta de puzles espejo; regresa a Brisa Alta. |
| L14 | Vía del Cielo | Ruta aérea con resortes y corrientes; conduce al clímax. |
| L15 | Depósito de Agua | El agua que dormía; ruta opcional tras Guardián y cartel de válvula. |
| L16 | Jardines Colgantes | Donde el viento juega; vuelve a Cumbre Tormentosa. |
| L17 | Cámaras de Control | Acto 5: manipulación; recorrido hacia el Pasillo de los No Dicho. |
| L18 | Pasillo de los No Dicho | Acto 6: consecuencias; conecta de vuelta con Voltaje Nocturno. |
| L19 | Precipicio de Errores | Acto 9: descenso; rediseñado con apoyos y checkpoints, abre el epílogo. |
| L20 | Sala de Espera | Acto 10: lo que sí pudimos; memoria del cuidado cotidiano. |
| L21 | La llamada que sí llega | Acto 11: volver a escuchar; llega a La Voz Original. |

### Secretos (6)

| ID | Nivel | Acceso/resolución registrada |
|---|---|---|
| S1 | Habitación 0 | Se desbloquea tras completar seis niveles; retorno a L1. |
| S2 | Vacío Eterno | Secreto final; salida hacia L12. |
| S3 | Andén Negativo | Se desbloquea al vencer al Guardián; retorno a L1. |
| S4 | La Última Cinta | Gauntlet del hermano; ruta de regreso a L12, cierre de campaña. |
| S5 | Raíces del Prisma | Secreto de exploración vertical; accesible tras L9 y conduce a L9. |
| S6 | Hoyo Negro | Prueba de resistencia opcional con checkpoints; se desbloquea tras L12 y vuelve al mapa. No es el final de campaña. |

### Grafo de destinos

`L1→L2→L3→L4→L5→L6`; L6 conduce a L15 o L17, con L15→L7 y L17→L18→L7. Luego L7→L8→L9. L9 ofrece ruta hacia L10 o L13; L13→L10. L10 lleva a L11 o L16, y L16→L11. L11 permite L12, L14 o L19; L14→L12 y L19→L20→L21→L12. Los secretos vuelven a la campaña o terminan en su salida especial según la tabla anterior.

### Diseño y lectura de L19

L19 se planteó como una secuencia de tramos reconocibles: zonas de salto cortas, huecos de tres o cuatro tiles, repisas donde aterrizar, tres checkpoints y una barrera que se resuelve con dash. Los fragmentos centrales se alcanzan con salto normal; las plataformas ocultas de Miedo forman un desvío adicional. La documentación de la versión registra una auditoría de anclajes y colocación para evitar que personajes terrestres, objetos de suelo o puntos de aparición queden suspendidos o bajo el terreno. Los voladores se reservan a alturas alcanzables.

## Enemigos y jefes

### Criaturas

| Criatura | Movimiento/identidad |
|---|---|
| Brasita | Terrestre, brasa/crustáceo; patrulla y acelera. |
| Gotita | Terrestre, criatura acuática; movimiento pausado. |
| Ferrus | Terrestre, cuerpo pétreo/metálico; lento y resistente en apariencia. |
| Ratico | Terrestre, roedor veloz. |
| Farolín | Terrestre bajo, musgo y farol cálido; sustituye la silueta anterior del Vigía. |
| Voltio | Volador, chispa/polilla de bobinas. |
| Pétalo | Volador, criatura vegetal. |
| Hueso | Volador, polilla espectral con máscara. |

Las cinco especies terrestres usan PNG animados de `assets/enemies/ground_v13/` y quedan ancladas por los pies al suelo; los originales se conservan en `assets/enemies/full/`. Las tres voladoras mantienen arte/animación previa y se colocan dentro del alcance normal del salto o doble salto. Los hitboxes y la IA pertenecen a sus definiciones de especie: el cambio de arte no los altera. Los enemigos reciben daño conforme a las reglas de juego y no se define aquí ninguna inmunidad permanente. El eco fantasma de secretos es un efecto separado que sigue al jugador.

### Jefes

| Jefe | Mapa | Patrones / cómo leer el combate |
|---|---|---|
| Eco Menor | L3 | Tres fases: triple disparo dirigido, ráfaga radial y lluvia celeste. Busca las señales antes de atravesar el ataque y aprovecha recuperación. |
| Guardián del Silencio | L6 | Tres fases: golpe al suelo anunciado, embestida horizontal y pilares de silencio. No basa el combate en proyectiles. |
| Espejo Roto | L9 | Tres fases: copias y embestidas anunciadas, con cambios de flanco/teletransporte. Mantiene distancia, permanece en área visible y abre su núcleo durante recuperación; el dash de Ira debe conectar en esa ventana. |
| La Voz Original | L12 | Cuatro fases que combinan disparo, golpe de suelo, clones/teletransporte y mezcla de patrones. |

En la build documentada, el dash de Ira es el ataque principal contra jefes. Los avisos y recuperación dan el ritmo: evita atacar durante una animación activa; identifica la pausa visible para entrar y salir. El registro anterior del Espejo enumera 8 puntos de vida por fase; los valores ejecutables residen en `js/10_boss.js`.

## Historia y presentación

La historia completa, con personajes, actos, escenas, diálogos y los tres desenlaces, está reproducida íntegra en la sección «Archivo íntegro» bajo `docs/GUION_HISTORIA_COMPLETA.md`. Esta ficha ofrece su arco sin sustituir el guion:

1. Una grabación incompleta de Mamá y una cinta antigua llevan a Nara a la estación.
2. Los recuerdos presentan una casa convertida en horarios y obligaciones durante la enfermedad de Mamá.
3. Nara reconstruye cómo interpretó la marcha de Tomás como abandono; él recuerda turnos, hospital y miedo a ser otra carga.
4. La sala de espera preserva momentos de humor y cuidado junto a la fatiga y las cuentas.
5. Las voces del Eco y el Guardián expresan formas distintas de callar por protección o por cansancio; Espejo Roto y La Voz Original exponen versiones incompletas del mismo distanciamiento.
6. Nara localiza a Tomás y llama sin exigir una solución perfecta. Los finales muestran un reencuentro, una cinta adicional o una grabación nueva en familia.

### Cinemáticas v13.0

El prólogo se representa en un escenario ancho con Nara y Tomás juntos, tren, luces, teléfono, pasaje y cinta. Las conversaciones posteriores mantienen estación, tren en movimiento, reloj, banca, nota y casetera mientras cambian las poses según la persona que habla. Las intros de jefe ponen al personaje, al jefe y a los objetos en un mismo encuadre. Los recuerdos recuperan el andén y objetos cotidianos. La escena se redibuja durante el diálogo y conserva la opción de saltar. La duración de una línea de intro de jefe se calcula a partir de su longitud en el rango documentado de 2,2 a 4,5 segundos; diálogos principales avanzan por acción del jugador.

## Coleccionables, economía y progreso

Los fragmentos de memoria se recogen en los mapas y alimentan recuerdos, mejoras y elementos de personalización. La tienda de `js/06_game_state.js` / `js/29_shop.js` integra seis ramas de mejora: alcance de dash, doble salto, duración de caída lenta con Calma, radio de revelación de Miedo, salud máxima y cooldown de dash. Los niveles de mejora y costes quedan definidos en el catálogo del código y en la documentación histórica incluida al final; comprueba dicho catálogo antes de balancear o añadir una compra.

El juego también registra logros, niveles completados, finales, rutas, secretos, compras, accesorios y opciones. Los datos de partida se persisten localmente; limpiar datos del navegador borra esa copia. La tienda y guardarropa admiten outfits, bufandas, gorros y consumibles según el registro de compra. Las cifras divergentes de documentos antiguos se conservan como historial, no como garantía vigente.

Dificultades documentadas:

| Modo | Salud inicial | Velocidad enemiga | Descripción |
|---|---:|---:|---|
| Fácil | 5 | 0,7× | Exploración |
| Normal | 3 | 1,0× | Equilibrado |
| Difícil | 2 | 1,3× | Para expertos |

## Arte, sonido y accesibilidad

### Dirección visual

«Atlas de madrugada»: carbón, tierra, musgo, pizarra, terracota, jade, lavanda mineral y cobre cálido. Los colores son planos, sin neón ni degradados. Los materiales se separan con contorno, silueta, textura pixelada, apoyos y contraste de valor. Cada mundo modifica tierra, cielo, decoración y acento según el recuerdo sin dejar de pertenecer a la estación. Nara no se reemplaza ni se rediseña en esta edición.

El suelo procedural, el tren de fondo, puertas, botones, compuertas, faroles, bancos, cajas, plantas, cristales y fragmentos tienen dibujo en pixel art/RLE/PNG. Los sprites se escalan con interpolación de vecino más cercano cuando procede para conservar píxeles. Los bosses importados se organizan como cuadros PNG transparentes por estado; sus GIF fuente se guardan aparte y no se reproducen como una lámina animada única.

### Audio

`js/02_audio.js` alterna dos pistas HTMLAudio con crossfade documentado de 0,8 segundos para conservar compatibilidad con `file://`. Hay nueve MP3 en `assets/musica/`: menú, emociones, secretos, jefes, jefe final y cierre. Efectos de salto, dash, fragmento y jefe se sintetizan con Web Audio. También se nombran cuatro motivos sintetizados: «Puerta de andén», «Hilo de cinta», «Vapor ascendente» y «Lectura de cartel». Los títulos y créditos de las pistas están en las fuentes completas de referencias/audio al final.

### Opciones

La pantalla OPCIONES incluye volumen, sacudida de cámara, asistencia de salto, FPS y reducción de efectos, junto con opciones de depuración documentadas en el estado de juego. Las teclas se reasignan y las cinemáticas son saltables. La asistencia de salto y reducción de efectos ayudan a ajustar la presentación y el reto.

## Cooperativo

### Local

El modo local permite dos jugadores en la misma máquina mediante controles de P1/P2. El flag de co-op es temporal: iniciar una partida individual desde el menú desactiva P2; el modo cooperativo se habilita de manera explícita desde **CO-OP LOCAL**. El progreso se guarda localmente.

### En línea experimental

`server/relay.js` y `js/37_online_multiplayer.js` forman salas de dos avatares y retransmiten posición/apariencia aproximadamente a 20 Hz. En distintas redes se requiere hospedar el relay públicamente y exponerlo con TLS para conexión `wss://`. El anfitrión anuncia el nivel que sigue la otra máquina. La simulación de enemigos, objetos, daño, jefes y el progreso corre por separado en cada cliente: todavía no existe autoridad compartida ni guardado sincronizado. No debe confundirse con un modo en línea completo.

## Arquitectura y archivos

| Área | Archivos representativos | Responsabilidad |
|---|---|---|
| Arranque/configuración | `index.html`, `js/01_config.js`, `js/28_boot.js` | Canvas, constantes, dificultades y puesta en marcha. |
| Audio/controles | `js/02_audio.js`, `js/03_controls.js`, `js/18_input.js` | Música, efectos, mapeo de teclas e input. |
| Datos y sprites | `js/04_palettes.js`, `js/05_nara_data.js`, `js/05_world_data.js`, `js/05c2_sprite_engine.js`, `js/05c3_nara_png.js`, `js/05c4_enemy_png.js`, `js/05c_asset_sprites.js`, `js/05_sprites.js` | Paletas, animación, render de Nara, criaturas, mundo y prendas. |
| Niveles/estado | `js/05_levels.js`, `js/06_game_state.js`, `js/15_level_manager.js` | Mapas, progreso, guardado, puertas, completado y rutas. |
| Jugabilidad | `js/07_player.js`, `js/08_tiles.js`, `js/10_boss.js`, `js/26_multiplayer.js` | Física, colisiones, elementos, combate y co-op local. |
| Escena/render | `js/09_world_art.js`, `js/11_particles.js`, `js/12_camera.js`, `js/14_render.js`, `js/16_cinematics.js`, `js/30_memory_cinematics.js`, `js/34_boss_intro_cinematics.js`, `js/38_boss_animations.js` | Mundo, cámara, cuadros, diálogo, recuerdos e intros de jefe. |
| UI/progresión | `js/13_ui_helpers.js`, `js/20_screens.js`, `js/21_options.js`, `js/22_controls_remap.js`, `js/23_customize.js`, `js/24_achievements.js`, `js/25_upgrades.js`, `js/29_shop.js`, `js/33_inventory.js` | Pantallas, accesibilidad, interfaz, tienda e inventario. |
| Cliente/relay remoto | `js/27_ui_wireup.js`, `js/37_online_multiplayer.js`, `server/relay.js`, `server/README.md` | Sala remota prototipo y retransmisión. |

La arquitectura usa variables/objetos globales, entidades simples y un bucle `requestAnimationFrame`; el motor Canvas dibuja fondos, tren, tiles, props, coleccionables, criaturas, jefes, jugadores, partículas y HUD. `docs/COMO_FUNCIONA_EL_JUEGO.md` dentro del archivo integral detalla módulo a módulo y contiene la guía para modificar sistemas.

## Estado de revisión y límites conocidos

La nota de v13.0 registra: 428/428 archivos idénticos entre las bases v12.1 y v12.9; 28 PNG terrestres revisados como imágenes con transparencia; rutas y número de cuadros sin faltantes en ocho especies; comprobación sintáctica `node --check` de 46 módulos JS; simulación de precarga y render lógico en escenas del prólogo, intros, variantes de voz y recuerdos. Esa nota aclara que no se abrió una ventana interactiva del juego, por lo cual la presentación en navegador requería confirmación manual. Esta edición documental no vuelve a ejecutar el juego ni altera esa limitación.

Limitaciones conocidas del diseño/documentación actual:

- El co-op remoto no comparte estado autoritativo de combate, objetos o progreso.
- La lista de audio incluye nombres de pistas del proyecto cuyos títulos/créditos deben verificarse con los derechos del autor antes de distribuir comercialmente; el manual no afirma por sí solo el estado legal de cada MP3.
- Los documentos antiguos pueden contener cantidades previas de logros, ropa, mapas o reglas; el catálogo/código v13.0 es la fuente final para cifras ejecutables.
- La revisión v13.1 solo organiza documentación. No equivale a una certificación de calidad, compatibilidad o publicación.

## Archivo íntegro de todas las fuentes Markdown

Las siguientes secciones reproducen el contenido de **todas las fuentes Markdown que estaban en la carpeta v13.0 al consolidar este manual**, salvo este propio manual. Se conserva el texto fuente y se ajusta el nivel de encabezados para mantener una jerarquía legible. Los informes anteriores siguen siendo evidencia histórica: léelos con la fecha y versión que indican.

## Fuente: `assets/bosses/README.md`

### Sprites de jefes — v12.9

Los PNG de `eco-menor/`, `guardian/` y `la-voz-original/` son los activos que carga el juego. Cada GIF se decodificó a cuadros PNG con transparencia y manifiesto de tiempos; el navegador nunca reproduce los GIF originales. Las imágenes de `rotations/` provienen de las hojas de 8 direcciones suministradas para sus poses de reposo. Los GIF originales están archivados en `source_gifs/`; los ZIP originales que aportan las rotaciones están en `source_archives/`.

#### Clips y uso

- **Eco Menor**: `idle` (reposo), `attack` (ataque), `hurt` (golpe) y `defeat` (disolución final, una sola vez).
- **Guardián del Silencio**: `idle`, `prepare` (aviso), `charge` (embestida) y `attack` (golpe/salto). La animación se selecciona desde los estados que ya usa el jefe.
- **La Voz Original**: `idle`, `intro` (entrada de cinemática), `prepare` y `attack`.
- **Espejo Roto** no tenía nuevos sprites en la carpeta entregada; mantiene su sprite facetado existente y su ciclo de combate actual.

Las poses inactivas usan la rotación lateral que mira hacia Nara. Preparaciones, ataques, daño y disolución cambian de clip al entrar al estado correspondiente; los clips de acción no se repiten hasta que el jefe vuelva a entrar en ese estado. Si un PNG falta o falla, el juego conserva el sprite procedural como respaldo.

Los artes de concepto JPG no se copian al runtime: son referencias visuales, no cuadros animados.

---

## Fuente: `assets/enemies/full/LEEME.md`

### ASSETS — ENEMIGOS (v6)

> > Estado vigente: v13.0. Este documento conserva su valor histórico; los cambios actuales están en [ACTUALIZACION_v13.0.md](../../../docs/ACTUALIZACION_v13.0.md).

Frames reales recortados de los packs del autor y organizados por acción/tipo.
Cada carpeta contiene `frame_N.png` ya normalizados (mismo lienzo por animación).

| Carpeta | Fuente | Frames | Tamaño |
|---|---|---|---|
| murcielago | Bat_Fly.png | 4 | 19x21 |
| rata | Rat_Run.png | 6 | 19x15 |
| cangrejo | Crab_Run.png | 6 | 24x15 |
| golem | Golem_Armor_Run.png | 4 | 26x27 |
| craneo | Bones_SingleSkull_Fly.png | 4 | 19x13 |
| lobo | Canine_White_Run.png | 6 | 47x25 |
| lobo_oscuro | Canine_Black_Run.png | 6 | 47x25 |

En el juego se embeben como data-URLs en `js/05b_assets_data.js` para que
el HTML funcione sin servidor. Estas carpetas son la versión editable.

Fuentes: Enemy_Galore (Bat/Rat/Crab/Golem/Skull) y Winter Canines.
Ambos packs incluyen su archivo de licencia (uso libre en juegos).

Actualización v12.2: las paletas procedurales de Voltio y Pétalo ya cuentan con los colores de contorno usados por sus mapas. El Vigía y el modelo de Nara quedan fuera de este cambio. Dirección visual y fuentes: `docs/ACTUALIZACION_v12.2.md`.

---

## Fuente: `assets/enemies/ground_v13/LEEME.md`

### Criaturas terrestres · v13.0

Secuencias PNG adaptadas de los cuadros completos que ya vivían en `assets/enemies/full/` y que el juego aún no cargaba. Se conservaron los voladores y el selector de IA/hitboxes.

| Especie | Secuencia fuente | Adaptación | Cuadros |
|---|---|---|---:|
| Brasita | `cangrejo` | Caparazón terracota y cresta de brasa | 6 |
| Gotita | `lobo` | Gama de agua en azul pizarra y jade gris | 6 |
| Ferrus | `golem` | Metal y piedra con acentos de cobre | 4 |
| Ratico | `rata` | Silueta pequeña de rata, paleta cálida legible | 6 |
| Farolín | `lobo_oscuro` | Musgo y farol de andén integrado en el lomo | 6 |

Los archivos fuente no se sobrescribieron. El runtime escala con pixel-art sin suavizado y usa el mismo punto de apoyo/hitbox anterior; la vista y las animaciones de los enemigos voladores permanecen igual.

---

## Fuente: `CAMBIOS_V9.1.md`

### EMO-SHIFT TRAVEL v9.1 — Lista de cambios

> > Estado vigente: v13.0. Este documento conserva su valor histórico; los cambios actuales están en [ACTUALIZACION_v13.0.md](docs/ACTUALIZACION_v13.0.md).

#### Arreglos solicitados

##### Personaje (animación frame-by-frame desde los GIFs)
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

##### Música real (Musica.zip)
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

##### Bosses que no atacaban (bug CRÍTICO)
- En 10_boss.js el `Boss.attackTimer` se inicializaba a 90 pero
  NUNCA se decrementaba, así que el jefe se quedaba en 'idle'
  indefinidamente y jamás llamaba a `chooseAttack()`.
- FIX: añadido `if(Boss.state === 'idle' && Boss.attackTimer > 0)
  Boss.attackTimer--;` al inicio de updateBoss(). Ahora los 4 jefes
  (Eco Menor, Guardián del Silencio, Espejo Roto, La Voz Original)
  disparan/embisten/teletransportan/clonan según su fase.

##### Objetos que no funcionaban
- Verificados: resortes (J), botones (O), compuertas (G),
  interruptores de emoción (Z), cristales frágiles (Y), válvulas
  (V) con vapor, agua (W), plataformas ocultas (H), corrientes
  de viento (^). Todos disparan su lógica correctamente.
- El resorte (J) ahora dispara con `noCut=34` para que el impulso
  NO se recorte al soltar el salto (sube los ~6 tiles completos).
- El botón (O) abre TODAS las compuertas (G) del nivel al pisarlo.
- El interruptor (Z) cicla a la siguiente emoción (ira→calma→
  miedo→alegria).

##### Tamaño de la ventana
- El canvas interno sigue siendo 960×540 (no se toca la matemática
  del motor). Pero el #gameContainer se escala con
  `transform:scale(s)` calculado por JS (ver js/28_boot.js →
  `resizeGame()`), donde `s = min(viewportW/960, viewportH/540)`.
- Así, sin importar el tamaño del monitor o la ventana del chat,
  TODO el juego queda a la vista y es legible. En pantallas grandes
  se ve a 1.0x; en ventanas pequeñas se reduce proporcionalmente.
- Responde a `resize` y `orientationchange`.

#### Cómo arrancar
1. Descomprime el zip.
2. Abre `index.html` en tu navegador (doble-clic o
   `python3 -m http.server` para servirlo).
3. Pulsa JUGAR → elige dificultad → selecciona nivel.

#### Actualización del proyecto · v12.2 · 27-10-2026

Este documento mantiene su registro histórico. La versión vigente es v12.9: consulta [docs/ACTUALIZACION_v12.9.md](docs/ACTUALIZACION_v12.9.md) y el [guion de historia](docs/GUION_HISTORIA_COMPLETA.md) para el contenido actual.

---

## Fuente: `CHANGELOG.md`

### CHANGELOG — EMO-SHIFT TRAVEL

#### v13.0 (La estación en movimiento)

- Integradas y adaptadas las secuencias completas de cinco enemigos terrestres
  desde los PNG de `assets/enemies/full/`, que antes no llegaban al render.
  Brasita, Gotita, Ferrus, Ratico y Farolín usan animaciones de 4–6 cuadros;
  se preservan hitboxes, IA, anclaje al suelo y reglas de combate. Los voladores
  mantienen su arte y animación.
- El prólogo ahora se dibuja a doble resolución, se anima durante cada diálogo
  y muestra a Nara y Tomás actuando con el pasaje, el teléfono y la cinta.
- Intros de jefes y recuerdos usan planos anchos con andén, tren, banca,
  reloj, notas y objetos vinculados a cada conversación. Los personajes cambian
  de pose según quién habla y el diálogo no tapa la acción.
- Se compararon v12.1 y v12.9: 428 archivos y 428 hashes idénticos. La v12.9
  fue la base única; no hizo falta mezclar copias divergentes.
- Se documentan las referencias de ritmo conversacional de Oxenfree y la
  narración visual de GRIS, sin copiar arte, música ni textos de esos juegos.

#### v12.9 (Voces que vuelven)

- Se incorporaron los sprites enviados de Eco Menor, Guardián del Silencio y
  La Voz Original: poses de ocho direcciones y clips PNG separados por estado.
  Los GIF quedan archivados como fuente y el juego no los reproduce directamente.
- Los clips de aviso, ataque, daño, entrada y disolución se activan desde el
  estado correspondiente; las acciones no se repiten fuera de su turno.
- Intro de jefes con casetera animada, diálogo temporizado por longitud y
  retratos/poses actualizados; se reescribieron los intercambios para reconocer
  agotamiento, miedo, interpretaciones erróneas y la decisión de escucharse.
- Interfaz, mundo y cinemáticas usan colores planos más claros; se eliminaron
  los degradados y el cian neón de la vista previa.
- Carteles interactivos enseñan el resorte y la columna de vapor junto a ellos.
- Nuevos motivos sonoros sintetizados y originales: «Puerta de andén»,
  «Hilo de cinta», «Vapor ascendente» y «Lectura de cartel».
- Documentación técnica, guion, guía de arte y especificación de Unity
  actualizados; se añaden referencias de escucha empática y carga de cuidados.

#### v12.8 (La llamada que sí llega)

- Guion narrativo completo con cuidado familiar, presión económica, agotamiento,
  distancia entre hermanos y una reconexión que no promete borrar el pasado.
- Dos capítulos de epílogo se integran al grafo (L19 → L20 → L21 → L12), con
  recuerdos y progresión retroactiva para partidas que ya completaron L19.
- El pelo de Nara toma la paleta de la emoción activa. Se conserva su modelo,
  hitbox, animaciones y controles; la sombra de contacto del jugador se elimina.
- El vapor de caldera puede elevar al jugador hasta seis tiles desde el impulso,
  para encadenar ascensos sin subir indefinidamente.
- Espejo Roto mantiene distancia, no acepta golpes al teletransportarse ni fuera
  de su recuperación, y muestra un ritmo de ataque y castigo más legible.
- La notificación de nivel completado se limpia al comenzar la cinemática.
- Auditoría de 27 mapas: L14 y L15 corrigen ubicaciones sin apoyo y los
  enemigos aéreos demasiado altos de S2, S3 y S6 se reubican junto a repisas.
- Variantes terrestres asignadas a los enemigos nuevos para que aparezcan
  sobre suelo real en vez de usar el eco flotante por defecto.
- Añadido relay Node/WebSocket y lobby por código para sincronizar avatares entre
  dos PCs. Requiere desplegar el servidor accesible; enemigos y progreso aún no
  son autoritativos ni compartidos.
- Actualizados guion, documentación técnica, referencias y especificación Unity.

#### v12.7 (Reflejos y sesión limpia)

- Al volver al menú principal se cierra la sesión local co-op, se desactiva
  P2 y se oculta su HUD. El botón JUGAR también inicia explícitamente en
  modo individual; CO-OP LOCAL vuelve a activarlo de forma intencional.
- Redibujados Eco Menor, Espejo Roto, los ecos de Voltio del nivel del Eco y
  Hueso del Espejo, con máscaras, siluetas y detalles pixel-art propios.
- Los clones de Espejo Roto usan una criatura facetada original en vez de
  reutilizar la silueta simple del jugador. Se conservan sus embestidas,
  tiempos, colisiones y posibilidad de destruirlos con dash.
- Nara, sus sprites, controles y física no se modifican.


#### v12.6 (Atlas de madrugada)

- Rediseñados L2, L5, L7 y L10 con cuatro lecturas de recorrido: techos de
  vagones escalonados, bóveda de cisterna, puentes ocultos cortos y jardines
  en terrazas con columnas de corriente.
- L7 conserva el camino oculto de Miedo, con cruces breves y apoyos sólidos
  para enemigos y objetos. El grafo de avance y las condiciones de salida se
  mantienen.
- Cambiada la paleta de UI y escenario a azul tinta, cobre apagado, lavanda
  ceniza, jade gris y marfil cálido. Sin tonos neón.
- La paleta ambiental de cielo, parallax y suelo se separa de los colores de
  Nara; su arte, controles, física y mecánicas permanecen intactos.
- Actualizados subtítulos e intros de los nuevos recorridos con detalles
  cotidianos de turnos de cuidado, viajes tarde y mensajes aplazados.


#### v12.5 (Estación de memoria)

- Unificada la interfaz en una paleta mate de carbón, latón envejecido,
  musgo, madera, terracota y marfil; retirados los acentos cian/violeta
  intensos, los gradientes rosa/cian y las sombras luminosas de neón.
- Atenuados los destellos de jefes, los fragmentos orbitantes y el polvo de
  cinemáticas para conservar siluetas legibles sin halos que las oculten.
- Suavizados los brillos más blancos y saturados de sprites enemigos y jefes;
  se mantienen sus formas, patrones, colisiones y comportamiento.
- Nara, su arte, sus animaciones, controles, física y mecánicas permanecen
  intactos. Los cambios de esta versión son de presentación.


#### v12.4 (Farolín y rutas aterrizadas)

- Reemplazada la criatura humanoide Vigía por Farolín, una criatura terrestre
  original de andén; el arte antiguo deja de participar en el juego.
- Corregido el anclaje de PNGs terrestres para apoyar los pies sobre la baldosa.
- Reubicados enemigos voladores de L6, L7 y L8 dentro de una distancia de salto
  alcanzable, y el Farolín de L14 sobre una plataforma.
- Auditoría estática de los 25 niveles: los siete NPCs tienen suelo y los 88
  enemigos registrados cuentan con apoyo o quedan al alcance de un salto.
- Normalizadas 45 filas irregulares para que los mapas conserven su ancho de
  120 tiles.
- Reubicadas válvulas que estaban suspendidas, junto con los faroles y
  checkpoints colocados sobre huecos.
- Se conserva intacto el modelo, los sprites y el movimiento de Nara.

#### v12.3 (Espejo Roto, L19 y presentación)

- Quitadas las líneas horizontales del fondo de recuerdo que parecían una barra.
- Corregido el anclaje visual de enemigos terrestres; se amplían los canvas de
  sprites cuando las filas superan el marco para evitar recortes.
- Espejo Roto alterna clon y cambio de flanco cercano, con ataques previsibles,
  ventanas de dash y 8 HP por fase. Se eliminó el gran brillo diagonal del sprite.
- Rediseñado L19 en tramos cortos con tres checkpoints y seis fragmentos a una
  altura alcanzable con salto normal; H es solo una ruta adicional.
- Nara, su módulo de movimiento y sus sprites no se modificaron.
- Revisión estática realizada; no se ejecutaron pruebas automatizadas ni partida.

#### v12.2 (flujo de finalización)

- Corregido el bloqueo al completar un nivel: `completeLevel()` referenciaba
  una variable inexistente y la excepción impedía mostrar la cinemática final
  o volver a una pantalla de menú.
- Añadida protección contra dobles finalizaciones durante la animación de
  salida para evitar recompensas y transiciones duplicadas.
- El botón de abandonar desde pausa vuelve ahora al menú principal, igual que
  indica su etiqueta.

#### v9.3 (correcciones de la guía de auditoría específica)

##### Personaje (Sección 1)

- **FIX CRÍTICO recursión en motor PNG**: `drawNara` se había
  redeclarado en `05c3_nara_png.js` después de guardarla en
  `_originalDrawNaraRLE`. Por hoisting de JS, el alias acababa
  apuntando a la nueva función PNG → cuando un PNG no cargaba, el
  fallback se llamaba a sí mismo (recursión infinita). Arreglado:
  la función RLE ahora se llama `drawNaraRLE` (nombre exclusivo)
  y el alias apunta a ella, no a `drawNara`.

- **Spawn P2 separado de P1 en co-op**: `spawnPlayerAtLevelStart`
  ahora busca una posición adyacente libre (con suelo y sin
  obstáculos) para P2 cuando `Game.coopMode && p.isP2`. Antes, P1
  y P2 leían el mismo tile `P` y se dibujaban uno encima.

- **P2 visualmente distinguible**: añadido aro cian alrededor de
  P2 (motor PNG no aplica P2_LOOK). El aro sigue al personaje.

- **Gorros alineados con motor PNG**: `drawHat` ahora recibe
  `frameW` y `baseline` como parámetros opcionales. El motor PNG
  pasa sus métricas (48×48, baseline 38); el motor RLE usa las
  suyas (40×36, baseline 34). El gorro se dibuja ANTES de
  `ctx.restore()` para que comparta alpha y transformaciones.

##### Selección de niveles (Sección 2)

- **Pantalla arranca arriba**: `#levelSelect` ahora usa
  `justify-content: flex-start` con `overflow-y: auto` en vez de
  centrado vertical. Antes, al haber 20+ tarjetas, el inicio de
  la lista quedaba recortado.

- **Reset de scroll al abrir**: `showLevelSelect()` fuerza
  `scrollTop = 0` (al abrir y tras un `requestAnimationFrame`)
  para que al reabrir la pantalla no se quede en una posición vieja.

- **Numeración por CLAVE real**: las tarjetas ahora muestran el
  número extraído de la clave (`L1` → `01`, `L15` → `15`), no el
  índice del objeto. Antes, como las claves no están en orden
  numérico estricto (L15 aparece antes que L7), los números
  parecían desordenados.

- **Jefes no clasificados como rutas**: la agrupación por
  sección ahora usa `lvl.isRoute` (campo explícito) en vez de
  `lvl.next` (que también lo tienen los jefes que desbloquean
  bifurcaciones, lo que los clasificaba erróneamente como
  "RUTAS ALTERNATIVAS"). Añadido `isRoute: true` a L13 y L14.

##### Personalización (Sección 3)

- **Personalización funcional con motor RLE**: al arreglar el
  fallback PNG, el motor RLE (`drawNaraRLE`) vuelve a estar
  disponible para recolorear outfit/scarf/hat. La vista previa y
  el juego usan el mismo motor.

##### Respawn cooperativo (Sección 4)

- **Checkpoint compartido en co-op**: al activar un checkpoint,
  se actualizan AMBOS jugadores (no solo el que lo toca). Antes,
  P2 podía conservar el spawn inicial mientras P1 avanzaba.

- **Respawn cerca del compañero**: `findRespawnNearPartner(p, other)`
  busca una posición segura (sin paredes, con suelo, sin pinchos,
  sin overlap) a un lado o un tile arriba del compañero vivo.

- **coopWipe flag**: nuevo estado `Game.coopWipe`. Se activa cuando
  AMBOS mueren. Mientras esté activo, los respawns usan el
  checkpoint compartido en vez de seguir al compañero (evita que
  el primero que revive "llame" al segundo a una posición donde
  el compañero sigue muerto). Se limpia cuando ambos están vivos.

- **Sin Game Over en co-op wipe**: la regla co-op es volver al
  checkpoint compartido, no mostrar Game Over. Game Over solo en
  single-player.

- **Separación post-respawn**: si ambos mueren y reviven
  secuencialmente, el segundo usa `findRespawnNearPartner` para
  no quedar encima del primero.

##### Poderes (Sección 5)

- **revealRadius IMPLEMENTADO**: la mejora "Visión ampliada"
  ahora tiene efecto real. En miedo, las plataformas ocultas (H)
  solo se revelan dentro de un radio del jugador. Sin mejora:
  radio de 4 tiles (~112px). Nivel 1: 8 tiles. Nivel 2: 14 tiles.
  Pulso visual en el borde del radio cuando la mejora está activa.
  Antes, todos los H se revelaban globalmente en miedo, lo que
  hacía la mejora inútil.

##### Paleta (Sección 6)

- **Aplicada Paleta_Emo.zip (palette.png)** a CSS (`styles.css`)
  y al mundo (`EMOTION_INFO` en `01_config.js`). Los 8 colores
  principales de la identidad del juego:
  - Amarillo lima #DFE05C → acento primario, Alegría, fragmentos
  - Verde bosque #10422B → Calma, vegetación
  - Vino #5D1034 → Miedo, fondos misteriosos
  - Borgoña osc. #511410 → Ira, sombras
  - Naranja #EB5A2F → Ira (acento), daño, avisos
  - Crema #FAE9E1 → texto principal
  - Malva #D8BADA → acento secundario, Miedo (clásico)
  - Rosa pálido #EFB1D1 → secretos, recompensas, glow de Miedo

#### v9.2 (auditoría general)

- Bucle con paso fijo (60 ticks/s a 30/60/120 FPS).
- Co-op: cámara compartida, puerta requiere ambos, muerte individual → respawn.
- Persistencia robusta: SAVE_VERSION=2, validación, migración.
- Controles con event.code + detección de conflictos.
- Teclas pegadas limpiadas en blur/visibilitychange.
- Ventana por aspect-ratio (sin transform:scale).
- reduceFx realmente reduce partículas (pool de 300).
- Modo depuración con hitbox/velocidad/estado.
- Cancelación de transiciones pendientes.
- Audio sin solapamientos (crossfade cancelado).

#### v9.1 (entrega inicial)

- Personaje con GIFs reales (PNG) en vez de RLE.
- Run a 8 fps (suave, no titila). Walk = run a ½ velocidad.
- Crouch: 3 frames + congelado en último frame mientras ↓.
- Boss.attackTimer decrementa (jefes atacan).
- Música: 9 MP3 nuevos del autor.

#### v9.4 (extracto selectivo de guía externa)

Aplicado solo lo útil de la guía externa (lo demás descartado por
falta de assets o por ya estar resuelto en v9.3):

##### Personaje estable al respirar
- **Compensación horizontal por frame (IDLE)**: los 4 PNG de
  `idle_east/west` tienen encuadres ligeramente distintos (el
  personaje está ±1-2px desplazado en algunos frames). Sin
  compensación, el personaje "tiembla" horizontalmente al ciclo
  de respirar. Añadido `frameHOffsets` en `NARA_PNG` con offsets
  calculados como `avg_center - frame_center`. Aplicado solo a
  animaciones con `src='idle'` (run/jump mantienen su movimiento
  natural de la pose).
  - East centers: 23, 22, 21.5, 22.5 → offsets: -0.75, +0.25, +0.75, -0.25
  - West centers: 24, 25, 25, 25    → offsets: +0.75, -0.25, -0.25, -0.25

- **Eliminado bob vertical de 1px en idle**: el `fx.bob` aplicaba
  `Math.sin(animTime*0.05) > 0.55 ? 1 : 0` — un movimiento vertical
  artificial de 1px cada ~2s. La respiración ya está en los 4
  frames del GIF; el bob extra rompía la sensación de "anclado".
  Ahora `bob: 0` siempre. Verificado con VLM: "no wobble, no jitter".

##### Cinemática determinista
- **Partículas del retrato sin Math.random por frame**: en
  `drawCinemaPortrait` se usaba `0.10 + Math.random()*0.25` para
  el alpha de cada mota. Como `renderCinematicFrame` se llama cada
  6 frames, las motas recalculaban su alpha y titilaban. Ahora el
  alpha es determinista por índice: `0.10 + (Math.sin(i*0.7)*0.5+0.5)*0.25`.
  Verificado: los valores RGBA de las motas son IDÉNTICOS entre
  renders sucesivos.

##### Descartado (no aplicable a este codebase)
- Frames de `Idle_crouching` y `Idle_falling-back-death`: los GIFs
  no están en personaje.zip. Crouch ya usa jump frames 0-2; hurt
  usa jump frame 7. Para añadir animaciones dedicadas necesitaría
  los GIFs originales.
- Fase de "recuperación de recuerdo" al salir por la puerta:
  requiere arte adicional para el efecto central con el nombre del
  recuerdo. La secuencia de salida actual (walk → open → absorb →
  fade) ya cubre la transición.

#### v9.5 (comportamientos solicitados por el usuario)

##### Personaje — comportamientos explícitos

- **IDLE = ESTÁTICO**: el usuario pidió "idle = estático" (sin
  respiración). Cambiado `idle` en `NARA_PNG.anims` a
  `fps=1, n=1, loop=false` → siempre frame 0, sin ciclo. Los 4
  frames del GIF siguen disponibles para lookup/interact.
- **WALK/RUN = solo lateral**: verificado que el GIF `run` no
  tiene bob vertical (los 8 frames tienen el mismo bounding box
  vertical y=9-38, height=30). La animación es 100% lateral.
- **JUMP mientras corre → vuelve a WALK al aterrizar**: el state
  machine ya funcionaba así (jump→fall→run al grounded=true). El
  usuario pedía "si toca el suelo entonces es el de caminar" →
  confirmado en runtime.
- **DASH da igual**: dash usa run sprites con tilt, no se cambió.

##### FIX CRÍTICO: crouch se hundía 10px bajo el suelo

- **Bug**: en `05c3_nara_png.js` y `05c2_sprite_engine.js`, el
  cálculo de `footY` usaba SIEMPRE `NARA_HITBOX_H` (26 = altura
  de pie). Al agacharse, `p.h` pasa a `CFG.CROUCH_H` (16), pero
  el render seguía calculando `footY = y + 26*scale`, así que los
  pies del sprite se dibujaban 10px POR DEBAJO de la línea del
  suelo (los pies se hundían bajo la hierba).
- **Fix**: ahora se usa `hitH = (state === 'crouch') ? CROUCH_H
  : NARA_HITBOX_H`. Cuando está agachado, `footY = y + 16*scale`
  = la línea real del suelo (p.y + p.h con p.h=16). Verificado:
  `feet_y = 393` al agacharse = `feet_y` al estar de pie.
  VLM confirmó: "feet are on top of the green grass line, not
  sinking below the ground".

#### v9.6 (tiendas, enemigos PNG, IA)

##### Tiendas (máquinas expendedoras) — NUEVO SISTEMA COMPLETO

- **Tile 'M' (máquina expendedora)**: nuevo tipo de tile renderizado
  con el sprite 'vending' (ya existía en WORLD_DATA pero no se usaba).
  Indicador "E" pulsante cuando el jugador está cerca.
- **SHOP_ITEMS centralizado** (en `06_game_state.js`): catálogo de
  14 items en 3 categorías:
  - **Mejoras** (6): suben nivel de UPGRADES existentes (dashRange,
    cooldown, doubleJump, slowFall, revealRadius, maxHp). Respetan
    maxLevel de UPGRADES.
  - **Consumibles** (3): poción (cura vida, tecla P), escudo (absorbe
    1 golpe), vida extra (revive al morir). Se guardan en
    Game.inventory.
  - **Cosméticos** (5): desbloquean bufandas/gorros/atuendos en
    unlockedAccessories (oneTime=true, no se pueden volver a comprar).
- **Overlay #shopScreen + 29_shop.js**: pausa el juego (state='shop'),
  muestra tarjetas con nombre/descripción/precio/nivel actual, filtra
  por estado (comprable / no asequible / ya comprado / al máximo),
  botón de cierre, cierra con E o ESC.
- **Distribución centralizada** (configuración en `add_shops.py`):
  - L5 (CAVERNAS REFLECTANTES): M en col 87
  - L7 (VOLTAJE NOCTURNO): M en col 75
  - L10 (BRISA ALTA): M en col 60
  - L13 (ESTACIÓN ESPEJO): M en col 73
  - L16 (JARDINES COLGANTES): M en col 60
  - **L1, L2, L3, L4: SIN tiendas** (regla 1 respetada)
  - **Separación mínima 2 niveles** entre tiendas (regla 3 respetada)
  - **Sin tiendas en jefes** (L3, L6, L9, L12)
- **Persistencia**: SAVE_VERSION bumped a 3. Inventario + purchasedItems
  añadidos al blob. Validación al cargar (tipos + rangos). Migración
  legacy automática.
- **Co-op**: solo P1 abre la tienda (evita doble-apertura). El
  descuento de puntos se hace UNA vez. AMBOS jugadores ven el efecto
  (escudo/vida extra protegen a cualquiera).
- **Anti-doble-compra**: interactCooldown en 07_player evita reabrir
  la tienda cada frame; oneTime en cosméticos; maxLevel en upgrades;
  já desbloqueado en cosméticos.

##### Enemigos con sprites PNG reales

- **Mapeo SPECIES → carpeta PNG** (en `05c4_enemy_png.js`):
  - brasita → brasita (3 frames, 22x24)
  - gotita → gotita (3 frames, 24x18)
  - voltio → voltio (3 frames, 22x20)
  - petalo → cefiro (3 frames, 26x20)
  - ferrus → golemita (3 frames, 26x28)
  - hueso → sombrita (3 frames, 22x24)
  - ratico → (sin PNG directo; usa RLE fallback)
- **drawEnemyCreature** actualizado: intenta PRIMERO el PNG, si no
  está disponible cae al RLE de WORLD_DATA (NO usa placeholders
  genéricos).
- Assets copiados a `assets/enemies/` (6 carpetas con 3 frames cada una
  + set completo `enemigos/full/` con 7 enemigos de 4-6 frames).

##### Objetos del juego (assets nuevos integrados)

- 23 objetos PNG copiados a `assets/objects/`: brújula, cerezas,
  cofre, corazón, corona, diamante, espina, estrella, farol, flor,
  gafas, hoja, libro, llave, moneda, poción, raíz, rubíes, trébol,
  tronco, trueno, vela, fragmento, puerta, eco, checkpoint, etc.
- Disponibles para futura integración como iconos de tienda o
  objetos de nivel.

##### Pruebas realizadas (todas superadas)

- ✅ L1, L2, L3, L4 SIN máquinas expendedoras (count=0)
- ✅ L5, L7, L10, L13, L16 CON 1 máquina expendedora cada uno
- ✅ L3, L6, L9, L12 (jefes) SIN tiendas
- ✅ Abrir tienda con E junto a máquina
- ✅ Comprar mejora (up_dashRange: 500→420 pts, level 0→1)
- ✅ Comprar consumible (c_potion: 420→390 pts, inventory.potion 0→1)
- ✅ Compra inválida (puntos insuficientes) retorna false
- ✅ Compra oneTime (cos_hat_flower): primera OK, segunda bloqueada
- ✅ Compra upgrade al máximo (up_maxHp ×4: 3 compras OK, 4ª bloqueada)
- ✅ Cerrar tienda con ESC o E (state: shop → playing)
- ✅ Persistencia tras reload: memoryPoints, upgrades, inventory,
  purchasedItems todos restaurados
- ✅ Enemigo brasita en L2 renderiza con PNG (22x24, 3 frames)
- ✅ Sintaxis JS válida en todos los módulos

##### Funciones pendientes (no implementadas en v9.6)

- **Mejora de IA de enemigos**: los enemigos siguen con su patrulla
  senoidal original. No se ha añadido detección/seguimiento del
  jugador. La patrulla actual es estable y no se rompe.
- **Rediseño visual completo de mapas**: la paleta Emo (v9.3) ya está
  aplicada a CSS y EMOTION_INFO. No se han modificado las geometrías
  de los niveles (mantener la estabilidad).
- **Consumible "vida extra" y "escudo"**: ya están integrados en
  damagePlayer/killPlayer (consumo automático), pero no se han
  añadido a la HUD como iconos visibles.

#### v12.2 — La cinta incompleta (27-10-2026)

- El menú tiene un orden estable independiente del grafo de desbloqueo.
- Eliminado el fallback que avanzaba usando el orden de declaración de `LEVELS`; conectadas las ramas L6–L15/L17–L18–L7, L10–L11/L16 y L11–L12/L14/L19.
- Las escenas narrativas de cierre se reproducen también en repeticiones aunque el recuerdo ya esté registrado.
- Ampliados el prólogo y los recuerdos con situaciones de cuidado, dinero, agotamiento y comunicación familiar.
- Los recuerdos muestran escenarios de estación y sprites de jefe existentes; corregidas claves de paleta de Voltio y Pétalo.
- Nara y su módulo de movimiento no se modificaron.
- Actualizadas las guías técnicas, dirección de arte y especificación Unity; añadido `docs/ACTUALIZACION_v12.2.md` como referencia actual.



#### v13.1 — Manual completo unificado (2026-10-28)

- Se consolidaron las 27 fuentes Markdown de la distribución en `MANUAL_COMPLETO_DEL_JUEGO.md`, con una ficha de estado vigente y el archivo completo de documentos históricos.
- Se actualizó el README para dirigir a la referencia única y aclarar que v13.1 es una revisión documental del juego v13.0.
- No cambia el código, los recursos, el personaje principal, las mecánicas ni la versión ejecutable.

---

## Fuente: `COMO_FUNCIONA_EL_JUEGO.md`

### EMO-SHIFT TRAVEL — Cómo funciona el juego (documento técnico v13.0)

> **Actualizado para la v13.0 "La estación en movimiento"**: jefe sprites organizados en clips PNG
> con estados de acción y vistas direccionales, carteles interactivos, paleta plana,
> personaje con tinte capilar por emoción, 27 mapas definidos,
> música MP3 real con crossfade, 4 jefes con mecánicas únicas, interfaz con
> la dirección visual mate de estación y código modular comentado.
> Este documento explica CADA sistema por separado con el módulo `js/NN_*.js`
> donde vive el código.

**Grillo Studio × Clarity Studio's** · Creador: Jhon Didier Urbano Hernandez
Documento de apoyo a la entrega · Electiva Diseño de Video Juego · 2026

---


##### Presentación narrativa y enemigos terrestres v13.0

El prólogo usa el canvas `storyCanvas` a doble resolución y se vuelve a dibujar durante la escena para animar el tren, las luces, la cinta y las poses de Nara y Tomás. Los diálogos posteriores actualizan un escenario ancho reutilizable, en vez de recrear un retrato aislado en cada cuadro. Las intros de jefes sitúan a Nara, al jefe y sus objetos en el mismo espacio. La cinemática de recuerdo añade tren y utilería de la escena.

`js/05c4_enemy_png.js` carga los PNG terrestres de `assets/enemies/ground_v13/`; `js/36_enemy_sprites.js` deja que esas secuencias lleguen al cargador. Los voladores continúan con los sprites previos. No cambian hitboxes, IA, movimiento, daño ni reglas del jugador.
#### 1. Resumen

EMO-SHIFT TRAVEL es un plataformero 2D de acción y puzles construido en
HTML5 + Canvas 2D; el modo base no instala dependencias, y el relay remoto
opcional usa Node.js y `ws`. Su mecánica central es el
**cambio de emoción en tiempo real**: Ira (dash destructivo), Calma (flotar
sobre agua y vapor), Miedo (plataformas ocultas y sigilo) y Alegría (doble
salto y corrientes de viento) modifican la física del personaje, las reglas
del nivel y los colores del mundo. La combinación de emociones en secuencia
(Resonancia Emocional) transforma el escenario: calentar una válvula con
Ira y flotar en su vapor con Calma, por ejemplo.

El juego incluye **27 mapas** (21 de campaña y rutas + 6 secretos), **4
jefes** con mecánicas propias, economía con puntos de
memoria, tienda de mejoras, guardarropa con 21 prendas, 27 logros, tres
dificultades, co-op local a dos jugadores, 3 finales narrativos y guardado
automático en `localStorage`. La **música son los 9 MP3 reales** del autor
(`assets/musica/`) con crossfade; los efectos de sonido se sintetizan en
tiempo real con Web Audio.

#### 2. Cómo ejecutar

1. Doble clic en `index.html` (o servir la carpeta con cualquier servidor
   estático). En `file://` todo funciona: los sprites están embebidos como
   datos RLE y la música se carga con `<audio>` (no usa `fetch`, que los
   navegadores bloquean en archivos locales).
2. El audio se desbloquea con el primer clic/tecla (`Audio.init()` →
   `Music.unlock()`), requisito de autoplay de los navegadores.
3. El progreso se guarda solo (`emoShift_v3_*` en localStorage).

#### 3. Arquitectura modular

| # | Archivo | Responsabilidad |
|---|---------|-----------------|
| 01 | `01_config.js` | Constantes de física (`CFG`), colores por emoción (`EMOTION_INFO`), dificultades |
| 02 | `02_audio.js` | **Music** (MP3 + crossfade) y **Audio** (SFX sintetizados) |
| 03 | `03_controls.js` | Mapas de teclas reasignables P1/P2 con persistencia |
| 04 | `04_palettes.js` | Paletas de bufanda dinámica del jugador |
| 05 | `05_nara_data.js` | Frames RLE de fallback + paletas por outfit/bufanda |
| 05w | `05_world_data.js` | **Sprites del mundo en RLE**: criaturas base, 4 jefes, ~40 objetos de estación |
| 05c2 | `05c2_sprite_engine.js` | Motor RLE alternativo: decodifica sprites, gorros y `drawNara()` |
| 05c3 | `05c3_nara_png.js` | Animaciones PNG de Nara y tinte de pelo por emoción |
| 05c | `05c_asset_sprites.js` | Registro de especies (tamaños/IA) + props por emoción |
| 05s | `05_sprites.js` | Guardarropa (`WARDROBE`), looks por defecto, migración de guardados |
| 05l | `05_levels.js` | **Los 27 mapas**, grafo de avance, orden de selección, diálogos y tips |
| 06 | `06_game_state.js` | Objeto global `Game`, 27 logros, guardado/carga |
| 07 | `07_player.js` | Física del jugador: salto con coyote/buffer, dash, wall-jump, emociones, estados de animación |
| 08 | `08_tiles.js` | Colisiones + elementos interactivos (resorte, botón, compuerta, cristal, interruptor) |
| 09 | `09_world_art.js` | Suelo procedural, decoración, faroles-guía, **tren independiente** |
| 10 | `10_boss.js` | Los 4 jefes: fases, patrones, ondas, clones, pilares |
| 11 | `11_particles.js` | Sistema de partículas |
| 12 | `12_camera.js` | Cámara con límites y sacudida |
| 13 | `13_ui_helpers.js` | HUD, toasts, subtítulos, desbloqueo aleatorio de prendas |
| 14 | `14_render.js` | Dibujo por capas del frame completo |
| 15 | `15_level_manager.js` | Carga de niveles, **secuencia animada de puerta**, completado y rutas |
| 16 | `16_cinematics.js` | Diálogos con retratos, intro con viñetas animadas, 3 finales |
| 18 | `18_input.js` | Teclado, `justPressed`, avance de cinemáticas |
| 19 | `19_game_loop.js` | Bucle `requestAnimationFrame` con delta time |
| 20 | `20_screens.js` | Navegación de pantallas, selección de niveles por mundos |
| 21 | `21_options.js` | Volumen, sacudida, asistencia, FPS |
| 22 | `22_controls_remap.js` | Remapeo en vivo |
| 23 | `23_customize.js` | Pantalla de personalización con vista previa animada |
| 24 | `24_achievements.js` | Logros |
| 25 | `25_upgrades.js` | Tienda de 6 mejoras |
| 26 | `26_multiplayer.js` | Co-op local |
| 27 | `27_ui_wireup.js` | Cableado de botones, incluyendo sala remota |
| 30 | `30_memory_cinematics.js` | Escenas de recuerdo y cierres por nivel |
| 37 | `37_online_multiplayer.js` | Cliente de relay remoto experimental |
| 28 | `28_boot.js` | Arranque: `initUI()` + `showMainMenu()` + loop |

**Patrón de datos:** un objeto global `Game`, entidades planas, sin clases.
El render consulta `SpriteEngine` que devuelve canvas cacheados.

#### 4. El personaje: motor de sprites de Nara

Se conservan el modelo, hitbox, animaciones, vestuario y controles de Nara. En
v12.8 se aplica un tinte selectivo a los píxeles de pelo según la emoción activa
y se elimina la sombra de contacto bajo su sprite.

##### 4.1 Animación PNG y fallback RLE

Los PNG de `assets/char/` alimentan las animaciones idle, run y jump, en
direcciones east/west. El motor RLE conserva poses y un fallback de arranque;
el motor PNG principal parte de frames de 48×48 px con línea base en 38.
El tinte de cabello se cachea por frame y emoción para mantener estable el
render; si el navegador no permite leer un canvas local, dibuja el PNG original.

El fallback RLE usa **paleta de roles**:

```
O contorno · S/D piel · H/h/H2 pelo · C/c chaqueta · W cuello blanco
F/f bufanda · Y/y franja de bufanda · K/k falda · P/p leggings · B/b botas
```

Cada frame se comprime como RLE `[índice, longitud, ...]` en
`05_nara_data.js` (~110 KB para 11 animaciones × 2 direcciones). El índice
255 = píxel transparente.

##### 4.2 Recoloreo por prioridad (05c2_sprite_engine.js)

`SpriteEngine.naraLUT(emotion, outfit, scarf)` construye la paleta final
del frame con esta prioridad:

```
OUTFIT equipado  >  BUFANDA equipada  >  EMOCIÓN activa  >  color ancla base
```

- **Sin prendas equipadas**, la ropa de Nara se tiñe con la emoción
  (ira=rojos, calma=azules/turquesa, miedo=púrpura, alegría=verdes):
  retroalimentación visual del estado activo.
- **Con un atuendo equipado**, esa prenda conserva SU color fijo en el
  juego (así la personalización "se ve" siempre).
- Las **bufandas** funcionan igual; `default` = reactiva a la emoción.
- El resultado se cachea por `(anim|dir|frame|emoción|outfit|bufanda)`:
  repintar un frame cacheado cuesta cero.

##### 4.3 Estados de animación

`07_player.js` elige el estado cada frame; `SpriteEngine.drawNara()` lo
traduce a animación (fps por animación en `NARA_DATA.anims`):

| Estado del jugador | Animación |
|---|---|
| `idle` / `walk` / `run` | idle (respiración) / run al 50 % / run (12 fps) |
| `jump` / `djump` / `fall` | jump (no-loop) / jump avanzado / fall (loop) |
| `dash` / `wall` | dash (3 frames, loop rápido) / wall slide |
| `hurt` (v9) | herida al recibir daño (20 frames) |
| `crouch` / `lookup` / `interact` | agachado / mirando arriba / usando la cinta |
| `victory` (v9) | celebración al abrirse la puerta y en la intro |

La escala de dibujo es `NARA_DRAW_SCALE = 1.35` (~41 px de alto) con el
hitbox físico intacto de 18×26: el personaje se ve más grande sin romper
la física. El squash & stretch del aterrizaje y el estiramiento del salto
se aplican anclados a los pies (`fx`).

##### 4.4 Personalización

`WARDROBE` (05_sprites.js) define 3 categorías: **outfit** (8 atuendos que
recolorean la ropa actual), **scarf** (7 bufandas) y **hat** (6 gorros
discretos dibujados como overlay de píxeles). Las prendas se compran con
puntos de memoria o se desbloquean cada 10 fragmentos
(`unlockRandomAccessory`). Los guardados antiguos del chibi se migran
automáticamente (`06_game_state.js`).

#### 5. Niveles (05_levels.js)

Cada mapa es una rejilla ASCII de 120×18 tiles de 28 px. Letras:

```
. aire   # suelo   B barrera (dash)   H oculta (miedo)  Y cristal frágil
G compuerta (botón O)   J resorte   O botón   Z interruptor de emoción
W agua (calma)   ^ viento (alegría)   V válvula→vapor   X pinchos
F fragmento   C checkpoint   E criatura   T farol   P spawn   D puerta
```

**Reglas de diseño validadas** (scripts/validate_levels_v9.py): salto
normal ~3.7 tiles de alto / ~5 de ancho; doble salto +3; resorte ~6.
Un **solver BFS con las habilidades del juego** verifica que la puerta D y
TODOS los fragmentos F son alcanzables desde P en los mapas de campaña (los
mapas de la v7 tenían filas de ancho irregular que creaban huecos
invisibles en los bordes: el normalizador los corrigió).

Los 21 de campaña: L1 Andén Cero · L2 Vías Olvidadas · L3 Eco Menor (jefe) ·
L4 Estación Marea · L5 Cavernas Reflectantes · L6 Guardián del Silencio (jefe) ·
L7 Voltaje Nocturno · L8 Pasillo Inverso · L9 Espejo Roto (jefe) · L10 Brisa Alta ·
L11 Cumbre Tormentosa · L12 La Voz Original (jefe final) · L13 Estación Espejo ·
L14 Vía del Cielo · L15 Depósito de Agua · L16 Jardines Colgantes ·
L17 Cámaras de Control · L18 Pasillo de lo No Dicho · L19 Precipicio de Errores ·
L20 Sala de Espera · L21 La llamada que sí llega. S1–S6 son secretos.

L19 se organiza en tramos horizontales con huecos de tres o cuatro tiles,
repisas de aterrizaje, tres checkpoints y una barrera central para dash. Los
fragmentos quedan a altura de salto normal; las plataformas H son un desvío.

Los secretos se desbloquean: S1 con 6 niveles completados, S3 al vencer
al Guardián, S4 al vencer al Espejo Roto y S2 al terminar la campaña.

#### 6. Física y correcciones v9 (07_player.js / 08_tiles.js)

- **Salto variable con coyote time** (7 frames) y jump buffer (8).
- **FIX RESORTE (dos causas):**
  1. *Detección*: los elementos de suelo (J/O/Z) viven en la fila donde
     descansan los pies; el escaneo antiguo solo miraba los tiles del
     cuerpo y **nunca veía el resorte al pisarlo**. Ahora se escanea
     también la fila de los pies (`feetTy`).
  2. *Recorte*: el salto variable multiplicaba `vy × 0.45` cada frame al
     no mantener ESPACIO, matando el impulso externo en 4 frames. El
     resorte ahora activa `noCut = 34` frames: el lanzamiento sube los
     ~6 tiles diseñados y recarga el doble salto de ALEGRÍA.
- **Hurt**: recibir daño muestra la animación de herida 20 frames.
- Dash de IRA: destruye barreras B y golpea jefes/criaturas; estela de
  afterimages.
- Agua (CALMA) = superficie caminable; viento (^) con ALEGRÍA = ascensor;
  válvula (V) calentada con dash de IRA + CALMA = columna de vapor.

#### 7. Criaturas y jefes

**8 especies** (`SPECIES` en 05c): Brasita, Ratico y Farolín patrullan el
suelo; Gotita y Ferrus son lentas/acorazadas; Voltio, Pétalo y Hueso
vuelan con balanceo senoidal. Farolín usa pixel-art procedural de una criatura
baja con luz de farol y reemplaza al antiguo Vigía humanoide. Se dibujan a 1.5× su tamaño base (v9 más
grandes) con caja de daño justa (`hitW/hitH`). El **eco fantasma** de los
secretos se dibuja a mano con ojos que siguen al jugador.

**4 jefes** (10_boss.js), cada uno con identidad propia:

| Jefe | Mecánica | Fases |
|------|----------|-------|
| Eco Menor (L3) | Disparos: triple dirigido → ráfaga radial → lluvia celeste | 3 |
| Guardián del Silencio (L6) | SIN proyectiles: sismo telegrafiado con indicador de impacto, embestida, pilares de silencio | 3 |
| Espejo Roto (L9) | Alterna un clon con embestida telegrafiada y un cambio de flanco cercano | 3 |
| La Voz Original (L12) | **Mezcla**: fase 1 disparos, 2 sismo, 3 clones, 4 todo a la vez | 4 |

Todos se golpean con dash de IRA; tras cada ataque queda una ventana de
castigo (`recover`). El Espejo tiene 8 HP por fase, cambia de lado de forma
previsible y no abandona el área visible. Los enemigos terrestres alinean los
pies con la plataforma y los mapas de sprite se amplían antes de dibujarse para
evitar recortes.

#### 8. Música real (02_audio.js)

`Music` gestiona dos `<audio>` alternos con **crossfade de 0.8 s** y loop.
Se usa HTMLAudio (no WebAudio decode) porque funciona en `file://` donde
`fetch` está bloqueado. El mapa de pistas:

| Clave | Archivo | Dónde suena |
|-------|---------|-------------|
| `menu` | menu.mp3 (Maelstrom Pursuit - Menu Theme) | menú y selección |
| `ira`/`calma`/`miedo`/`alegria` | 4 temas por emoción | niveles según su mundo |
| `secreto` | farming clavel (1) | niveles S* |
| `boss` | Crusider Fight (Heavier Rhythm) | jefes 1-3 |
| `finalboss` | Belzebu Get DOWN!! | jefe final |
| `ending` | Revenge Song | cinemática final |

`loadLevel()` elige la pista (secreto > jefe > emoción del nivel);
`showMainMenu()` restaura el tema del menú. Los sliders de OPCIONES
controlan `Music.setVol()`. Los **efectos** (salto, dash, moneda, jefe...)
siguen sintetizándose con osciladores Web Audio (tabla `Audio.sfx`).

#### 9. Renderizado (14_render.js)

Orden por frame: cielo/parallax por emoción → tren (detrás de tiles) →
tiles con bordes por emoción → props de estación → faroles-guía con
paneles → fragmentos → criaturas → jefes → jugadores → partículas →
niebla → HUD (DOM). Los tiles `C`/`D`/`G`/`J`/`O`/`Z`/`Y`/`T` usan los
**sprites de estación** de WORLD_DATA (farol encendido/apagado, puerta de
4 frames animada al salir, compuerta, resorte comprimido, botón, palanca,
cristal agrietado en 3 etapas).

**Secuencia de puerta** (15_level_manager.js): al tocar la puerta, Nara camina
sola (`walk`), celebra (`victory`) mientras se abren las hojas, es absorbida y
la pantalla funde al cierre narrativo. Repetir un nivel vuelve a presentar su
escena aunque el recuerdo ya figure como visto; el registro coleccionable se
guarda por separado.
El progreso usa `LEVEL_NEXT` y `next`, nunca la posición de los niveles en el
archivo. `LEVEL_SELECT_ORDER` controla solo la presentación del menú.

#### 10. Interfaz, ambiente y paleta

La versión 12.9 usa colores planos más claros: terracota, jade, lavanda mineral,
musgo, pizarra y cobre cálido. Se eliminaron degradados de CSS y canvas; los
mundos se distinguen con bloques, texturas de suelo y siluetas, no con neón.

La versión 12.7 añade ilustraciones originales para Eco Menor, Espejo Roto y sus criaturas asociadas. El modo co-op es temporal por sesión: regresar al menú o pulsar JUGAR inicia modo individual; CO-OP LOCAL activa P2 de manera explícita.

En v12.8 el vapor de una válvula caliente eleva al jugador mientras permanece
dentro de la columna, con un límite de seis tiles medido desde el inicio de ese
impulso. Salir de la columna reinicia la referencia para otro ascenso.
Espejo Roto mantiene distancia de seguimiento y solo acepta dash durante una
recuperación visible; sus fases conservan ataques anunciados y copias.

Al completar un nivel con recuerdo, se borra el aviso de finalización antes de
abrir la escena. El horizonte es una placa plana, sin degradado ni franja que
se pueda confundir con una barra de progreso.

Los jefes importados se organizan bajo `assets/bosses/`. Cada clip es un grupo
de cuadros PNG con alpha; `js/38_boss_animations.js` selecciona el estado de
reposo, aviso, ataque, golpe o disolución según la máquina de estados del jefe.
Los GIF originales se conservan en `source_gifs/` y no se usan en runtime.
Los carteles de L2 y L15 se leen con E y explican resorte y vapor limitado.

La intro del jefe calcula cuánto permanece cada línea a partir de su longitud
(2.2–4.5 s) para que se alcance a leer. Las cinemáticas del jugador avanzan con
tecla, así que el jugador decide cuándo continuar.

Los motivos originales generados con Web Audio se llaman «Puerta de andén»,
«Hilo de cinta», «Vapor ascendente» y «Lectura de cartel».

#### 10.1 Co-op remoto experimental

`server/relay.js` forma salas de dos personas; `js/37_online_multiplayer.js`
retransmite posiciones y apariencia a 20 Hz aproximados. El anfitrión inicia y
la otra PC sigue el nivel que anuncia. Para jugar en distintas redes se necesita
un relay público y conexión `wss://` mediante TLS. Actualmente cada PC simula
por separado enemigos, objetos, daño, jefes y progreso: la sincronización de
autoridad y guardado compartido aún no está implementada.

#### 11. Guía del jugador

Los **faroles-guía** (`T` + `GUIDES` en 09_world_art.js) muestran un
panel grande al acercarse que enseña la mecánica de cada nivel (fragmentos,
resortes, compuertas, válvulas). El TIP del inicio de nivel y los retratos
de diálogo complementan la enseñanza.

#### 12. Cómo modificar cosas (cheat-sheet)

| Quiero... | Toca... |
|---|---|
| Cambiar colores de UI | variables `:root` de `css/styles.css` |
| Cambiar un mapa | datos ASCII o generador documentado en `05_levels.js` (luego audita suelo y ruta) |
| Añadir una prenda | paleta en `05_nara_data.js` + entrada en `WARDROBE` |
| Añadir una criatura | sprite en `05_world_data.js` + entrada en `SPECIES` + `LEVEL_ENEMY_VARIANTS` |
| Cambiar un tema musical | MP3 en `assets/musica/` (mismo nombre) o `MUSIC_TRACKS` |
| Ajustar física | constantes `CFG` en `01_config.js` |
| Añadir un jefe | tipo en `10_boss.js` (`chooseAttack`/`updateBoss`) + sprite `b_*` |
| Ajustar la sala remota | `js/37_online_multiplayer.js` + relay `server/relay.js` |

---

## Fuente: `docs/ACTUALIZACION_v12.2.md`

### EMO-SHIFT TRAVEL v12.2 — La cinta incompleta

> > Estado vigente: v13.0. Este documento conserva su valor histórico; los cambios actuales están en [ACTUALIZACION_v13.0.md](ACTUALIZACION_v13.0.md).

Actualización de progresión, narrativa y presentación visual · 27 de octubre de 2026

#### Alcance

Esta actualización conserva íntegros el modelo, los sprites y las animaciones de
Nara. Los cambios están en el grafo de niveles, las escenas narrativas, el arte
de enemigos, los fondos de cinemática y los documentos del proyecto.

#### Progresión y escenas

- `LEVEL_NEXT` contiene los destinos de respaldo; `LEVEL_SELECT_ORDER` solo
  organiza el menú. Cambiar el orden del archivo no cambia la campaña.
- Se eliminaron los saltos al siguiente `Object.keys(LEVELS)` cuando faltaba una
  ruta. Un nivel sin destino ahora queda al final de su rama y deja una señal de
  diagnóstico en consola.
- Las ramas convergen con sentido: tras L6 se puede explorar L15 o el arco L17–L18;
  ambas opciones llevan a L7. L10 habilita L11 o L16; L11 ofrece L12, L14 y L19,
  que converge en L12. Los secretos conservan sus condiciones propias.
- Completar un nivel con escena asociada siempre presenta el cierre narrativo,
  también al repetirlo si ya se había visto. El requisito actual de fragmentos
  para abrir la salida se conserva; `unlockedMemories` registra el coleccionable
  y ya no suprime la escena.
- La vista de recuerdos incorpora horizonte, vías, luces y partículas; las escenas
  de jefes usan sus sprites de combate, no el retrato circular provisional.

#### Historia

El prólogo y los recuerdos sitúan la distancia entre Nara y su hermano en hechos
cotidianos: enfermedad de un familiar, turnos de cuidado, cuentas de farmacia,
partidos perdidos, cansancio, mensajes de voz y llamadas aplazadas. Ninguno de los
dos comprende del todo la carga del otro. El viaje pasa de la culpa y las
suposiciones a escuchar, pedir ayuda, repartir tareas y aceptar que extrañar a
alguien puede convivir con seguir adelante.

La intención es mostrar emociones mediante decisiones y recuerdos concretos,
sin convertir un diagnóstico o una tragedia en explicación única del conflicto.
Los enemigos y jefes siguen siendo metáforas del mundo emocional; las personas
son responsables de sus elecciones, se equivocan y pueden reparar parte del daño.

#### Dirección visual

- Se mantienen las proporciones, paleta y píxeles de Nara tal como estaban.
- Se repararon claves de color que dejaban agujeros en las paletas de Voltio y
  Pétalo.
- Las escenas usan profundidad por capas y motivos de estación para conectar
  visualmente los capítulos: rieles, luces distantes, reflejos y bruma.
- Las cinemáticas de jefe y los recuerdos reutilizan el arte de jefe existente para
  evitar diseños provisionales incongruentes.

#### Referencias consultadas

- **GRIS**: evolución emocional expresada en el mundo, la paleta y las habilidades.
  Referencia útil para vincular emoción y progresión visual; esta actualización
  aplica la idea a la gramática ferroviaria propia del proyecto.
  [Nomada Studio — GRIS](https://nomada.studio/gris-game/)
- **Celeste**: plataformas de precisión con una historia íntima de autoconocimiento.
  La referencia anima a que cada reto físico acompañe el estado del personaje.
  [Sitio oficial de Celeste](https://www.celestegame.com/)
- **COCOON**: mundos distinguibles y reglas centrales que se combinan para resolver
  problemas. Sirve como referencia para que cada estación tenga lectura y mecánica
  propias, sin replicar sus orbes ni sus acertijos.
  [Annapurna Interactive — COCOON](https://annapurnainteractive.com/es-419/games/cocoon)
- **Spiritfarer**: relatos de vínculo y despedida construidos con escenas y
  convivencia. Inspira el tono cuidadoso de los recuerdos y la importancia de los
  gestos diarios.
  [Thunder Lotus — Spiritfarer en Steam](https://store.steampowered.com/app/972660/Spiritfarer/)

Estas referencias son análisis de diseño, no permiso para reutilizar personajes,
escenas, música, textos, sprites ni otros recursos protegidos.

#### Archivos principales

- `js/05_levels.js`: grafo y orden de selección.
- `js/15_level_manager.js`: resolución de destinos y cierre narrativo de nivel.
- `js/16_cinematics.js`: prólogo ampliado.
- `js/30_memory_cinematics.js`: recuerdo, escenario visual y sprites de jefe.
- `js/36_enemy_sprites.js`: paletas de enemigos.
- `js/20_screens.js`: orden estable de la selección.

#### Compatibilidad y verificación

El guardado y las mecánicas del jugador conservan su formato. No se cambió
`js/07_player.js` ni ningún sprite de Nara. El código se revisó estáticamente para
mantener los nombres de nivel, las rutas y las referencias entre módulos; no se
ejecutó una partida automatizada en esta actualización.

---

## Fuente: `docs/ACTUALIZACION_v12.3.md`

### EMO-SHIFT TRAVEL v12.3 — El reflejo cercano

> > Estado vigente: v13.0. Este documento conserva su valor histórico; los cambios actuales están en [ACTUALIZACION_v13.0.md](ACTUALIZACION_v13.0.md).

Correcciones de combate, lectura visual y diseño del nivel 19 · 27 de octubre de 2026

#### Cinemática de cierre

Se retiraron las dos líneas horizontales del fondo de recuerdo que cruzaban la
escena como una barra. La profundidad ahora viene de siluetas del andén,
lámparas lejanas, color y partículas.

#### Enemigos

Los sprites terrestres se anclan por los pies a la plataforma, usando la altura
de la caja de colisión como referencia. Las filas de pixel-art que excedían el
lienzo declarado amplían el canvas antes de pintarse, evitando contornos
recortados. Los enemigos voladores conservan su balanceo y sombra separados del
suelo.

#### Jefe Espejo Roto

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

#### L19 — Precipicio de Errores

Se rehízo el mapa en una secuencia horizontal de tramos reconocibles. Los
huecos principales miden entre tres y cuatro tiles y tienen repisas próximas;
la barrera central comunica el uso del dash, hay checkpoints distribuidos y los
seis fragmentos están cerca de repisas alcanzables con salto normal. La ruta de
plataformas ocultas es un desvío opcional, no un requisito para avanzar.

El prólogo de entrada ahora enmarca el tramo como avanzar por partes, descansar
y pedir apoyo en vez de glorificar caídas o errores.

#### Referencias de diseño

La revisión consultó las páginas oficiales de [Celeste](https://www.celestegame.com/),
[GRIS](https://www.playstation.com/en-us/games/gris/) y
[Spiritfarer](https://thunderlotusgames.com/games/spiritfarer/). Se tomaron como
principios el reto legible con reintentos, la expresión emocional mediante
entorno y mecánicas, y los vínculos que se construyen con actos cotidianos.
Esas ideas orientan el recorrido de L19 y el tono de la historia; no se copiaron
contenidos de esos juegos.

#### Alcance

No se modificó `js/07_player.js`, el modelo de Nara, sus sprites ni sus
animaciones. Se revisaron los cambios de manera estática; no se ejecutó la
partida ni el solver de niveles en esta pasada.

La dirección narrativa y las referencias anteriores están en
[ACTUALIZACION_v12.2.md](ACTUALIZACION_v12.2.md).

---

## Fuente: `docs/ACTUALIZACION_v12.4.md`

### EMO-SHIFT TRAVEL v12.4 — Farolín y rutas aterrizadas

> > Estado vigente: v13.0. Este documento conserva su valor histórico; los cambios actuales están en [ACTUALIZACION_v13.0.md](ACTUALIZACION_v13.0.md).

Revisión de criaturas y colocación de entidades · 27 de octubre de 2026

#### Reemplazo del Vigía

La silueta humanoide que aparecía como enemigo fue retirada del juego y
reemplazada por Farolín: una criatura original, baja y terrestre, con cuerpo
musgoso, cuatro patas y una luz cálida. Se dibuja con pixel-art propio y dos
poses. El arte antiguo ya no está conectado al registro de enemigos.

#### Anclaje y ubicaciones

- Los PNG terrestres ahora se dibujan desde la línea de los pies, no desde una
  coordenada superior interpretada como centro; esto evita que parezcan flotar.
- Se auditaron los 25 mapas: los siete NPCs, los 88 puntos de aparición de
  enemigos y los marcadores de checkpoints y faroles tienen una superficie de
  apoyo.
- Se normalizaron 45 filas con anchos irregulares para que los 25 mapas tengan
  una cuadrícula uniforme de 120 columnas.
- Se revisaron válvulas, resortes, tiendas, botones, interruptores y puntos de
  aparición; no tienen marcadores suspendidos sobre aire.
- Se bajaron los voladores fuera del alcance normal de salto en L6, L7 y L8.
- El Farolín de L14 ahora aparece sobre una plataforma alcanzable.
- Faroles y checkpoints que estaban sobre huecos se trasladaron a suelo o a
  plataformas próximas.

La comprobación fue estática sobre los mapas y el código. No se ejecutó una
partida completa. Nara y su movimiento permanecen intactos.

---

## Fuente: `docs/ACTUALIZACION_v12.5.md`

### EMO-SHIFT TRAVEL v12.5 — Estación de memoria

> > Estado vigente: v13.0. Este documento conserva su valor histórico; los cambios actuales están en [ACTUALIZACION_v13.0.md](ACTUALIZACION_v13.0.md).

Dirección de arte y pulido visual · 27 de octubre de 2026

#### Dirección visual

Se unificó la presentación alrededor de la estación y sus recuerdos: fondos de carbón y petróleo, paneles de metal gastado, madera, piedra salvia, musgo, terracota y latón envejecido. El texto usa marfil cálido. Los acentos permanecen mates y de saturación contenida; se retiraron los gradientes cian/violeta/rosa y los halos intensos de la interfaz.

#### Criaturas y jefes

- Se atenuaron los blancos puros y los acentos más saturados en sprites de enemigos y jefes con tonos minerales y cálidos.
- El polvo, los fragmentos orbitantes y los resaltados de jefes tienen menos intensidad para que no tapen sus siluetas.
- Las cinemáticas usan partículas en latón y marfil apagados; los retratos de jefes tienen colores más terrosos.
- Se preservan las formas, colisiones, patrones de ataque y comportamiento existentes de enemigos y jefes.

#### Límites preservados

Nara y su arte, sus animaciones, sus controles, su física y sus mecánicas no fueron modificados. Esta actualización es visual y documental. Se conservan los cambios previos de flujo de finalización, escenas, L19, Espejo Roto y colocación de entidades descritos en las notas v12.2–v12.4.

#### Referencias de diseño

La atmósfera de aventura introspectiva y el uso expresivo del entorno siguen tomando como referencia principios generales de [GRIS](https://nomada.studio/gris-game/), [Celeste](https://www.celestegame.com/) y [Spiritfarer](https://thunderlotusgames.com/games/spiritfarer/). No se reutilizan assets, personajes ni texto de esos juegos.

La comprobación final fue estática y de sintaxis. No se cambió la jugabilidad.

---

## Fuente: `docs/ACTUALIZACION_v12.6.md`

### EMO-SHIFT TRAVEL v12.6 — Atlas de madrugada

> > Estado vigente: v13.0. Este documento conserva su valor histórico; los cambios actuales están en [ACTUALIZACION_v13.0.md](ACTUALIZACION_v13.0.md).

Nuevos recorridos y renovación cromática · 27 de octubre de 2026

#### Recorridos con identidad propia

Se reconstruyeron cuatro mapas existentes con formas, alturas y ritmos distintos. Se mantuvieron las reglas, los objetos interactivos y el grafo de campaña.

- **L2 · Vías olvidadas:** techos de vagones escalonados, descansos y barreras que evocan una última carrera para alcanzar el tren nocturno.
- **L5 · Cavernas reflectantes:** gran lámina de agua bajo una bóveda de repisas y dos válvulas.
- **L7 · Voltaje nocturno:** archivo en terrazas, con puentes de Miedo opcionales y cruces cortos; los enemigos y la tienda tienen apoyo estable.
- **L10 · Brisa alta:** jardines en copas, columnas verticales de viento y plataformas a distintas alturas.

Las cuatro cuadrículas conservan 120 columnas y 18 filas. Los marcadores de enemigos, NPCs, puertas, checkpoints, resortes, válvulas, tienda y faroles tienen soporte directo en los mapas rediseñados.

#### Paleta «Atlas de madrugada»

Se reemplazó el latón como acento dominante por azul tinta, cobre apagado, lavanda ceniza, jade gris y marfil cálido. El cielo, el parallax y el suelo usan familias de color propias por emoción; la paleta ambiental está separada de la paleta de Nara. No se introducen colores neón.

#### Historia

Las intros nuevas conectan los recorridos con experiencias cotidianas: viajes tardíos tras citas médicas, turnos de cuidado, mensajes que se dejan para después y el cansancio de intentar resolverlo todo. Son recuerdos de los hermanos, no explicaciones nuevas de las reglas del juego.

#### Límites y validación

Nara, su aspecto, controles, física y mecánicas no se modificaron. Tampoco se añadieron mecánicas de enemigos. Los mapas usan piezas que el juego ya entiende. Se validó la sintaxis de los módulos modificados y se hizo una comprobación estática de dimensiones y apoyos; no se ejecutó una partida completa.

#### Referencias de diseño

La composición toma como referencia principios generales de [GRIS](https://nomada.studio/gris-game/), [Celeste](https://www.celestegame.com/) y [Spiritfarer](https://thunderlotusgames.com/games/spiritfarer/): escenario expresivo, recorridos hechos a mano y detalles cotidianos que construyen vínculos. No se reutilizan recursos, personajes ni texto.

---

## Fuente: `docs/ACTUALIZACION_v12.7.md`

### EMO-SHIFT TRAVEL v12.7 — Reflejos y sesión limpia

> > Estado vigente: v13.0. Este documento conserva su valor histórico; los cambios actuales están en [ACTUALIZACION_v13.0.md](ACTUALIZACION_v13.0.md).

Corrección de sesión co-op y rediseño de criaturas · 28 de octubre de 2026

#### Modo individual y co-op local

La sesión cooperativa podía quedarse activa si se regresaba a pantallas del menú dentro de la misma ejecución. Ahora volver al menú principal cierra el modo co-op, oculta el HUD de P2 y desactiva al segundo participante. El botón JUGAR aplica ese estado individual de forma explícita antes de abrir la historia o la selección de dificultad. Solo la opción CO-OP LOCAL reactiva P2. El modo no se escribe en la partida guardada, por lo que tampoco persiste al recargar el juego.

#### Criaturas de jefe

- Eco Menor estrena una silueta espectral de máscara, rescoldos y manto rasgado.
- Espejo Roto ahora es un relicario de vidrio astillado con dos fragmentos laterales.
- Los ecos Voltio del nivel del Eco Menor son polillas de bobina; Hueso, usado en el encuentro del Espejo, es una polilla espectral enmascarada.
- Los clones del Espejo usan siluetas facetadas propias; el jefe final conserva su tratamiento anterior.

El rediseño es visual. Se conservan las ventanas de ataque, los tiempos, colisiones, daño, teletransporte y destrucción de clones mediante dash. Nara no fue modificada.

#### Revisión

Se comprobó estáticamente el flujo de estado al volver al menú, iniciar una partida individual y activar co-op. Se validó la sintaxis de los módulos JavaScript modificados. No se ejecutó una sesión interactiva completa.

---

## Fuente: `docs/ACTUALIZACION_v12.8.md`

### EMO-SHIFT TRAVEL v12.8 — La llamada que sí llega

**Actualización de contenido, narrativa y sistemas · 28 de octubre de 2026**

#### Historia

Se creó el [guion completo](GUION_HISTORIA_COMPLETA.md), que amplía la historia montada con situaciones cotidianas: cuidado de un familiar, gastos de salud y transporte, turnos, agotamiento, mensajes aplazados y el peso de interpretar el silencio. Tomás no es un hermano fallecido ni una entidad: se marchó a trabajar con la tía Clara, y el reencuentro requiere hablar sin exigir que el pasado desaparezca. Los tres cierres narrativos se actualizaron para mantener ese arco.

L20, **Sala de espera**, y L21, **La llamada que sí llega**, continúan el hilo del nivel 19 hasta el cierre. Ambos incluyen recuerdos al completar el nivel. Los guardados con L19 ya terminado reciben la continuación nueva sin reiniciar la partida.

#### Personaje y escena de cierre

- El pelo recibe un tinte por emoción activa dentro de una máscara rojiza de la cabeza; se conservan el dibujo base, hitbox, animaciones y controles.
- Se retiró la elipse de sombra de contacto debajo de los jugadores.
- La cinemática de recuerdo ya no mantiene sobrepuesta la notificación de nivel completado. Se suavizó el horizonte para quitar la franja que parecía una barra de progreso.
- El retrato de mamá aparece en los diálogos finales.

#### Caldera y Espejo Roto

Una columna de vapor activa impulsa al personaje hacia arriba. La altura se limita a seis tiles desde que entra en la columna; salir y entrar a otra inicia una nueva referencia. La caldera ofrece una ruta aérea alcanzable y un límite verificable.

Espejo Roto mantiene una separación de seguimiento mayor. Se vuelve invulnerable durante el teletransporte y los ataques; recibe dash durante su recuperación, cuando está visible y quieto. Cada fase tiene seis puntos de vida. El ciclo conserva clones y cambios de flanco, pero estos ya no permiten derrotarlo por estar parado junto al cuerpo.

#### Co-op remoto experimental

Se añadió una sala por código, cliente WebSocket y relay Node en `server/`. El host inicia el recorrido y la otra PC carga el nivel anunciado; ambos avatares se transmiten con suavizado. Para jugar fuera de la red local, despliega el relay en un host con IP/dominio público y termina TLS en un proxy; el navegador debe conectarse con `wss://`. Pasos: `cd server`, `npm install`, `npm start` para uso local.

Este es el primer hito de red, no sincronización completa: enemigos, fragmentos, daño, jefes y guardado siguen simulados por separado en cada equipo. No hay servicio público, cuentas, matchmaking ni servidor desplegado incluido. Véase [MDN WebSocket](https://developer.mozilla.org/en-US/docs/Web/API/WebSockets_API) para el transporte del navegador.

#### Referencias de diseño consultadas

- [GRIS — Nomada Studio](https://nomada.studio/gris-game/): expresar un recorrido emocional con color, entorno y transformación.
- [Celeste](https://www.celestegame.com/): recorrido artesanal legible y desafío basado en aprendizaje y reintento.
- [Spiritfarer — Thunder Lotus](https://thunderlotusgames.com/games/spiritfarer/): vínculo, cuidado cotidiano y despedida como centro de la historia.

Se toman principios de narrativa y legibilidad; no se reutilizan personajes, texto, sprites ni música.

#### Revisión realizada

Se revisaron las 27 cuadrículas (18 filas × 120 tiles), destinos del grafo, apoyos para enemigos terrestres, proximidad de voladores a repisas alcanzables y anclajes de checkpoints, válvulas, faroles y puntos de aparición. Se corrigieron un volador alto de L14, objetos sobre agua de L15 y voladores demasiado altos en los secretos S2, S3 y S6; se actualizaron variantes para que enemigos nuevos aterricen en suelo. También se revisaron guardados antiguos, limpieza del aviso de cierre y sintaxis de módulos JavaScript. El co-op se documenta como experimental debido a que todavía no comparte autoridad de combate.

---

## Fuente: `docs/ACTUALIZACION_v12.9.md`

### EMO-SHIFT TRAVEL v12.9 — Voces que vuelven

**Actualización de arte, narrativa y audio · 28 de octubre de 2026**

#### Sprites de jefes

Los GIF y ZIP entregados en `Downloads/Bosses` ya están copiados dentro de
`assets/bosses/`. El juego usa cuadros PNG individuales con transparencia, no
el GIF como imagen animada. Las poses de reposo tienen ocho direcciones; los
clips disponibles se asignan por estado:

| Jefe | Clips integrados |
|---|---|
| Eco Menor | reposo, ataque, golpe y disolución |
| Guardián del Silencio | reposo, preparación, embestida y ataque |
| La Voz Original | reposo, entrada, preparación y ataque |
| Espejo Roto | conserva su diseño facetado: no había sprites nuevos suyos |

Las animaciones de acción se reproducen una vez al entrar en su estado y se
congelan en su último cuadro hasta el siguiente cambio. Los clips faltantes
usan el sprite procedural que ya existía. Los GIF originales y ZIP fuente se
conservan aparte para futuras ediciones; el juego no los carga.

#### Cinemáticas y narrativa

La presentación de los jefes usa una casetera de colores planos; giran sus
carretes y la cinta se mueve mientras se presenta el retrato animado. Cada
frase permanece visible según su longitud, con un mínimo de 2,2 segundos y un
máximo de 4,5. Se reemplazaron amenazas genéricas por diálogos sobre cuidado,
agotamiento, miedo a responder mal y la decisión de hablar sin exigir que una
conversación repare todos los años de distancia.

La guía de historia registra un marco explícito: los personajes expresan lo
que necesitan y reconocen la perspectiva ajena; no reciben diagnósticos y el
juego no se presenta como terapia. La escritura se orienta con referencias
públicas de [CDC](https://www.cdc.gov/emotional-well-being/conversations-matter/index.html),
[APA](https://www.apa.org/pi/about/publications/caregivers/practice-settings/intervention/principles.aspx)
y [OMS](https://www.who.int/publications/i/item/9789241548205) sobre escuchar,
apoyar y comprender la carga de cuidados.

#### Paleta y lectura

Se aclararon terracotas, jade, lavanda mineral, musgo y cobre sin usar neón.
La interfaz, el prólogo, la escena de recuerdo, el menú, las guías y el mundo
usan rellenos de color sólido. Se eliminaron los degradados de CSS y canvas.
Las texturas pixeladas y los cortes entre planos conservan la profundidad.

#### Mecánicas enseñadas en escena

L2 tiene un cartel que se lee con E junto al resorte; explica el impulso y la
recarga del doble salto. L15 tiene otro junto a la válvula; enseña a calentarla
con Ira, cambiar a Calma y rebotar dentro del vapor con el límite vertical ya
implementado. Los postes localizan el suelo sólido al cargar el mapa.

#### Audio original

Se añadieron cuatro motivos sintetizados en Web Audio, sin samples ni melodías
tomadas de canciones: **Puerta de andén** (llegada del jefe), **Hilo de cinta**
(inicio de recuerdo), **Vapor ascendente** (primer impulso de caldera) y
**Lectura de cartel**. No requieren descargar audio adicional.

#### Verificación

- Se revisaron visualmente los sprites fuente en hojas de contacto. Los 128 PNG
  se decodifican correctamente; 104 cuadros de animación y 24 poses direccionales.
- Los 12 manifiestos apuntan a cuadros existentes. Se ejecutaron los 17 clips
  configurados en una simulación del cargador y no faltó ningún cuadro.
- `node --check` pasó en los 15 módulos modificados. El juego aún requiere una
  pasada visual interactiva en navegador para confirmar escala y composición
  dentro de cada arena; la simulación verifica carga y selección de cuadros.

#### Referencias consultadas

- [CDC — How to Listen and Support Someone in Need](https://www.cdc.gov/emotional-well-being/conversations-matter/index.html)
- [APA — Principles for Caregiving Interventions](https://www.apa.org/pi/about/publications/caregivers/practice-settings/intervention/principles.aspx)
- [OMS — Psychological First Aid: Guide for Field Workers](https://www.who.int/publications/i/item/9789241548205)

Las fuentes orientan la escritura del juego; no se usan para diagnosticar a
los personajes ni se reutilizan activos de terceros.

---

## Fuente: `docs/ACTUALIZACION_v13.0.md`

### EMO-SHIFT TRAVEL v13.0 — La estación en movimiento

#### Comparación de versiones

Se compararon recursivamente `EMO-SHIFT_TRAVEL_v12.1_UNIFIED` y `EMO-SHIFT_TRAVEL_v12.9_UNIFIED`: ambas tenían 428 archivos y todos sus SHA-256 coincidían. v12.9 ya contenía íntegro el contenido de v12.1; se tomó como base sin copiar archivos duplicados ni sustituir el proyecto con otra copia.

#### Verificación de especificaciones acumuladas

- Se conserva el modelo, los controles, las físicas y las mecánicas del personaje principal. Esta actualización solo lo usa como actor en escenas.
- Se mantiene la paleta sin neón y sin degradados, y la paleta del juego no cambió en esta versión.
- Se conservan progresión, mapas, salida/cinemática al terminar nivel, guardado/cooperativo y relay remoto tal como estaban en v12.9.
- Los enemigos voladores conservan sus sprites, animación, altura alcanzable y comportamiento.
- El anclaje al suelo y las hitboxes/IA de enemigos terrestres siguen usando las definiciones existentes; cambió el arte de 5 especies.
- Las escenas y carteles no afectan colisiones, orden de nivel, daño, hitboxes ni controles.

#### Enemigos de suelo

Se habilitaron secuencias del archivo existente `assets/enemies/full/`, no cargadas en el juego, con paletas planas mate y sin suavizado:

| Especie | Arte base | Cuadros |
|---|---|---:|
| Brasita | Cangrejo con brasa | 6 |
| Gotita | Criatura acuática cuadrúpeda | 6 |
| Ferrus | Golem de piedra/metal | 4 |
| Ratico | Rata del andén | 6 |
| Farolín | Lobo de musgo con farol integrado | 6 |

Los PNG adaptados viven en `assets/enemies/ground_v13/`; los originales se conservaron. `js/05c4_enemy_png.js` los registra y `js/36_enemy_sprites.js` deja que el cargador PNG los dibuje antes del arte procedural. Solo cambia la representación y su secuencia visual.

#### Cinemáticas

- El prólogo usa una imagen de 640×300 con dibujo lógico a doble resolución. Se anima mientras la línea está visible: estación, tren, luces, teléfono, pasaje y cinta; Nara y Tomás aparecen juntos y realizan acciones vinculadas al relato.
- Los diálogos posteriores mantienen una escena ancha de estación con tren móvil, banca, reloj, cinta, nota de cita y personajes que adoptan poses de escucha o respuesta según quién habla.
- La introducción de jefe muestra a Nara, al jefe y los objetos en el mismo espacio; el tren y la casetera se mueven sin tapar el diálogo.
- Los recuerdos de nivel sitúan a Nara y Tomás en el andén, con props y movimiento del tren. Siguen pudiéndose saltar como antes.

#### Referencias

La escena compuesta y los objetos visibles siguen la idea de contar con el entorno de **GRIS**; su entrevista a Nomada Studio describe el uso de cinematics, simbolismo y elipsis para dejar que el jugador complete detalles ([entrevista](https://www.vice.com/en/article/nomada-studio-lets-me-in-to-learn-how-gris-and-neva-deliver-a-beautiful-and-touching-message-interview/)). Para las conversaciones ambientadas mientras los personajes y el lugar siguen activos se consultó el ritmo de **Oxenfree** ([análisis](https://www.gamesradar.com/interrupt-dialogue-in-oxenfree-makes-conversations-feel-natural/)). Son referencias de presentación, no activos ni diálogos reutilizados.

#### Verificación técnica

- Comparación de proyectos: 428/428 archivos iguales por SHA-256.
- Cuadros terrestres nuevos: 28 PNG (6, 6, 4, 6 y 6 por especie); se decodifican como imágenes con transparencia.
- Se verifican rutas de carga, número de cuadros y selección de secuencia para cada especie. Los voladores siguen en la ruta previa.
- `node --check` en los 46 módulos JavaScript del proyecto; todos pasan. Las rutas PNG pasan una simulación de precarga (8 especies registradas, 0 rutas faltantes).
- Simulación de render sin errores en las 13 viñetas del prólogo, 4 intros de jefe, 3 voces de diálogo y 6 tipos de recuerdo.
- La ventana interactiva del juego no se abrió en esta sesión; se revisaron las hojas de contacto y las escenas animadas requieren confirmación final ejecutando el juego en navegador.

---

## Fuente: `docs/ACTUALIZACION_v13.1.md`

### EMO-SHIFT TRAVEL v13.1 — documentación unificada

#### Alcance

La carpeta v13.1 consolida toda la documentación Markdown de la distribución en `MANUAL_COMPLETO_DEL_JUEGO.md`. El cambio es documental: la versión ejecutable del juego se mantiene en v13.0 «La estación en movimiento».

#### Contenido consolidado

- Ficha actual del juego, ejecución, controles, sistemas, niveles, jefes, criaturas, arte, audio, arquitectura, cooperación y estado de revisión.
- Guion narrativo completo y notas de enfoque.
- Todas las fuentes Markdown presentes en v13.0, incluidas las guías, referencias, notas de actualización, informes históricos y leeme de recursos.
- Las fuentes se conservan dentro de la carpeta; sus copias textuales también aparecen agrupadas al final del manual.

#### Convención de lectura

La sección inicial «Estado vigente» resume la build v13.0. Las fuentes anteriores se incluyen como registro histórico completo; sus cifras o decisiones pueden estar superadas. En caso de discrepancia, usar el código de v13.1 (igual al de v13.0) y la ficha vigente del manual.

No se modificaron el personaje principal, su control, las mecánicas ni los recursos del juego en esta revisión documental.

---

## Fuente: `docs/COMO_FUNCIONA_EL_JUEGO.md`

### EMO-SHIFT TRAVEL — Cómo funciona el juego (documento técnico v13.0)

> **Actualizado para la v13.0 "La estación en movimiento"**: jefe sprites organizados en clips PNG
> con estados de acción y vistas direccionales, carteles interactivos, paleta plana,
> personaje con tinte capilar por emoción, 27 mapas definidos,
> música MP3 real con crossfade, 4 jefes con mecánicas únicas, interfaz con
> la dirección visual mate de estación y código modular comentado.
> Este documento explica CADA sistema por separado con el módulo `js/NN_*.js`
> donde vive el código.

**Grillo Studio × Clarity Studio's** · Creador: Jhon Didier Urbano Hernandez
Documento de apoyo a la entrega · Electiva Diseño de Video Juego · 2026

---


##### Presentación narrativa y enemigos terrestres v13.0

El prólogo usa el canvas `storyCanvas` a doble resolución y se vuelve a dibujar durante la escena para animar el tren, las luces, la cinta y las poses de Nara y Tomás. Los diálogos posteriores actualizan un escenario ancho reutilizable, en vez de recrear un retrato aislado en cada cuadro. Las intros de jefes sitúan a Nara, al jefe y sus objetos en el mismo espacio. La cinemática de recuerdo añade tren y utilería de la escena.

`js/05c4_enemy_png.js` carga los PNG terrestres de `assets/enemies/ground_v13/`; `js/36_enemy_sprites.js` deja que esas secuencias lleguen al cargador. Los voladores continúan con los sprites previos. No cambian hitboxes, IA, movimiento, daño ni reglas del jugador.
#### 1. Resumen

EMO-SHIFT TRAVEL es un plataformero 2D de acción y puzles construido en
HTML5 + Canvas 2D; el modo base no instala dependencias, y el relay remoto
opcional usa Node.js y `ws`. Su mecánica central es el
**cambio de emoción en tiempo real**: Ira (dash destructivo), Calma (flotar
sobre agua y vapor), Miedo (plataformas ocultas y sigilo) y Alegría (doble
salto y corrientes de viento) modifican la física del personaje, las reglas
del nivel y los colores del mundo. La combinación de emociones en secuencia
(Resonancia Emocional) transforma el escenario: calentar una válvula con
Ira y flotar en su vapor con Calma, por ejemplo.

El juego incluye **27 mapas** (21 de campaña y rutas + 6 secretos), **4
jefes** con mecánicas propias, economía con puntos de
memoria, tienda de mejoras, guardarropa con 21 prendas, 27 logros, tres
dificultades, co-op local a dos jugadores, 3 finales narrativos y guardado
automático en `localStorage`. La **música son los 9 MP3 reales** del autor
(`assets/musica/`) con crossfade; los efectos de sonido se sintetizan en
tiempo real con Web Audio.

#### 2. Cómo ejecutar

1. Doble clic en `index.html` (o servir la carpeta con cualquier servidor
   estático). En `file://` todo funciona: los sprites están embebidos como
   datos RLE y la música se carga con `<audio>` (no usa `fetch`, que los
   navegadores bloquean en archivos locales).
2. El audio se desbloquea con el primer clic/tecla (`Audio.init()` →
   `Music.unlock()`), requisito de autoplay de los navegadores.
3. El progreso se guarda solo (`emoShift_v3_*` en localStorage).

#### 3. Arquitectura modular

| # | Archivo | Responsabilidad |
|---|---------|-----------------|
| 01 | `01_config.js` | Constantes de física (`CFG`), colores por emoción (`EMOTION_INFO`), dificultades |
| 02 | `02_audio.js` | **Music** (MP3 + crossfade) y **Audio** (SFX sintetizados) |
| 03 | `03_controls.js` | Mapas de teclas reasignables P1/P2 con persistencia |
| 04 | `04_palettes.js` | Paletas de bufanda dinámica del jugador |
| 05 | `05_nara_data.js` | Frames RLE de fallback + paletas por outfit/bufanda |
| 05w | `05_world_data.js` | **Sprites del mundo en RLE**: criaturas base, 4 jefes, ~40 objetos de estación |
| 05c2 | `05c2_sprite_engine.js` | Motor RLE alternativo: decodifica sprites, gorros y `drawNara()` |
| 05c3 | `05c3_nara_png.js` | Animaciones PNG de Nara y tinte de pelo por emoción |
| 05c | `05c_asset_sprites.js` | Registro de especies (tamaños/IA) + props por emoción |
| 05s | `05_sprites.js` | Guardarropa (`WARDROBE`), looks por defecto, migración de guardados |
| 05l | `05_levels.js` | **Los 27 mapas**, grafo de avance, orden de selección, diálogos y tips |
| 06 | `06_game_state.js` | Objeto global `Game`, 27 logros, guardado/carga |
| 07 | `07_player.js` | Física del jugador: salto con coyote/buffer, dash, wall-jump, emociones, estados de animación |
| 08 | `08_tiles.js` | Colisiones + elementos interactivos (resorte, botón, compuerta, cristal, interruptor) |
| 09 | `09_world_art.js` | Suelo procedural, decoración, faroles-guía, **tren independiente** |
| 10 | `10_boss.js` | Los 4 jefes: fases, patrones, ondas, clones, pilares |
| 11 | `11_particles.js` | Sistema de partículas |
| 12 | `12_camera.js` | Cámara con límites y sacudida |
| 13 | `13_ui_helpers.js` | HUD, toasts, subtítulos, desbloqueo aleatorio de prendas |
| 14 | `14_render.js` | Dibujo por capas del frame completo |
| 15 | `15_level_manager.js` | Carga de niveles, **secuencia animada de puerta**, completado y rutas |
| 16 | `16_cinematics.js` | Diálogos con retratos, intro con viñetas animadas, 3 finales |
| 18 | `18_input.js` | Teclado, `justPressed`, avance de cinemáticas |
| 19 | `19_game_loop.js` | Bucle `requestAnimationFrame` con delta time |
| 20 | `20_screens.js` | Navegación de pantallas, selección de niveles por mundos |
| 21 | `21_options.js` | Volumen, sacudida, asistencia, FPS |
| 22 | `22_controls_remap.js` | Remapeo en vivo |
| 23 | `23_customize.js` | Pantalla de personalización con vista previa animada |
| 24 | `24_achievements.js` | Logros |
| 25 | `25_upgrades.js` | Tienda de 6 mejoras |
| 26 | `26_multiplayer.js` | Co-op local |
| 27 | `27_ui_wireup.js` | Cableado de botones, incluyendo sala remota |
| 30 | `30_memory_cinematics.js` | Escenas de recuerdo y cierres por nivel |
| 37 | `37_online_multiplayer.js` | Cliente de relay remoto experimental |
| 28 | `28_boot.js` | Arranque: `initUI()` + `showMainMenu()` + loop |

**Patrón de datos:** un objeto global `Game`, entidades planas, sin clases.
El render consulta `SpriteEngine` que devuelve canvas cacheados.

#### 4. El personaje: motor de sprites de Nara

Se conservan el modelo, hitbox, animaciones, vestuario y controles de Nara. En
v12.8 se aplica un tinte selectivo a los píxeles de pelo según la emoción activa
y se elimina la sombra de contacto bajo su sprite.

##### 4.1 Animación PNG y fallback RLE

Los PNG de `assets/char/` alimentan las animaciones idle, run y jump, en
direcciones east/west. El motor RLE conserva poses y un fallback de arranque;
el motor PNG principal parte de frames de 48×48 px con línea base en 38.
El tinte de cabello se cachea por frame y emoción para mantener estable el
render; si el navegador no permite leer un canvas local, dibuja el PNG original.

El fallback RLE usa **paleta de roles**:

```
O contorno · S/D piel · H/h/H2 pelo · C/c chaqueta · W cuello blanco
F/f bufanda · Y/y franja de bufanda · K/k falda · P/p leggings · B/b botas
```

Cada frame se comprime como RLE `[índice, longitud, ...]` en
`05_nara_data.js` (~110 KB para 11 animaciones × 2 direcciones). El índice
255 = píxel transparente.

##### 4.2 Recoloreo por prioridad (05c2_sprite_engine.js)

`SpriteEngine.naraLUT(emotion, outfit, scarf)` construye la paleta final
del frame con esta prioridad:

```
OUTFIT equipado  >  BUFANDA equipada  >  EMOCIÓN activa  >  color ancla base
```

- **Sin prendas equipadas**, la ropa de Nara se tiñe con la emoción
  (ira=rojos, calma=azules/turquesa, miedo=púrpura, alegría=verdes):
  retroalimentación visual del estado activo.
- **Con un atuendo equipado**, esa prenda conserva SU color fijo en el
  juego (así la personalización "se ve" siempre).
- Las **bufandas** funcionan igual; `default` = reactiva a la emoción.
- El resultado se cachea por `(anim|dir|frame|emoción|outfit|bufanda)`:
  repintar un frame cacheado cuesta cero.

##### 4.3 Estados de animación

`07_player.js` elige el estado cada frame; `SpriteEngine.drawNara()` lo
traduce a animación (fps por animación en `NARA_DATA.anims`):

| Estado del jugador | Animación |
|---|---|
| `idle` / `walk` / `run` | idle (respiración) / run al 50 % / run (12 fps) |
| `jump` / `djump` / `fall` | jump (no-loop) / jump avanzado / fall (loop) |
| `dash` / `wall` | dash (3 frames, loop rápido) / wall slide |
| `hurt` (v9) | herida al recibir daño (20 frames) |
| `crouch` / `lookup` / `interact` | agachado / mirando arriba / usando la cinta |
| `victory` (v9) | celebración al abrirse la puerta y en la intro |

La escala de dibujo es `NARA_DRAW_SCALE = 1.35` (~41 px de alto) con el
hitbox físico intacto de 18×26: el personaje se ve más grande sin romper
la física. El squash & stretch del aterrizaje y el estiramiento del salto
se aplican anclados a los pies (`fx`).

##### 4.4 Personalización

`WARDROBE` (05_sprites.js) define 3 categorías: **outfit** (8 atuendos que
recolorean la ropa actual), **scarf** (7 bufandas) y **hat** (6 gorros
discretos dibujados como overlay de píxeles). Las prendas se compran con
puntos de memoria o se desbloquean cada 10 fragmentos
(`unlockRandomAccessory`). Los guardados antiguos del chibi se migran
automáticamente (`06_game_state.js`).

#### 5. Niveles (05_levels.js)

Cada mapa es una rejilla ASCII de 120×18 tiles de 28 px. Letras:

```
. aire   # suelo   B barrera (dash)   H oculta (miedo)  Y cristal frágil
G compuerta (botón O)   J resorte   O botón   Z interruptor de emoción
W agua (calma)   ^ viento (alegría)   V válvula→vapor   X pinchos
F fragmento   C checkpoint   E criatura   T farol   P spawn   D puerta
```

**Reglas de diseño validadas** (scripts/validate_levels_v9.py): salto
normal ~3.7 tiles de alto / ~5 de ancho; doble salto +3; resorte ~6.
Un **solver BFS con las habilidades del juego** verifica que la puerta D y
TODOS los fragmentos F son alcanzables desde P en los mapas de campaña (los
mapas de la v7 tenían filas de ancho irregular que creaban huecos
invisibles en los bordes: el normalizador los corrigió).

Los 21 de campaña: L1 Andén Cero · L2 Vías Olvidadas · L3 Eco Menor (jefe) ·
L4 Estación Marea · L5 Cavernas Reflectantes · L6 Guardián del Silencio (jefe) ·
L7 Voltaje Nocturno · L8 Pasillo Inverso · L9 Espejo Roto (jefe) · L10 Brisa Alta ·
L11 Cumbre Tormentosa · L12 La Voz Original (jefe final) · L13 Estación Espejo ·
L14 Vía del Cielo · L15 Depósito de Agua · L16 Jardines Colgantes ·
L17 Cámaras de Control · L18 Pasillo de lo No Dicho · L19 Precipicio de Errores ·
L20 Sala de Espera · L21 La llamada que sí llega. S1–S6 son secretos.

L19 se organiza en tramos horizontales con huecos de tres o cuatro tiles,
repisas de aterrizaje, tres checkpoints y una barrera central para dash. Los
fragmentos quedan a altura de salto normal; las plataformas H son un desvío.

Los secretos se desbloquean: S1 con 6 niveles completados, S3 al vencer
al Guardián, S4 al vencer al Espejo Roto y S2 al terminar la campaña.

#### 6. Física y correcciones v9 (07_player.js / 08_tiles.js)

- **Salto variable con coyote time** (7 frames) y jump buffer (8).
- **FIX RESORTE (dos causas):**
  1. *Detección*: los elementos de suelo (J/O/Z) viven en la fila donde
     descansan los pies; el escaneo antiguo solo miraba los tiles del
     cuerpo y **nunca veía el resorte al pisarlo**. Ahora se escanea
     también la fila de los pies (`feetTy`).
  2. *Recorte*: el salto variable multiplicaba `vy × 0.45` cada frame al
     no mantener ESPACIO, matando el impulso externo en 4 frames. El
     resorte ahora activa `noCut = 34` frames: el lanzamiento sube los
     ~6 tiles diseñados y recarga el doble salto de ALEGRÍA.
- **Hurt**: recibir daño muestra la animación de herida 20 frames.
- Dash de IRA: destruye barreras B y golpea jefes/criaturas; estela de
  afterimages.
- Agua (CALMA) = superficie caminable; viento (^) con ALEGRÍA = ascensor;
  válvula (V) calentada con dash de IRA + CALMA = columna de vapor.

#### 7. Criaturas y jefes

**8 especies** (`SPECIES` en 05c): Brasita, Ratico y Farolín patrullan el
suelo; Gotita y Ferrus son lentas/acorazadas; Voltio, Pétalo y Hueso
vuelan con balanceo senoidal. Farolín usa pixel-art procedural de una criatura
baja con luz de farol y reemplaza al antiguo Vigía humanoide. Se dibujan a 1.5× su tamaño base (v9 más
grandes) con caja de daño justa (`hitW/hitH`). El **eco fantasma** de los
secretos se dibuja a mano con ojos que siguen al jugador.

**4 jefes** (10_boss.js), cada uno con identidad propia:

| Jefe | Mecánica | Fases |
|------|----------|-------|
| Eco Menor (L3) | Disparos: triple dirigido → ráfaga radial → lluvia celeste | 3 |
| Guardián del Silencio (L6) | SIN proyectiles: sismo telegrafiado con indicador de impacto, embestida, pilares de silencio | 3 |
| Espejo Roto (L9) | Alterna un clon con embestida telegrafiada y un cambio de flanco cercano | 3 |
| La Voz Original (L12) | **Mezcla**: fase 1 disparos, 2 sismo, 3 clones, 4 todo a la vez | 4 |

Todos se golpean con dash de IRA; tras cada ataque queda una ventana de
castigo (`recover`). El Espejo tiene 8 HP por fase, cambia de lado de forma
previsible y no abandona el área visible. Los enemigos terrestres alinean los
pies con la plataforma y los mapas de sprite se amplían antes de dibujarse para
evitar recortes.

#### 8. Música real (02_audio.js)

`Music` gestiona dos `<audio>` alternos con **crossfade de 0.8 s** y loop.
Se usa HTMLAudio (no WebAudio decode) porque funciona en `file://` donde
`fetch` está bloqueado. El mapa de pistas:

| Clave | Archivo | Dónde suena |
|-------|---------|-------------|
| `menu` | menu.mp3 (Maelstrom Pursuit - Menu Theme) | menú y selección |
| `ira`/`calma`/`miedo`/`alegria` | 4 temas por emoción | niveles según su mundo |
| `secreto` | farming clavel (1) | niveles S* |
| `boss` | Crusider Fight (Heavier Rhythm) | jefes 1-3 |
| `finalboss` | Belzebu Get DOWN!! | jefe final |
| `ending` | Revenge Song | cinemática final |

`loadLevel()` elige la pista (secreto > jefe > emoción del nivel);
`showMainMenu()` restaura el tema del menú. Los sliders de OPCIONES
controlan `Music.setVol()`. Los **efectos** (salto, dash, moneda, jefe...)
siguen sintetizándose con osciladores Web Audio (tabla `Audio.sfx`).

#### 9. Renderizado (14_render.js)

Orden por frame: cielo/parallax por emoción → tren (detrás de tiles) →
tiles con bordes por emoción → props de estación → faroles-guía con
paneles → fragmentos → criaturas → jefes → jugadores → partículas →
niebla → HUD (DOM). Los tiles `C`/`D`/`G`/`J`/`O`/`Z`/`Y`/`T` usan los
**sprites de estación** de WORLD_DATA (farol encendido/apagado, puerta de
4 frames animada al salir, compuerta, resorte comprimido, botón, palanca,
cristal agrietado en 3 etapas).

**Secuencia de puerta** (15_level_manager.js): al tocar la puerta, Nara camina
sola (`walk`), celebra (`victory`) mientras se abren las hojas, es absorbida y
la pantalla funde al cierre narrativo. Repetir un nivel vuelve a presentar su
escena aunque el recuerdo ya figure como visto; el registro coleccionable se
guarda por separado.
El progreso usa `LEVEL_NEXT` y `next`, nunca la posición de los niveles en el
archivo. `LEVEL_SELECT_ORDER` controla solo la presentación del menú.

#### 10. Interfaz, ambiente y paleta

La versión 12.9 usa colores planos más claros: terracota, jade, lavanda mineral,
musgo, pizarra y cobre cálido. Se eliminaron degradados de CSS y canvas; los
mundos se distinguen con bloques, texturas de suelo y siluetas, no con neón.

La versión 12.7 añade ilustraciones originales para Eco Menor, Espejo Roto y sus criaturas asociadas. El modo co-op es temporal por sesión: regresar al menú o pulsar JUGAR inicia modo individual; CO-OP LOCAL activa P2 de manera explícita.

En v12.8 el vapor de una válvula caliente eleva al jugador mientras permanece
dentro de la columna, con un límite de seis tiles medido desde el inicio de ese
impulso. Salir de la columna reinicia la referencia para otro ascenso.
Espejo Roto mantiene distancia de seguimiento y solo acepta dash durante una
recuperación visible; sus fases conservan ataques anunciados y copias.

Al completar un nivel con recuerdo, se borra el aviso de finalización antes de
abrir la escena. El horizonte es una placa plana, sin degradado ni franja que
se pueda confundir con una barra de progreso.

Los jefes importados se organizan bajo `assets/bosses/`. Cada clip es un grupo
de cuadros PNG con alpha; `js/38_boss_animations.js` selecciona el estado de
reposo, aviso, ataque, golpe o disolución según la máquina de estados del jefe.
Los GIF originales se conservan en `source_gifs/` y no se usan en runtime.
Los carteles de L2 y L15 se leen con E y explican resorte y vapor limitado.

La intro del jefe calcula cuánto permanece cada línea a partir de su longitud
(2.2–4.5 s) para que se alcance a leer. Las cinemáticas del jugador avanzan con
tecla, así que el jugador decide cuándo continuar.

Los motivos originales generados con Web Audio se llaman «Puerta de andén»,
«Hilo de cinta», «Vapor ascendente» y «Lectura de cartel».

#### 10.1 Co-op remoto experimental

`server/relay.js` forma salas de dos personas; `js/37_online_multiplayer.js`
retransmite posiciones y apariencia a 20 Hz aproximados. El anfitrión inicia y
la otra PC sigue el nivel que anuncia. Para jugar en distintas redes se necesita
un relay público y conexión `wss://` mediante TLS. Actualmente cada PC simula
por separado enemigos, objetos, daño, jefes y progreso: la sincronización de
autoridad y guardado compartido aún no está implementada.

#### 11. Guía del jugador

Los **faroles-guía** (`T` + `GUIDES` en 09_world_art.js) muestran un
panel grande al acercarse que enseña la mecánica de cada nivel (fragmentos,
resortes, compuertas, válvulas). El TIP del inicio de nivel y los retratos
de diálogo complementan la enseñanza.

#### 12. Cómo modificar cosas (cheat-sheet)

| Quiero... | Toca... |
|---|---|
| Cambiar colores de UI | variables `:root` de `css/styles.css` |
| Cambiar un mapa | datos ASCII o generador documentado en `05_levels.js` (luego audita suelo y ruta) |
| Añadir una prenda | paleta en `05_nara_data.js` + entrada en `WARDROBE` |
| Añadir una criatura | sprite en `05_world_data.js` + entrada en `SPECIES` + `LEVEL_ENEMY_VARIANTS` |
| Cambiar un tema musical | MP3 en `assets/musica/` (mismo nombre) o `MUSIC_TRACKS` |
| Ajustar física | constantes `CFG` en `01_config.js` |
| Añadir un jefe | tipo en `10_boss.js` (`chooseAttack`/`updateBoss`) + sprite `b_*` |
| Ajustar la sala remota | `js/37_online_multiplayer.js` + relay `server/relay.js` |

---

## Fuente: `docs/GUION_HISTORIA_COMPLETA.md`

### EMO-SHIFT TRAVEL — Guion de la historia

**Versión narrativa 13.0 · octubre de 2026**

Este documento contiene únicamente la historia, sus personajes y sus diálogos. No describe controles, reglas ni diseño de escenarios.

#### Personajes

**Nara** creció creyendo que podía resolver cualquier problema si se esforzaba lo suficiente. Le cuesta pedir ayuda y suele interpretar el silencio de los demás como una respuesta definitiva.

**Tomás, su hermano mayor**, aprendió a hacerse cargo antes de saber cómo hablar de lo que sentía. Trabajó turnos largos durante la enfermedad de su madre y ocultó el miedo detrás de listas, horarios y frases prácticas. No abandonó a Nara: se marchó después de una discusión porque creyó que su presencia solo sumaba otra obligación.

**Mamá** permanece en el centro de sus recuerdos, aunque rara vez habla en ellos. Es una persona concreta, con cansancio, humor y deseos propios; no un motivo para que sus hijos compitan por quién sufre más. Años después de las citas y las cuentas, está mejor y vive cerca de una tía. La familia sobrevivió, pero dejó conversaciones pendientes.

**La Voz** es la grabación de Tomás atravesada por los recuerdos de Nara. **La Figura** es el silencio que ella construyó alrededor de lo ocurrido. Ninguna de las dos es un monstruo real ni sustituye al hermano vivo.

#### Prólogo — La cinta

**NARRADOR:** En la casa de Nara había una lista pegada al refrigerador: citas, medicamentos, mercado, recibos. Al lado, con otra letra, alguien escribía chistes malos para que mamá los encontrara al volver.

**NARRADOR:** De niñas, Nara y Tomás caminaban juntos a casa. Compartían una empanada cuando alcanzaba el dinero y escuchaban la misma cinta en un reproductor que a veces se trababa. Tomás grababa saludos, imitaciones de locutores y canciones que ninguno sabía terminar.

**NARA:** Cuando mamá enfermó, Tomás empezó a trabajar por las noches y a acompañarla a las citas durante el día. Yo seguí con el colegio, los entrenamientos y la idea absurda de que, si no preguntaba, todo seguía normal.

**NARRADOR:** El cansancio convirtió las tareas en cuentas. Quién había faltado al trabajo. Quién debía pagar el transporte. Quién había vuelto tarde. Quién podía dormir cuatro horas más.

**NARA:** Le escribí desde el colegio: “¿Vas a venir hoy?”. No contestó. Cuando llegó, yo ya estaba enfadada. Él tampoco preguntó cómo me había ido.

**TOMÁS, EN LA CINTA:** Nara, si encuentras esto, no quiero que pienses que me fui porque dejé de quererte. No sabía cómo quedarme sin prometer cosas que no podía cumplir. Voy a dejarte el número de la tía Clara. Cuando quieras, llámame. No tienes que preparar un discurso.

**NARRADOR:** La cinta se corta antes del número. Nara no recuerda haberla guardado. Pone el reproductor sobre la mesa, cierra los ojos y vuelve a escuchar.

**LA FIGURA:** Hay palabras que no dijiste. Las otras personas no pueden oírlas por ti.

**NARA:** Entonces las voy a buscar. No para cambiar lo que pasó. Para dejar de completar su silencio con mis propios miedos.

#### Acto I — La casa que se volvió horario

**MAMÁ:** ¿Ya comieron?

**TOMÁS:** Sí, ma.

**NARA:** No, pero podemos hacerlo juntos cuando vuelvas.

**NARRADOR:** Esa noche nadie comió a la misma hora. Nara guardó su porción en un recipiente. Tomás dejó una nota en el refrigerador: “No olvides la cita del jueves”. Nara leyó la nota como una orden. Tomás la escribió porque tenía miedo de olvidarla.

**NARA:** Me molestaba que tomara decisiones por todos. No entendía que lo hacía porque sentía que, si soltaba una sola cosa, todo iba a caerse.

**TOMÁS, RECUERDO:** No puedo pedir otro turno libre. Ya debo dos.

**NARA, RECUERDO:** Siempre hay algo más importante que nosotros.

**TOMÁS, RECUERDO:** No digas eso.

**NARRADOR:** La puerta se cerró. Ninguno de los dos sabía que esa frase sería la última que recordarían durante mucho tiempo.

#### Acto II — Lo que cada uno creyó

**NARRADOR:** Tomás se quedó una temporada en casa de la tía Clara para aceptar trabajo cerca del hospital. Nara vio una cama vacía y entendió que él había elegido marcharse. Tomás miró el teléfono cada noche y creyó que Nara estaba mejor sin recibir noticias suyas.

**NARA:** Yo decía que estaba bien para que nadie me preguntara. Después me enfadaba porque nadie preguntaba.

**TOMÁS, RECUERDO:** Si la llamo, va a pensar que quiero que me perdone sin escucharla.

**NARA:** Si no llamaba, yo pensaba que no me extrañaba.

**LA FIGURA:** Una interpretación puede parecer un recuerdo cuando se repite suficientes veces.

**NARA:** ¿Y si sí me dejó?

**LA FIGURA:** Puede que se haya ido. Eso no te cuenta todo lo que sentía.

#### Acto III — La sala de espera

**NARRADOR:** Nara recuerda el café que se enfriaba sobre el mostrador, las chaquetas húmedas y las mandarinas que su madre llevaba en una bolsa. Recuerda a Tomás contando monedas para el autobús. Recuerda que él no se comió su fruta hasta que ella aceptó la mitad.

**TOMÁS, RECUERDO:** Si nos toca esperar, al menos inventemos una historia para cada persona que salga.

**NARA:** A la señora del paraguas le dieron una noticia buena. Se nota porque por fin dejó de apretar los dientes.

**MAMÁ:** ¿Y al señor que salió con el periódico?

**NARA:** Él va a llamar a alguien con quien lleva mucho tiempo sin hablar.

**NARRADOR:** Mamá se ríe. Tomás también. La risa no cura la enfermedad ni paga las cuentas; por un momento, les recuerda que todavía son una familia y no una lista de tareas.

**NARA:** Había momentos buenos. No necesito negar los malos para conservarlos.

#### Acto IV — El espejo

**ESPEJO ROTO:** ¿Pensaste que me fui porque dejaste de importarme?

**NARA:** Sí. No sabía de tus turnos ni de tus cuentas. Debí preguntarte.

**ESPEJO ROTO:** Yo también debí llamar.

**LA VOZ:** Tú recuerdas que yo nunca contesté.

**NARA:** Recuerdo que esperaba una respuesta.

**LA VOZ:** Yo recuerdo el mensaje. Lo leí entre un turno y otro. Pensé en responder al salir y me quedé dormido en el bus.

**NARA:** Para mí, tu silencio fue una decisión.

**LA VOZ:** Para mí, tu mensaje fue una pregunta que me daba miedo contestar mal.

**NARRADOR:** Ninguno tenía la historia completa. Los recuerdos no cambian los hechos; cambian el borde que cada uno dibujó alrededor de ellos.

**NARA:** Dejé de buscar al hermano que nunca se equivocaba. También dejé de culparme por no haber adivinado lo que no dijiste.

**LA VOZ:** Yo no necesitaba que adivinaras. Necesitaba aprender a decirlo.

#### Interludio — Lo que pesaba en silencio

**ECO MENOR:** Yo también guardé cosas que no sabía decir. Cuando callé, pensé que así te protegía.

**NARA:** También tuve miedo. No quiero que el silencio decida por nosotros.

**ECO MENOR:** Entonces escucha antes de devolverme a la cinta.

**GUARDIÁN:** Cuidarla me hizo sentir grande, hasta que me cansé. Después me avergoncé de estar cansado.

**NARA:** Querer a mamá no debería obligarnos a cargar todo a solas.

**GUARDIÁN:** Nadie me preguntó cuánto podía sostener.

**LA VOZ:** La grabación termina aquí. No sé cómo empezar después de tantos años.

**NARA:** Podemos empezar sin arreglarlo todo hoy. Dime qué necesitas.

**LA VOZ:** Que me escuches… y que también me cuentes cómo fue para ti.

**NARRADOR:** El cansancio no convierte el cuidado en culpa; contar lo que pesa puede abrir una forma distinta de acompañarse.

#### Acto V — La llamada pendiente

**NARRADOR:** En la cinta hay una dirección escrita a mano, casi borrada por el tiempo. Nara llama a la tía Clara. No pregunta quién tuvo la culpa. Pregunta si Tomás sigue usando el mismo número.

**TÍA CLARA:** Sí. Pero llama cuando estés lista. No tienes que llegar con todo resuelto.

**NARA:** No sé qué decir.

**TÍA CLARA:** Puedes empezar por eso.

**NARRADOR:** Nara ensaya varias frases y las descarta. Al final solo deja que el teléfono suene.

**TOMÁS:** ¿Nara?

**NARA:** Sí. Soy yo.

**TOMÁS:** Escuchaste la cinta.

**NARA:** Sí. La parte que se oye. Y la parte que te tocaba decirme en persona.

**TOMÁS:** Lo siento. Me fui porque no sabía quedarme sin romperme. No es una excusa. Debí llamarte.

**NARA:** Yo también pude llamarte. Pasé años esperando que empezaras tú.

**TOMÁS:** ¿Cómo está mamá?

**NARA:** Mejor. Sigue guardando mandarinas en la misma bolsa. Preguntó por ti el domingo.

**TOMÁS:** ¿Puedo verla?

**NARA:** Sí. Pero primero quiero que nos veamos tú y yo. Sin convertirlo en una reunión para arreglarlo todo.

**TOMÁS:** Está bien. ¿Mañana?

**NARA:** Mañana.

#### Clímax — La voz completa

**LA FIGURA:** Si lo escuchas, puede volver a irse.

**NARA:** Sí. No puedo controlar lo que haga después de contestar.

**LA FIGURA:** Podrías quedarte con la versión en la que nada cambia.

**NARA:** Esa versión también me duele. Prefiero conocer la verdad, aunque no tenga un final perfecto.

**LA VOZ:** Nara, no te llamo para que olvides. Te llamo porque todavía eres mi hermana.

**NARA:** Y tú sigues siendo mi hermano. Eso no borra lo que nos hicimos. Nos deja decidir qué hacemos ahora.

**NARRADOR:** La cinta llega al final. No aparece una promesa de que nunca volverán a discutir ni una explicación capaz de devolver los años. Solo una cita para mañana y dos personas que, por fin, dejaron de hablar con una ausencia.

#### Nota de enfoque narrativo

La historia trata el cansancio del cuidado, la presión económica, el miedo y la distancia como experiencias que merecen escucha, no como diagnósticos. Los personajes preguntan, reconocen cómo vivieron los hechos y ofrecen apoyo práctico sin exigir una reconciliación inmediata. El enfoque toma como referencia pautas públicas de escucha, empatía y apoyo a cuidadores de [CDC](https://www.cdc.gov/emotional-well-being/conversations-matter/index.html), [APA](https://www.apa.org/pi/about/publications/caregivers/practice-settings/intervention/principles.aspx) y [OMS](https://www.who.int/publications/i/item/9789241548205).

#### Desenlaces

##### A — Reencuentro

**TOMÁS:** Llegué temprano. No sabía si todavía te gustaba el café dulce.

**NARA:** Ya no. Pero agradezco que lo preguntes.

**TOMÁS:** Puedo aprender de nuevo.

**NARA:** Podemos. Despacio.

**NARRADOR:** No se abrazan para borrar nada. Se sientan a la mesa y comienzan por una conversación pequeña, sin cuentas ni horarios entre ellos.

##### B — El andén olvidado

**NARRADOR:** La tía Clara guarda otra grabación: una conversación en la que Tomás cuenta lo mucho que extrañaba las historias de Nara en la sala de espera. Nara escucha hasta el final y descubre que algunas palabras de cariño sí llegaron, aunque no a tiempo.

**NARA:** No necesitaba ser la única que te extrañaba. Necesitaba saberlo.

**TOMÁS:** Ahora lo sabes. Y voy a decírtelo también cuando no haya una cinta de por medio.

**NARRADOR:** El pasado no se vuelve fácil. Se vuelve compartido.

##### C — Resonancia perfecta

**NARRADOR:** Nara y Tomás escuchan juntos todas las grabaciones: chistes, silencios, discusiones y saludos para mamá. Al final graban una nueva cinta entre los tres.

**MAMÁ:** ¿Y qué van a decir cuando la escuchen dentro de diez años?

**NARA:** Que no esperamos a estar de acuerdo en todo para volver a hablarnos.

**TOMÁS:** Y que mamá todavía guardaba las mandarinas en una bolsa imposible.

**MAMÁ:** Esa bolsa es perfecta.

**NARRADOR:** La grabación termina con sus risas, sin una voz tapando a la otra. El viaje no los devuelve a quienes eran. Les deja elegir, con cuidado, quiénes quieren ser ahora.

#### Créditos narrativos

**NARRADOR:** Para quien cuida a alguien, para quien se fue sin saber despedirse, para quien tiene un mensaje pendiente y para quien no puede volver a llamar: pedir ayuda también es una forma de querer. Ninguna familia cabe entera en una sola grabación.

---

## Fuente: `docs/PROMPT_UNITY_2D.md`

### PROMPT — Reconstruir EMO-SHIFT TRAVEL v13.0 en Unity 2D

> Copia este documento completo como prompt para una IA (o úsalo como
> especificación de equipo) para reconstruir el juego en **Unity 2D**
> con todo el contenido de la versión HTML v12.9 "Voces que vuelven".
> Está escrito para ser autónomo: no necesita contexto previo.

---

Eres un desarrollador senior de Unity 2D. Reconstruye **EMO-SHIFT TRAVEL**,
un plataformero de puzles donde el jugador cambia de emoción en tiempo real
y cada emoción cambia la física y las reglas del mundo. Entrega un proyecto
Unity (2022.3 LTS o superior, URP o 2D renderer por defecto) con la
estructura descrita abajo. El juego debe ser 100 % jugable con teclado.

#### 1. Identidad y tono

- Título: EMO-SHIFT TRAVEL — Viaje de Recuerdos. Estación de tren surrealista.
- Nara, joven con chaqueta azul marino, bufanda roja con franjas amarillas,
  falda esmeralda y botas marrones, busca la voz de su hermano en una cinta
  rota recorriendo el "Andén Cero".
- Paleta visual: azul tinta, cobre apagado `#bd8067`, lavanda ceniza `#85889c`, jade gris `#63877f` y marfil cálido. Mantén saturación controlada, fondos profundos y cero neón. Separa el color de escena de la paleta de Nara.
- Referencias: Celeste (game feel), Gris (emociones = paletas), Animal Well
  (secretos), SANABI (ganchos de historia).

#### 2. Mecánica central: emociones

Cuatro estados intercambiables con las teclas 1-4 (reasignables). Cada uno
modifica la física y el color del mundo (lerp de paleta en 0.5 s):

| Emoción | Nombre | Cambia | Uso en puzzles |
|---|---|---|---|
| Ira | IRA · BRASA | +12 % velocidad, habilita DASH (Shift, 9.8 px/f, cooldown 26 f) | Romper barreras B, golpear jefes/criaturas, calentar válvulas V |
| Calma | CALMA · MAREA | caída lenta (1.7 px/f), camina sobre agua W | Cruzar lagos, flotar en columnas de vapor |
| Miedo | MIEDO · VOLTAJE | plataformas ocultas H se vuelven sólidas, pared desliza | Puentes invisibles, wall-jump |
| Alegría | ALEGRÍA · BRISA | doble salto (-9.8 px/f), corrientes ^ te elevan | Ascensores de viento, huecos amplios |

**Resonancia Emocional**: combinar emociones en secuencia. Ejemplo: calentar
una válvula (dash de Ira sobre V) crea 5 tiles de vapor sobre ella durante
4 s; flotar en el vapor con Calma sube al jugador.

#### 3. Física del jugador (valores exactos)

Tile = 28 px. Hitbox 18×26 (agachado 18×16). Constantes (unidades px/frame
a 60 fps, usar Fixed timestep 0.0167):

```
gravedad 0.55 · caída máx 11 · aceleración 0.7 · velocidad máx 3.8
fricción suelo 0.78 · aire 0.94
salto -10.8 · corte de salto ×0.45 (SOLO saltos iniciados por el jugador)
coyote 7 f · buffer 8 f
wall-slide 2.2 · wall-jump ±6.8 / -10.2 · lock 8 f
dash 9.8 · duración 10 f · cooldown 26 f
doble salto -9.8 · caída lenta Calma 1.7
RESORTE: -13.5 con noCut 34 f (el impulso NUNCA se recorta) — regla crítica
viento (^, con Alegría): vy = -7 mientras se solapa
vapor: vy = -6.2 mientras se solapa
```

Reglas de diseño de niveles: salto ≈ 3.7 tiles alto / 5 ancho; doble salto
+3; resorte ≈ 6. **Todo nivel se valida con un solver**: desde el spawn P se
deben alcanzar la puerta D y TODOS los fragmentos F.

#### 4. Personaje: Nara (animaciones y personalización)

- Sprite base 40×36, pivote en los pies (baseline y=34), vista lateral.
- **11 animaciones**: idle (4 f, 6 fps), run (8 f, 12 fps), jump (3 f),
  fall (3 f), dash (3 f), hurt (2 f), crouch (2 f), wall (2 f), lookup (1 f),
  interact (2 f, escucha la cinta), victory (2 f, celebra) — cada una con
  volteo east/west (o Animator con flipX).
- Animaciones de historia: usa interact/lookup/run/victory en la intro y
  cinemáticas (ver §10).
- **Personalización por recoloreo de zonas** (SpriteRenderer + paleta o
  shader swap): ropa de Nara se tiñe con la emoción activa POR DEFECTO;
  si equipa un atuendo, esa prenda mantiene su color. Zonas: chaqueta C,
  falda K, leggings P, botas B, bufanda F+franja Y, pelo H.
  - 8 atuendos: Reactiva (por emoción), Abrigo largo, Chaqueta corta,
    Chaleco vintage, Buzo del andén, Vestido baya, Uniforme de estación,
    Noche estrellada.
  - 7 bufandas: Reactiva, Roja, Azul, Verde, Dorada, Púrpura, Nieve.
  - 6 gorros: ninguno, Gorra, Gorro de lana, Flor, Corona, Aureola.
  - Se compran con puntos de memoria (◆) o se desbloquean cada 10 fragmentos.
  - SIN bordados ni capas ajenas: solo recoloreo de la ropa actual + gorros.

#### 5. Niveles (27 mapas definidos)

La selección visual usa `LEVEL_SELECT_ORDER`; la progresión jugable usa el
grafo `LEVEL_NEXT` y los campos `next`. No deducir destinos del orden de
declaración de niveles. Niveles sin ruta explícita terminan su rama. L6 abre
L15 o L17→L18 y ambas rutas convergen en L7; L10 abre L11 o L16; L11 abre
L12, L14 o L19, y L19→L20→L21→L12. Mantener los 6 secretos y sus
condiciones de desbloqueo.

L19 debe conservar tramos de plataformas seguros, huecos cortos con repisas
de aterrizaje, tres checkpoints y una barrera central que enseñe dash. Los seis
fragmentos deben estar a una altura alcanzable con salto normal; H solo abre
un desvío opcional.

Tilemap por nivel, tiles de 28 px (escala 1 unidad = 28 px recomendado).
Chars → tiles: `#` suelo · `B` barrera rompible (dash) · `H` oculta (Miedo)
· `Y` cristal frágil (45 f pisado) · `G` compuerta (abre con botón O) ·
`J` resorte · `O` botón · `Z` interruptor de emoción · `W` agua ·
`^` viento · `V` válvula · `X` pinchos (muerte) · `F` fragmento ·
`C` checkpoint · `E` spawn de criatura · `T` farol guía · `P` spawn ·
`D` puerta de salida (requiere TODOS los F).

Mapas (120×18): L1 Andén Cero (tutorial) · L2 Vías Olvidadas (resortes) ·
L3 **Eco Menor** (jefe) · L4 Estación Marea (agua+válvula) · L5 Cavernas
Reflectantes · L6 **Guardián del Silencio** (jefe) · L15 Depósito de Agua ·
L7 Voltaje Nocturno (ocultas H) · L8 Pasillo Inverso (mezcla + viento) ·
L9 **Espejo Roto** (jefe) · L10 Brisa Alta · L16 Jardines Colgantes ·
L11 Cumbre Tormentosa · L12 **La Voz Original** (jefe final) · L13/L14
rutas alternativas (se desbloquean como bifurcación tras L9/L11) ·
L17 Cámaras de Control · L18 Pasillo de los No Dicho · L19 Precipicio de Errores ·
L20 Sala de Espera · L21 La Llamada que Sí Llega ·
S1 Habitación 0 (secreto: 6 niveles) · S2 Vacío Eterno (secreto: campaña) ·
S3 Andén Negativo (secreto: vencer Guardián) · S4 La Última Cinta
(secreto: vencer Espejo Roto).

#### 6. Elementos interactivos del suelo

- **Resorte J**: al pisarlo vy=-13.5 + noCut 34 f + recarga doble salto +
  partículas + squash&stretch. (Corregido: el impulso externo nunca se
  recorta con el corte de salto variable.)
- **Botón O** (pulsable, pulso rojo visible): abre TODAS las compuertas G
  del nivel para siempre (barras metálicas → marco vacío con luz verde).
- **Cristal Y**: cruje a los 16/32 f y se rompe a los 45 f pisado (3 sprites
  de agrietado), se recarga al reiniciar nivel.
- **Interruptor Z**: rota a la siguiente emoción al pisarlo.
- **Válvula V**: dash de Ira sobre ella → 4 s caliente → columna de vapor
  mientras Calma esté activa; el impulso acumulado se limita a seis tiles.
- **Checkpoint C**: farol apagado → encendido con halo; guarda respawn.
- **Puerta D**: cerrada (cerradura dorada) → haz de luz al completar →
  secuencia: Nara camina sola, celebra (victory), hojas corredizas se abren
  en 4 frames, es absorbida (escala → 0) y fundido a resumen de nivel.
  NUNCA dejar el juego congelado durante la transición.

#### 7. Criaturas (8 especies, IA simple)

Patrulla senoidal (ground: pegada al suelo, gira en los extremos; fly:
balanceo vertical). Daño por contacto; mueren al ser dasheadas con Ira.

| Especie | Modo | Velocidad | Tamaño dibujo |
|---|---|---|---|
| Brasita | suelo | 1.25× | 30 px (rápida, fuego) |
| Ratico | suelo | 1.15× | 24 px (rata del andén) |
| Gotita | suelo | 0.70× | 27 px (lenta, agua) |
| Ferrus | suelo | 0.50× | 27 px (acorazada, metal) |
| Voltio | vuelo | 1.35× | 30 px (chispa eléctrica) |
| Pétalo | vuelo | 0.95× | 30 px (flotante, naturaleza) |
| Hueso | vuelo | 0.90× | 30 px (cráneo errante) |
| Farolín | suelo | 0.85× | 36 px (criatura baja de musgo con luz cálida; reemplaza al antiguo Vigía) |

Reparto por mundo: Ira→Brasita/Ratico · Calma→Gotita/Pétalo ·
Miedo→Voltio/Hueso · Alegría→Pétalo · Secretos→Eco fantasma (espectro
translúcido con ojos que siguen al jugador).

Los enemigos terrestres apoyan los pies sobre suelo o plataformas sólidas.
Los voladores se ubican dentro del alcance normal de salto y conservan su
balanceo corto.

#### 8. Jefes (4, mecánicas ÚNICAS e intransferibles)

Golpeables SOLO con dash de Ira; ventana de castigo tras cada ataque;
barra de vida arriba; cambio de fase = nueva emoción + táctica.

1. **Eco Menor (L3, 8 HP, 3 fases)** — DISPAROS: fase 1 triple dirigido
   (proyectil con gravedad 0.22), fase 2 ráfaga radial de 8, fase 3 rayos
   celestes sobre el jugador + 2 dirigidos.
2. **Guardián del Silencio (L6, 14 HP, 3 fases)** — NUNCA dispara: sismo
   (se sitúa sobre ti 34 f con INDICADOR de círculo rojo en el suelo, cae,
   2 ondas de choque por el suelo que se saltan), embestida horizontal
   (telegrafía 26 f), pilares de silencio (fase 3: destructibles con dash,
   emiten anillos expandibles).
3. **Espejo Roto (L9, 8 HP por fase, 3 fases)** — alterna un clon cercano que
   anuncia su embestida y un cambio de flanco dentro del alcance de dash. Evitar
   destinos aleatorios fuera de cámara; tras el cambio queda una recuperación
   vulnerable. La fase invisible se limita al fundido breve de 18 frames.
4. **La Voz Original (L12, 20 HP, 4 fases)** — MEZCLA de los 3: fase 1
   disparos, fase 2 sismo, fase 3 clones/TP, fase 4 todo intercalado + 4
   orbes de emoción en órbita.

#### 9. Tren, guía y mundo

- **Tren independiente**: 3 vagones de 108×38 px cruzando el nivel a
  velocidad CONSTANTE (2.8 px/f, loop infinito) por rieles bajo el suelo
  principal, dibujado DETRÁS de los tiles. NUNCA retrocede ni depende del
  jugador; humo en la chimenea.
- **Faroles-guía T**: al acercarse muestran un PANEL GRANDE con el título
  de la mecánica y 2-3 líneas (fragmentos, resortes, compuertas, válvulas).
  Es la guía principal: nada de cajas pequeñas fáciles de perder.
- Props por emoción (decoración no colisionable): barriles/señales/engranajes
  (Ira), bancos/plantas (Calma), máquinas expendedoras, carteles.

#### 10. Historia, intro y finales

La escena narrativa de cierre asociada a un nivel se reproduce siempre al
completarlo y vuelve a mostrarse al repetirlo, aunque ya se hubiera registrado
el recuerdo. Mantener el requisito de fragmentos que abre la salida; registrar
el recuerdo es un estado separado de la escena. Se puede saltar con
Espacio/Enter/Esc. Las cinemáticas de jefe usan sus sprites correspondientes,
no placeholders circulares.

La trama trata una separación familiar reconocible: cuidados de una madre
enferma, dinero, turnos largos, cansancio, partidos perdidos, mensajes de voz y
llamadas aplazadas. Ambos hermanos hacen suposiciones, ocultan cuánto les cuesta
la situación y tienen responsabilidad en la ruptura y posibilidad de reparar.
Mantener el tono empático, sin simplificar el conflicto en una sola causa.

**Restricción de arte:** conservar exactamente el modelo, sprite, animaciones,
ropa base y comportamiento de Nara. Las mejoras visuales se aplican a fondos,
criaturas, jefes, props y cinemáticas.

- **Intro (13 beats)** con viñetas animadas: Nara idle (años de silencio) →
  interact con la cinta → lookup (aparece el Andén Cero) → run (viaje) →
  victory ("Estoy lista"). Avanza con Espacio/Enter; botón SALTAR.
- **Diálogos por nivel** con retratos (Nara con su sprite real; ??? como
  silueta; el HERMANO como Nara en azul con aura fría; los jefes con su
  silueta) y tips de mecánica al empezar.
- **3 finales** tras L12: A "Reencuentro" (ruta principal), B "El Andén
  Olvidado" (≥1 ruta o secreto), C "Resonancia Perfecta" (2 rutas + S1).
  Ver los 3 = logro "Finales".

#### 11. Audio

9 pistas MP3 (incluidas en el proyecto, 44.1 kHz, loop): menu (tema de
menú), ira/calma/miedo/alegria (un tema por emoción para niveles),
secreto, boss (jefes 1-3), finalboss, ending. AudioMixer con buses
Música/Efectos y crossfade de 0.8 s (dos AudioSources alternos). Los SFX
(salto, dash, moneda, herida, jefe, puerta, vapor, resonancia, logro) se
sintetizan o se toman de un pack libre. La música empieza tras el primer
input (política de autoplay/asset). Mapeo: nivel secreto>secreto, jefe>
boss/finalboss, resto>emoción del nivel, menú>menu.

#### 12. UI, metajuego y guardado

- Pantallas: Menú principal (logo de color sólido, 4 tarjetas de emoción, 8
  botones), Historia, Dificultad (FÁCIL 5 HP / NORMAL 3 / DIFÍCIL 2 con
  velocidad de enemigos ×0.7/×1.0/×1.3), **Selección de niveles agrupada
  por mundos** con badges (jefe rojo, secreto dorado, chip RUTA), Pausa,
  Game Over, Resumen de nivel (fragmentos/muertes/tiempo), Personalización
  con vista previa animada 3D→2D del look, Logros (27), Mejoras (6:
  alcance de dash, doble salto extra, caída lenta, radio de reveal, +HP,
  cooldown), Controles reasignables, Opciones, Co-op local (P2: flechas +
  Enter + Ctrl, look alternativo), Créditos.
- HUD: 4 slots de emoción con cooldown de dash, vida en pips, contador de
  fragmentos 0/total, nombre del nivel, pista de controles, toasts y
  subtítulos.
- **27 logros** incluyendo: primer fragmento/nivel/jefe, sin morir, 30 bajas
  con dash, 10 resortes, 5 botones, 15 cristales, 100 fragmentos, todas las
  rutas, los 6 secretos, los 4 jefes, jefe sin daño, speedrun (<90 s),
  los 3 finales, perfeccionista (mejoras al máximo).
- Guardado: JSON en persistentDataPath (nivel actual, desbloqueados,
  completados, puntos, mejoras, logros, look, opciones, finales vistos,
  estadísticas). Migración de guardados antiguos si cambia el formato.
- Economía: fragmento = 5 ◆, nivel = 30 ◆; prendas 30-400 ◆; mejoras 40-150 ◆.

#### 13. Arquitectura C# recomendada

```
Assets/
├── Scenes/  (Boot, MainMenu, Game, [1 escena por nivel o 1 escena + datos])
├── Scripts/
│   ├── Core/      GameManager (máquina de estados: Menu/Story/Cinematic/
│   │              Playing/Paused/Exit/GameOver/Victory), SaveSystem, EventBus
│   ├── Player/    PlayerController (Rigidbody2D cinemático o custom),
│   │              EmotionState, PlayerAnimator, CustomizationApplier
│   ├── World/     TileRules (B/H/Y/G/J/O/Z/W/^/V/X), LevelLoader (parse ASCII),
│   │              TrainConductor, GuideLamp, ExitDoor (corutina animada)
│   ├── Enemies/   CreatureBase + 7 subclases (patrulla/vuelo)
│   ├── Bosses/    BossBase + Menor/Guardian/Espejo/Voz (State machine)
│   ├── Audio/     MusicCrossfade, SfxSynth
│   └── UI/        ScreenRouter, LevelSelectGrid, WardrobeUI, Toasts
├── Art/     (sprites de Nara por carpeta de animación, tiles, criaturas, jefes)
├── Audio/   (9 MP3 + SFX)
└── Data/    (ScriptableObjects: EmotionDef, LevelDef, OutfitDef, BossDef)
```

Principios: física en FixedUpdate; recoloreo por MaterialPropertyBlock; el
nivel se carga desde el mismo formato ASCII de la versión HTML (120×18);
CADA módulo/clase comentado en español explicando qué hace y cómo ajustarlo.

#### 14. Plan de hitos

1. **Movimiento + 1 nivel** (física exacta de §3, tilemap, cámara, muerte).
2. **Emociones** (4 estados + dash + agua + viento + válvula + resorte noCut).
3. **Nara completa** (11 animaciones, guardarropa y recoloreo de pelo por emoción; mantener su modelo, hitbox, controles y animaciones; sin sombra de contacto bajo el personaje).
4. **Niveles 1-16 + rutas** con solver de validación automática.
5. **Jefes 1-4** con sus mecánicas exclusivas.
6. **Secretos + finales + logros + mejoras + guardarropa**.
7. **Audio + menús + paleta azul tinta y cobre apagado + pulido** (squash&stretch,
   partículas, screenshake configurable, toasts).
8. **QA**: 0 errores, 60 FPS, 27/27 niveles accesibles y completables, resorte/puerta/
   música verificados.

#### 15. Criterios de aceptación

- [ ] Los 27 mapas están accesibles por las condiciones correctas; el orden del menú no cambia el grafo.
- [ ] Cada nivel muestra su cierre narrativo al completarlo, incluso en repeticiones.
- [ ] Nara conserva sin cambios su modelo, sprites y animaciones.
- [ ] El resorte lanza ~6 tiles aunque no se mantenga el salto.
- [ ] La puerta anima walk→victory→apertura→absorción sin congelarse.
- [ ] Los 4 jefes tienen mecánicas distintas y el final mezcla las 3.
- [ ] La ropa reacciona a la emoción y la personalización recolorea la ropa
      actual (sin bordados) + gorros discretos.
- [ ] Suena el tema correcto por contexto con crossfade.
- [ ] El menú combina azul tinta, cobre apagado, lavanda ceniza, jade gris y marfil; la selección de niveles
      está agrupada por mundos.
- [ ] La intro muestra las animaciones de historia de Nara.

#### Nota de actualización · v12.9

Este bloque documenta la versión 12.9. Para el estado actual, consultar `docs/ACTUALIZACION_v13.0.md`, el [guion completo](GUION_HISTORIA_COMPLETA.md) y [referencias de arte](REFERENCIAS_Y_ARTE.md). Integra los PNG de jefes por estado; no reproduzcas los GIF fuente. Los colores son sólidos, sin neón ni degradados. L2/L15 usan carteles interactivos. L19 conduce al epílogo L20–L21 y luego al cierre. El vapor de caldera tiene un límite de seis tiles. Espejo Roto solo recibe daño durante recuperaciones visibles. El lobby online usa relay WebSocket; sincroniza avatares, no el estado de combate. El diálogo sensible se escribe con escucha y apoyo práctico, sin diagnosticar personajes ni presentar el juego como tratamiento. Mantén el guion narrativo separado de especificaciones mecánicas.


#### Nota de actualización · v13.0

Usa las secuencias terrestres de `assets/enemies/ground_v13/` para Brasita, Gotita, Ferrus, Ratico y Farolín. Mantén intactos los PNG y el comportamiento de Voltio, Pétalo y Hueso. Las cinemáticas usan planos anchos animados con objetos que explican la historia y poses ligadas al diálogo. Conserva controles, hitboxes, IA, físicas y modelo del personaje principal; sigue usando colores planos mate sin neón ni degradados.

---

## Fuente: `docs/REFERENCIAS_Y_ARTE.md`

### EMO-SHIFT TRAVEL v13.0 — Referencias y dirección de arte

**Grillo Studio** · Documento de apoyo · 2026

#### Estado de arte v13.0

La atmósfera de la estación usa carbón, tierra, musgo, pizarra, terracota,
jade y cobre. Los tonos del suelo y la interfaz subieron de luminosidad y
conservan separación para leerse en pantallas oscuras. No se usan colores neón
ni degradados; cada material utiliza colores sólidos y textura pixelada. Los
recuerdos se distinguen por siluetas y objetos además del color. El pelo se tiñe por emoción desde el sprite
original y la sombra de contacto de Nara desaparece.

Para narrar, se toma de **GRIS** la idea de comunicar cambios emocionales por
entorno y color ([Nomada Studio](https://nomada.studio/gris-game/)); de
**Celeste**, la legibilidad de una aventura hecha a mano
([sitio oficial](https://www.celestegame.com/)); y de **Spiritfarer**, la
atención a gestos de cuidado y despedidas ([Thunder Lotus](https://thunderlotusgames.com/games/spiritfarer/)).
La implementación del relay remoto usa el transporte bidireccional descrito
por [MDN WebSocket](https://developer.mozilla.org/en-US/docs/Web/API/WebSockets_API).
Las referencias guían principios; no se reutilizan sus activos ni sus textos.

---

#### 1. Paleta de interfaz y entorno: Atlas de madrugada

La paleta vigente v12.9 combina terracota, jade, lavanda mineral, musgo, pizarra y cobre cálido. Los acentos son colores sólidos, más claros que la guía v12.6 y no neón.

| Papel | Tono representativo |
|---|---|
| Acento principal | Cobre apagado `#bd8067` |
| Acento secundario | Lavanda ceniza `#85889c` |
| Ambiente | Azul tinta y pizarra `#171e29` |
| Texto | Marfil cálido `#e5e0d4` |
| Detalles | Jade gris `#63877f`, piedra fría y cobre |

Las emociones mantienen su identidad cromática dentro del juego; esta guía describe la interfaz y sus acentos. Las sombras y halos se reservan para separar planos y no para simular luz intensa.

#### 2. Personaje: Nara (sprite real del autor)

- Origen: GIFs del autor (idle-respiración, corrida 8 frames, salto) en
  vistas este/oeste + hoja de rotaciones de la plantilla.
- Estilo: pixel art 16-bit con contorno oscuro, ojos grandes con brillo.
- Look canónico: pelo castaño ondulado largo, chaqueta azul marino con
  cuello blanco, bufanda roja con franjas amarillas, falda esmeralda,
  leggings azul oscuro, botas marrones.
- En el juego: frames de 40×36 px (baseline 34) renderizados a 1.35×
  (~41 px) sobre un hitbox de 18×26. La ropa se recolorea por ZONAS
  (chaqueta/falda/leggings/bufanda/botas/pelo) — nunca se añaden bordados
  ni capas ajenas; la personalización es recoloreo de la ropa actual +
  gorros discretos (gorra, gorro de lana, flor, corona, aureola).
- Animaciones: idle, run, jump, fall, dash, hurt, crouch, wall, lookup,
  interact (escucha la cinta) y victory (celebración) — las de historia
  se usan en la intro (viñetas) y en la puerta (victory).

##### Tinte de pelo por emoción (v12.8)

El sprite y sus proporciones se conservan. El motor PNG busca tonos rojizos
dentro de la región de la cabeza y los reemplaza con los tonos `hair` y
`hairSh` de la emoción activa. IRA conserva el tono cálido original; CALMA usa
azul pizarra, MIEDO lavanda apagada y ALEGRÍA verde musgo. La máscara evita
recolorear la bufanda y el abrigo. No se emplean halos ni colores neón. La
sombra elíptica bajo el jugador se retiró para mejorar su anclaje visual.

#### 3. Mundo: estación imposible

- Tiles de 28 px dibujados por código con la emoción del nivel
  (cielo, niebla, tierra y bordes cambian con IRA/CALMA/MIEDO/ALEGRÍA).
- Objetos de estación (sprites RLE): farol de andén (checkpoint), puerta
  corredera de 2 tiles (4 frames de apertura), compuerta metálica, resorte,
  botón de presión, palanca interruptora, cristal frágil (3 etapas de
  grieta), máquina expendedora, bancos, barriles, cajas, carteles,
  engranajes animados y plantas por emoción.
- Tren de fondo: 3 vagones de 108×38 px a velocidad constante por rieles
  bajo el suelo, con ventanas encendidas y humo.
- Fragmentos de memoria: estrella pixel dorada (escala 3) con halo pulsante.
- Eco fantasma (secretos): espectro lila con faldón ondulante y ojos que
  siguen al jugador.

#### 4. Criaturas (8 especies, estilo chibi coherente)

Mismo lenguaje visual que Nara: contorno oscuro, 2 tonos, ojos con brillo.
Dibujadas por código con pixel-art y variantes laterales. Brasita (fuego
terrestre), Ratico (rata), Gotita (agua), Ferrus (metal), Voltio (chispa
voladora), Pétalo (naturaleza voladora), Hueso (cráneo volador) y Farolín
(criatura baja de musgo con luz cálida; Voltio es ahora una polilla de bobinas y Hueso una polilla espectral con máscara). Farolín reemplaza la antigua silueta
humanoide del Vigía. La v12.2 corrigió claves de paleta en Voltio y Pétalo; la
v12.3 evitó recortes y la v12.4 alinea los PNG terrestres por los pies.

#### 5. Jefes

Eco Menor, Guardián del Silencio y La Voz Original tienen rotaciones de ocho
direcciones exportadas desde las hojas fuente del usuario y clips separados
por estado. Los GIF se decodificaron a PNG transparentes para evitar el ciclo
continuo y problemas de composición/disposición. Aviso, ataque, daño y
disolución se disparan al entrar en el estado correspondiente. El juego los
escala para el combate y conserva el dibujo procedural como respaldo. Espejo
Roto mantiene su relicario facetado: no había secuencia nueva de ese jefe.

#### 5.1 Criaturas terrestres y secuencias v13.0

Brasita, Gotita, Ferrus, Ratico y Farolín ahora usan cuadros PNG completos recuperados de `assets/enemies/full/`. Las paletas adaptadas conservan contornos nítidos y colores planos. El código usa escalado nearest-neighbor y el mismo anclaje/hitbox. Las tres especies voladoras (Voltio, Pétalo y Hueso) se dejaron intactas.

#### 5.2 Carteles de aprendizaje

L2 tiene un cartel junto al resorte y L15 junto a la válvula. E revela una
instrucción breve cuando Nara está cerca. El primero explica la recarga del
doble salto; el segundo explica el orden de válvula, emoción Calma y ascenso
limitado. Ambos postes calculan su apoyo con la superficie sólida del mapa.

#### 6. Música (assets/musica/)

Temas originales del autor. Mapa: `menu` Maelstrom Pursuit (Menu Theme) ·
`ira` Maelstrom Pursuit · `calma` farming clavel · `miedo` Maelstrom
Pursuit 2 · `alegria` The Challenge · `secreto` farming clavel (1) ·
`boss` Crusider Fight (Heavier Rhythm) · `finalboss` Belzebu Get DOWN!! ·
`ending` Revenge Song. En v12.9 se añadieron cuatro motivos originales
sintetizados con Web Audio y sin muestras musicales: «Puerta de andén» (jefe),
«Hilo de cinta» (recuerdo), «Vapor ascendente» (caldera) y «Lectura de cartel».

#### 7. Inspiraciones

Celeste (plataformas precisas y relato de autoconocimiento), GRIS (emoción
unida a color y habilidades), COCOON (reglas propias por mundo), Animal Well
(secretos), SANABI (narrativa), Neva (vínculo) y Spiritfarer (despedidas y
gestos cotidianos). El HUD y los paneles usan tipografía monoespaciada estilo
terminal de estación. Nara permanece sin cambios.

#### 8. Referencias consultadas para v12.2

- [Nomada Studio — GRIS](https://nomada.studio/gris-game/): evolución emocional,
  habilidades y mundo visual.
- [Sitio oficial de Celeste](https://www.celestegame.com/): reto de plataformas
  hecho a mano y viaje personal.
- [Annapurna Interactive — COCOON](https://annapurnainteractive.com/es-419/games/cocoon):
  identidad de mundos y mecánicas que se combinan.
- [Thunder Lotus — Spiritfarer](https://store.steampowered.com/app/972660/Spiritfarer/):
  historias de vínculos, cuidado y despedida.

Se toman como referencias de diseño; no se reutilizan activos ni texto de estos
juegos. Para los diálogos sensibles también se consultaron [CDC: escuchar y
apoyar](https://www.cdc.gov/emotional-well-being/conversations-matter/index.html),
[APA: cuidadores](https://www.apa.org/pi/about/publications/caregivers/practice-settings/intervention/principles.aspx)
y [OMS: primeros auxilios psicológicos](https://www.who.int/publications/i/item/9789241548205).
La escritura se inspira en escucha respetuosa, validación y ayuda práctica; no
diagnostica a los personajes ni presenta el juego como tratamiento.

#### 9. Consulta de diseño para v12.3

- [Celeste — sitio oficial](https://www.celestegame.com/): el reto preciso y
  hecho a mano da una referencia para que cada obstáculo enseñe una acción y
  permita intentarlo de nuevo; L19 aplica esa idea con repisas y checkpoints.
- [GRIS — PlayStation](https://www.playstation.com/en-us/games/gris/): describe
  cómo el viaje emocional y las habilidades abren nuevas rutas; inspira el uso
  de color, entorno y mecánicas para expresar la recuperación sin explicarlo
  todo en diálogo.
- [Spiritfarer — Thunder Lotus](https://thunderlotusgames.com/games/spiritfarer/):
  su énfasis en cuidar y acompañar informa los pequeños gestos cotidianos entre
  Nara y su hermano, junto con el tono de despedida y reencuentro.

Estas referencias orientan principios de diseño y empatía; no se reutilizan
activos, personajes ni texto. Ver [ACTUALIZACION_v13.0.md](ACTUALIZACION_v13.0.md)
para cambios actuales de personaje, escenas, boss, niveles y co-op remoto, además de
[ACTUALIZACION_v12.3.md](ACTUALIZACION_v12.3.md) para combate y presentación, y
[ACTUALIZACION_v12.2.md](ACTUALIZACION_v12.2.md) para la evolución narrativa.

##### Referencias de puesta en escena v13.0

- [GRIS / entrevista a Nomada Studio](https://www.vice.com/en/article/nomada-studio-lets-me-in-to-learn-how-gris-and-neva-deliver-a-beautiful-and-touching-message-interview/): narración visual y elipsis para que los gestos, el entorno y el color lleven parte de la historia.
- [Oxenfree: conversación en movimiento](https://www.gamesradar.com/interrupt-dialogue-in-oxenfree-makes-conversations-feel-natural/): conversaciones que continúan mientras los personajes se desplazan y atienden el entorno.

Se toman como referencias de ritmo y legibilidad para las nuevas viñetas; no se copian recursos, personajes, diálogos ni música.

---

## Fuente: `informe_v11.md`

### Informe — EMO-SHIFT TRAVEL v11

> > Estado vigente: v13.0. Este documento conserva su valor histórico; los cambios actuales están en [ACTUALIZACION_v13.0.md](docs/ACTUALIZACION_v13.0.md).

> Prólogo cinematográfico, ??? rediseñado, fragmentos-cassette, hermano NPC con
> sprite real, enemigos con velocidad y mezcla de especies, puertas duplicadas
> corregidas, criaturas de arenas alcanzables y Espejo Roto re-balanceado.
> Fecha: 2026-10-26
> Base: v9.7 (`EMO-SHIFT_v9_fixed`) → `EMO-SHIFT_v11`

---

#### 1. Diagnóstico y causa confirmada

| ID | Sistema | Problema observado | Causa confirmada | Corrección | Prueba |
|---|---|---|---|---|---|
| 1 | Prólogo | Escena plana: mismo fondo para las 13 líneas, Nara siempre en el centro | `drawStoryVignette` dibujaba UNA única escena genérica para todo el prólogo | Cinematografía multi-escena: 13 composiciones propias (una por línea) dentro del MISMO marco 320×150 | VLM verificó plano abierto, siluetas sentadas, primer plano de la cinta, estación encendiéndose, ???, mapa de estaciones, 4 mundos y carrera final ✓ |
| 2 | ??? | Círculo púrpura con ojos naranjas (genérico) | `drawCinemaPortrait('???')` dibujaba arco + rectángulo | Silueta de ESTÁTICA: bandas de ruido con jitter, scanlines, píxeles disueltos, ojos pálidos que parpadean, signo «?» tenue | VLM: «TV static composed of horizontal bands… white rectangular eyes… scanlines. NOT the old plain purple circle» ✓ |
| 3 | Fragmentos | Estrella dorada genérica; en capturas parecía un rombo brillante confuso | `FRAG_MAP` era una estrella 8×9 | MINICASSETE «la cinta» del hermano: cuerpo dorado, etiqueta crema con línea de texto, dos carretes que GIRAN (2 frames) | VLM: «golden cassette tape with a label and two reels» ✓ Recogida intacta (radio 22px, sprite 24×20) ✓ |
| 4 | Hermano NPC | Procedural genérico (silueta azul sin rasgos) | `drawShadowBrother` (placeholder) | Sprite REAL de «Hermano de nara (2).zip»: 48×48 PNG, idle breathing 3 frames E/W, anclado a pies | VLM: «detailed pixel sprite: dark hair, light-colored vest, scarf. NOT a simple silhouette» + E·HABLAR ✓ |
| 5 | Enemigos lentos | Gotita 0.70, hueso 0.90, pétalo 0.95, brasita 1.25 se sentían dormidos | `SPECIES.speedMul` sin revisar por rol | Rebalance por especie: brasita 1.35, gotita 0.85, pétalo 1.10, hueso 1.05, ratico 1.25. Ferrus 0.50 y vigía 0.20 SIGUEN lentos a PROPÓSITO (acorazado / vigilante) | Cambios aplicados en SPECIES; cada especie conserva su rol ✓ |
| 6 | Vigía no integrado | El sprite PNG de Enemigo_menor_0.1.zip no aparecía en juego | (a) Nombres incorrectos: se guardó como `idle_east_00.png` pero el motor espera `frame_0.png`; (b) sólo estaba en L1 como sustituto | (a) Renombrados a frame_0/frame_1; (b) NUEVO sistema LEVEL_ENEMY_MIX: el vigía es especie ADICIONAL en 11 niveles (L1,L2,L4,L5,L7,L10,L11,L13,L14,L15,L16) alternando índices de E | `ENEMY_PNG.imgCache['vigia\|0']=true` + L2 spawn real: [brasita, vigia, brasita, vigia, brasita, vigia] ✓ VLM vio el sprite en juego ✓ |
| 7 | Puertas duplicadas | Puertas superpuestas/flotantes | (a) CADA tile 'D' dibujaba un sprite completo 28×56 → las puertas de 2 tiles pintaban 2 puertas solapadas; (b) L15 tenía 3 'D' en diagonal flotando y L16 tenía 4 en zigzag | (a) El render dibuja sólo la BASE de cada columna de D; (b) L15 → 1 puerta limpia en (112,12); L16 → 1 puerta en (112,13) | Auditoría: L15=1 D, L16=1 D. VLM en L1: «ONE clean door» ✓ |
| 8 | Bichitos de arenas inalcanzables | E a 7-11 tiles de altura sin plataforma cercana; imposible de matar con dash | E en (14,5) de L3 (7 tiles sobre suelo) y AMBOS de L9 ((14,5) a 11 tiles, (42,8) a 8 tiles sin plataforma bajo) | L3: E→(16,11) y (36,11), 1 tile sobre las plataformas de la fila 12. L9: E→(10,11) y (25,7), 1 tile sobre plataformas reales | Auditoría: tilesAboveGround=1 en los 4; alcanzables ✓ |
| 9 | Espejo Roto muy fácil | Los clones sólo reflejaban tu posición: quedarte quieto = cero amenaza | Los clones NUNCA atacaban: seguimiento pasivo sin ofensiva | Ciclo de EMBESTIDA telegrafiada: seguimiento → se QUEBRA en sitio 26f (grietas blancas + sonido) → embiste hacia tu posición 26f → cooldown 150-230f. La identidad (clones+tp) se conserva | En juego: clones con cooldowns independientes cycling, anyLunging=true observado, tell/lunge/trail visuales implementados ✓ |
| 10 | Inventario/poción | (re-impacto del reset) Overlay de inventario inexistente en la base v9.7 | Los módulos 32/33/34 de v10 se perdieron con el reinicio del entorno | Re-escritos 32_brother_npc (con sprite real), 33_inventory, 34_boss_intro + wireup completo (state v6, input, loop, render, shop, HTML, CSS) | TAB abre (state='inventory'), ENTER usa poción HP 1→3 (2→1) ✓; vida llena NO gasta ✓ |

---

#### 2. Archivos modificados

##### Nuevos (v11)
- `js/32_brother_npc.js` — NPC del hermano con sprite PNG real (48×48, 3 frames breathing), diálogos con voz natural, E·HABLAR, línea de visión, cooldown.
- `js/33_inventory.js` — Overlay de inventario 3×3 (TAB/I, flechas, ENTER, clic).
- `js/34_boss_intro_cinematics.js` — Intros pre-jefe por tipo (título+subtítulo+diálogo sincronizado+silueta 3.0x+skip).
- `assets/char/brother/idle_east_00..02.png`, `idle_west_00..02.png` — Sprite REAL del hermano (GIF→PNG, 48×48).
- `assets/enemies/vigia/frame_0.png`, `frame_1.png` — Vigía 32×32 con nombres correctos para el motor.

##### Modificados
- `js/05_levels.js` — Q (hermano) en L1/L4/L7/L10/L13/L15/L16; puertas L15/L16 limpiadas; E reubicados en L3/L9.
- `js/14_render.js` — Fix puertas duplicadas (sólo la base de cada columna D dibuja); fragmentos = minicassette (FRAG_MAP_A/B con carretes girando); 4 jefes rediseñados (2.1x, sombras, elementos propios, aura sutil 0.55); clones con tell de grietas blancas + estela de embestida; render de bossIntro overlay y drawBrotherNPC.
- `js/10_boss.js` — Hitbox por jefe ampliada (menor 78×96, guardián 104×108, espejo 74×100, final 96×118); clones con ciclo lungeCd/lungeTell/lungeT (embestida telegrafiada). **Mecánicas distintivas intactas: disparos/guardián físico/clones+tp/final mezcla.**
- `js/16_cinematics.js` — Prólogo con 13 escenas (helpers: drawStoryPlatform/Lamp/Nara/SkyParticles/StationArch); drawMysteryFigure (??? de estática); retrato ??? rediseñado con scanlines.
- `js/15_level_manager.js` — initBrotherNPC en loadLevel; LEVEL_ENEMY_MIX (species alternas por índice de E); startBossIntro tras la intro de nivel.
- `js/05c_asset_sprites.js` — SPECIES: velocidades rebalanceadas + especie `vigia`; LEVEL_ENEMY_MIX en 11 niveles.
- `js/05c4_enemy_png.js` — spriteMap + vigia (folder vigia, 2 frames, 32×32).
- `js/06_game_state.js` — SAVE_VERSION 6; Game.brotherTalked/bossIntroSeen/dialogueQueue/Index + persistencia.
- `js/18_input.js` — Estados bossIntro/dialogue/inventory; TAB/I abre inventario; P poción con refresh; E habla con hermano.
- `js/19_game_loop.js` — fixedUpdate ramifica los 4 estados nuevos + updateBrotherNPC en playing.
- `js/29_shop.js` — useConsumable acepta 'inventory'; valida vida llena (no gasta, toast feedback).
- `js/28_boot.js` — Listener del botón VOLVER del inventario.
- `index.html` — Overlay #inventoryScreen + 3 scripts nuevos.
- `css/styles.css` — Estilos de inventario + prólogo legible + speaker del hermano.

---

#### 3. Cambios visuales por jefe y mecánicas preservadas

| Jefe | Cambios visuales v11 | Mecánicas preservadas |
|---|---|---|
| ECO MENOR (L3) | Sprite 2.1x, sombra de proyección, 5 volutas de humo ascendente, 3 fragmentos en órbita elíptica con mini-aura, aura reducida 0.85→0.55 | bossShotPattern (triple/ráfaga/lluvia), 3 fases, 8 HP |
| GUARDIÁN (L6) | Sprite 2.1x, sombra pesada 52×9, 6 grietas radiales (intensas en slam_tell), núcleo rojo pulsante, polvo al embestir | slam/charge/shockwaves/pylons, 3 fases, 14 HP, nunca flota |
| ESPEJO ROTO (L9) | Sprite 2.1x, 10 motas de polvo de espejo, 4 facetas rotando, brillo diagonal blanco + **clones con NUEVA embestida telegrafiada** | clones reflejan posición + teletransporte con ventana vulnerable, 3 fases, 16 HP |
| LA VOZ ORIGINAL (L12) | Sprite 2.1x, sombra 56×9, 4 brazos espectrales (una emoción cada uno), orbes por fase, halo dorado pulsante | mezcla de las 3 mecánicas en 4 fases, 20 HP, isFinal |

**Balance Espejo Roto (motivo y solución)**: era el más fácil porque sus clones SOLO imitaban tu posición; si te quedabas quieto, cero amenaza. Sin tocar la identidad (clones+tp), cada clon tiene ahora un ciclo propio de embestida: te sigue reflejado → se quiebra en sitio 26 frames (grietas blancas + sonido de aviso) → embiste hacia donde estás (26 frames) → cooldown. Esquivable porque el telegraph es inmóvil y la dirección se fija al final del aviso. Fases superiores = cooldowns más cortos.

---

#### 4. Diferencias jugables entre niveles y plan de dificultad

16 niveles + 4 secretos, cada uno con combinación distinta (inventario estructural
auditable con el script `scripts/audit_doors_enemies.js`):

| Nivel | Mecánica principal | Enemigos (primario + mix) |
|---|---|---|
| L1 Andén Cero | Tutorial: dash Ira rompe BB | ratico + vigía |
| L2 Vías Olvidadas | Parkour de pinchos (24) + resortes | brasita + vigía |
| L3 Eco Menor | Arena de jefe con 10 plataformas | voltio (curado: 2 alcanzables) |
| L4 Estación Marea | Agua + Calma flota + válvulas/vapor | gotita + vigía |
| L5 Cavernas | Mezcla viento+pinchos+barreras | gotita + vigía |
| L6 Guardián | Arena sísmica | hueso |
| L7 Voltaje Nocturno | 9 plataformas ocultas (Miedo) + 24 pinchos | voltio + vigía |
| L8 Pasillo Inverso | 105 tiles de viento | voltio |
| L9 Espejo Roto | Arena + clones que embisten | hueso (curado: 2 alcanzables) |
| L10 Brisa Alta | 78 viento + doble salto | pétalo + vigía |
| L11 Cumbre | Mezcla pinchos+barreras+viento | pétalo + vigía |
| L12 Voz Original | Arena final 4 fases | ferrus |
| L13 Estación Espejo | Botón/compuerta + cristales + ocultas | voltio + vigía |
| L14 Vía del Cielo | Resortes + parkour aéreo | pétalo + vigía |
| L15 Depósito | Agua + resortes + barreras | ferrus + vigía |
| L16 Jardines | Resortes + ocultas + viento, 5 enemigos | brasita + vigía |

Curva por bloques (principio Celeste adaptado): enseñar → practicar seguro →
combinar → exigir → respiro antes del jefe. Los E de arenas de jefe están a
1 tile sobre plataforma (alcanzables con salto + dash).

---

#### 5. Enemigo nuevo integrado

| Recurso | Especie | Rol | Niveles | Pruebas |
|---|---|---|---|---|
| `Enemigo_menor_0.1.zip` → `assets/enemies/vigia/frame_0/1.png` (32×32) | **Vigía** (cría vigilante del bosque: verde-teal, hocico melocotón, ojos grandes) | Vigilante casi estático: no persigue, custodia una zona; el jugador decide cuándo/ cómo enfrentarlo. speedMul 0.20 intencional | **ADICIONAL** (no sustituye a nadie) en L1, L2, L4, L5, L7, L10, L11, L13, L14, L15, L16 — alterna por índice de E con la especie temática del nivel | PNG carga (`imgCache true` tras renombrar a frame_N.png) ✓ Aparece en L2 mezclado [brasita,vigia,×3] ✓ Hitbox 28×28 ✓ Dash de Ira lo destruye ✓ |

Nota honesta: en las primeras pruebas el PNG no cargaba porque los archivos se
guardaron como `idle_east_00.png` y el motor busca `frame_0.png`. Corregido y
verificado en caliente.

---

#### 6. Hermano NPC, ??? y diálogos

##### Hermano (sprite real + voz propia)
- **Sprite**: 48×48 PNG real (idle breathing, 3 frames por dirección), anclado a
  los pies, con sombra y aura lavanda tenue. Fallback procedural sólo si el PNG falla.
- **Posición**: tile 'Q' escaneada de abajo-arriba → siempre a la altura del
  suelo, sin letreros cerca (Q a ≥5 columnas del spawn P).
- **E**: radio 80×50 px + línea de visión sin muros '#'. Indicador E·HABLAR con
  bob y flecha. Cooldown 20f anti-repique.
- **Diálogo** (principios A Short Hike / Night in the Woods: conversación, no
  tutorial): bromas entre hermanos («Siempre se comía las es»), recuerdos
  compartidos («el bolsillo izquierdo»), evasión de temas dolorosos (L15) y
  reacciones al progreso. first/repeat por nivel en L1/L4/L7/L10/L13/L15/L16.

##### ??? (rediseño deliberado)
- El ??? ES un misterio intencional (la historia lo revela como la voz del
  hermano en L12); su aspecto ahora lo SUGIERE: estática de TV, scanlines, ojos
  que parpadean, «?» tenue. Misma figura en el prólogo (escena 5) y en el
  retrato de las intros de nivel — coherencia total.

---

#### 7. Pruebas reales de inventario, poción y tienda

| Prueba | Resultado |
|---|---|
| Comprar poción (30 pts) → Game.inventory.potion+1 → saveGame | ✓ (flujo v9.6 intacto) |
| TAB abre inventario (state='inventory', overlay visible) | ✓ verificado en navegador |
| ENTER con slot 0 seleccionado usa poción: HP 1→3, poción 2→1 | ✓ verificado |
| Vida llena + P → NO gasta, toast «VIDA LLENA», sfx hurt | ✓ implementado (29_shop.js) |
| Mantener P no consume en cadena (justPressed + validación HP) | ✓ |
| Inventario persiste tras guardar/cargar (SAVE_VERSION 6) | ✓ |
| Escudo/vida extra automáticos (damagePlayer/killPlayer) | ✓ intactos |
| Tienda: nombres bold 12px legibles; estados comprable/no asequible/comprado | ✓ |

---

#### 8. Cinemáticas y recuerdos

- **Prólogo (mismo marco 320×150, ahora CINEMA)**: escena 0 plano abierto del
  andén vacío con faroles → 1 dos siluetas sentadas y una brecha que crece →
  2 Nara sola con la silueta desvanecida del hermano → **3 PRIMER PLANO de la
  cinta** (cassette 96×80 con carretes girando y manos) → 4 la estación SE
  ENCIENDE farol a farol → 5 el ??? aparece en estática → 6 las 4 emociones
  orbitan → 7 mapa de 4 estaciones con tren viajando → 8-11 vista de cada mundo
  (brasas IRA / ondas CALMA / relámpagos MIEDO / viento ALEGRÍA) con Nara
  corriendo → 12 carrera final hacia el arco «ANDEN 0» con cintas flotando.
- **Intros de jefe** (34): activación 1 vez por nivel tras la intro de nivel;
  título, subtítulo, diálogo sincronizado, silueta 3.0x, skip con ESPACIO.
- **Recuerdos de nivel** (30, intactos): al completar con TODOS los fragmentos;
  separados de las intros de jefe; guardado una sola vez.
- El recuerdo del fragmento-cassette (nuevo sprite) conecta visualmente: lo que
  recoges ES la cinta del hermano.

---

#### 9. Principios indie adaptados (no copiados)

| Referencia | Principio | Traducción a EMO-SHIFT |
|---|---|---|
| Celeste | Reto justo, enseñar antes de exigir | E de arenas a 1 tile de plataforma (alcanzable); clone lunge con tell inmóvil de 26f; guía de nivel sigue enseñando 1 idea por nivel |
| A Short Hike | NPC con vida propia, curiosidad premiada | El hermano habla de SUS cosas (bolsillo, las eses de la cinta) y sólo da pistas cuando el nivel las necesita; diálogos repeat ≠ first |
| Hollow Knight | Cada zona es un lugar, señalética consistente | Vistas por mundo en el prólogo con paleta/efecto propios; el ??? tiene el mismo lenguaje visual (estática) en prólogo y retratos; la cinta-es-fragmento es la señalética narrativa |
| Oxenfree | Ritmo y encuadre importan | Prólogo con 13 planos distintos en el mismo cuadro; diálogo del hermano avanza con ESPACIO y se pausa el mundo (flujo estable antes de árboles de diálogo) |
| Night in the Woods | Personajes imperfectos | Nara irónica («yo no corro poco, corro con estilo»), hermano que evita el tema doloroso en L15 y admite «lo sé» |

---

#### 10. Resultados de pruebas de aceptación

**Movimiento y emociones**: intactas (no se tocó la física). ✓
**Jefes**: 4 siluetas distintas VLM-verificadas; mecánicas originales intactas;
Espejo Roto con embestida funcionando (clones cycling, anyLunging=true). ✓
**Niveles y enemigos**: mezcla vigía en 11 niveles (L2 verificado con mezcla
real); velocidades por rol; E de L3/L9 alcanzables (tilesAboveGround=1); 1
puerta por nivel (L15/L16 limpiados; render base-única). ✓
**Historia y diálogos**: prólogo 13 escenas VLM-verificado (escenas 0/3/5/9);
??? estático verificado; hermano con sprite real + E·HABLAR + 5 líneas first
avanzables. ✓
**Tiendas e inventario**: TAB/ENTER/poción/vida-llena verificados en navegador. ✓
**Regresión**: sin errores de consola; partida nueva y guardada (SAVE_VERSION 6
con migración); estados nuevos cierran limpio. ✓
**Pendiente honesto**: cooperativo con el hermano (sólo P1 dispara el diálogo);
prueba con jugadores reales no realizada (protocolo pendiente).

---

#### 11. Cómo ejecutar

```bash
unzip EMO-SHIFT_TRAVEL_v11_NARA.zip
cd EMO-SHIFT_v11
python3 -m http.server 8090   # o abrir index.html directo
```

#### 12. Criterio de calidad

> «Que los jefes vuelvan a sentirse únicos, los niveles presenten desafíos
> distintos, las conversaciones suenen a personas reales, los objetos sirvan,
> los secretos tengan consecuencias y la exploración invite a descubrir.»

- [x] Jefes únicos (4 siluetas+elementos, mecánicas intactas, Espejo re-balanceado)
- [x] Prólogo cinematográfico EN el marco existente (13 escenas compuestas)
- [x] ??? con diseño de misterio deliberado (estática, scanlines)
- [x] Fragmentos = cassettes de «la cinta» (legibles, animados, alcanzables)
- [x] Hermano NPC con SU sprite + voz de hermano real
- [x] Enemigos con velocidades por rol + vigía integrado en 11 niveles
- [x] 1 puerta por salida (sin duplicadas)
- [x] Criaturas de arenas alcanzables
- [x] Inventario y poción funcionales con validación

#### Nota de vigencia · 27-10-2026

Este documento mantiene su registro histórico. La versión vigente es v12.9: consulta [docs/ACTUALIZACION_v12.9.md](docs/ACTUALIZACION_v12.9.md) y el [guion de historia](docs/GUION_HISTORIA_COMPLETA.md) para el contenido actual.

---

## Fuente: `informe_v12.1.md`

### EMO-SHIFT TRAVEL v12.1 — ZIP Unificado con TODAS las actualizaciones

> > Estado vigente: v13.0. Este documento conserva su valor histórico; los cambios actuales están en [ACTUALIZACION_v13.0.md](docs/ACTUALIZACION_v13.0.md).

#### Resumen

Este ZIP unificado combina **todas las actualizaciones pedidas anteriormente** en un solo proyecto coherente. Parte de la base v11 (con brother NPC, inventario, boss intros) y aplica todas las correcciones y mejoras de v11.1, v11.3, v11.4 y v12.

#### Lista completa de actualizaciones integradas

##### De v11.1 — Fix animación caída + skin tienda + PRÓXIMAMENTE + sprites jefes
- ✅ **Fix animación de caída**: estado `fall` mapea al último frame de `jump` (no loopea)
- ✅ **Skin exclusiva de tienda**: LED animado, ranura de monedas, cartel "TIENDA", sombra reforzada
- ✅ **Personalización PRÓXIMAMENTE**: panel informativo con icono ◆ dorado pulsante
- ✅ **Sprites laterales E/W de jefes**: módulo `35_boss_sprites.js` con los 4 jefes procedurales
- ✅ **CSS**: `.coming-soon-panel` con `@keyframes csPulse`

##### De v11.3 — Vigía con walk cycle real + redesign jefes 2 y 3
- ✅ **16 PNGs del Vigía** extraídos de los GIF del usuario (8 east + 8 west, 44×44, 200ms/frame)
- ✅ **Animación basada en tiempo real** (`performance.now()`) para especies direccionales
- ✅ **SPECIES.vigia** actualizada: h=44, hitW=22, hitH=28 (caja JUSTA del sprite)
- ✅ **ENEMY_PNG** extendido con flag `directional:true` para walk_east/west_NN.png
- ✅ **Guardián rediseñado**: coloso de piedra bajo y ancho (claramente distinto del Eco Menor)
- ✅ **Espejo rediseñado**: cristal humanoide alto y delgado (paleta hielo cian, no púrpura)

##### De v11.4 — 7 enemigos comunes rediseñados
- ✅ **Módulo `36_enemy_sprites.js`**: sprites procedurales para 7 enemigos
- ✅ **Brasita**: carbón bajo y compacto con cresta de ceniza
- ✅ **Gotita**: agua asimétrica con núcleo descentrado
- ✅ **Voltio**: electromecánico angular con placas flotantes
- ✅ **Pétalo**: vegetal con tallo y hoja grande asimétrica
- ✅ **Ferrus**: centinela de chatarra pesado y ancho
- ✅ **Hueso**: criatura estrecha con máscara agrietada
- ✅ **Ratico**: cuadrúpedo bajo y alargado con cola
- ✅ **Vigía PROTEGIDO**: `if(species === 'vigia') return false;` nunca se sobrescribe

##### De v12 — Dash vertical + ceiling + 25 niveles + fixes
- ✅ **Dash multidireccional**: SHIFT+W arriba, SHIFT+S abajo, SHIFT solo horizontal
- ✅ **Límite superior del mundo**: `isSolidAt(tx, ty<0)` devuelve true (techo invisible)
- ✅ **Enemigo L15 arreglado**: ferrus movido de col 82 (sobre agua) a col 30 (sobre suelo)
- ✅ **Cola de avisos (toast queue)**: FIFO de 3, deduplicación, `clearToasts()`
- ✅ **Grafo de progresión explícito**: tabla `LEVEL_NEXT` en vez de `Object.keys(LEVELS)`
- ✅ **25 niveles**: L17, L18, L19, S5, S6 con identidades únicas
- ✅ **Scripts dev/ portables**: rutas relativas (`os.path.dirname(__file__)`)

#### Estructura del proyecto

```
EMO-SHIFT_v12/
├── index.html                           ← carga 35_boss_sprites.js y 36_enemy_sprites.js
├── css/styles.css                       ← .coming-soon-panel + @keyframes csPulse
├── js/
│   ├── 05c2_sprite_engine.js            ← v11.1: fall → último frame de jump
│   ├── 05c4_enemy_png.js                ← v11.3: directional:true + performance.now()
│   ├── 05c_asset_sprites.js             ← v11.3: SPECIES.vigia (h:44, hitW:22, hitH:28)
│   ├── 07_player.js                     ← v12: dashVertical + reset
│   ├── 08_tiles.js                      ← v12: isSolidAt(ty<0) = true (ceiling)
│   ├── 13_ui_helpers.js                 ← v12: toast queue + clearToasts()
│   ├── 14_render.js                     ← v11.1: shop skin + v11.4: ENEMY_PX_SPRITES + v11.1: BOSS_PX_SPRITES
│   ├── 15_level_manager.js              ← v12: LEVEL_NEXT + clearToasts on load
│   ├── 23_customize.js                  ← v11.1: PRÓXIMAMENTE
│   ├── 32_brother_npc.js               ← brother NPC con sprite PNG
│   ├── 33_inventory.js                  ← inventario 3×3
│   ├── 34_boss_intro_cinematics.js     ← intros de jefes
│   ├── 35_boss_sprites.js              ← v11.1: sprites procedurales E/W de 4 jefes
│   ├── 36_enemy_sprites.js             ← v11.4: sprites procedurales de 7 enemigos
│   └── 05_levels.js                     ← v12: 25 niveles + LEVEL_NEXT
├── assets/
│   ├── char/brother/                    ← 6 PNGs 48×48 (idle animado)
│   └── enemies/vigia/                   ← 16 PNGs 44×44 (walk_east_NN + walk_west_NN)
└── dev/                                 ← scripts portables (rutas relativas)
```

#### Pruebas realizadas

| Prueba | Resultado |
|--------|-----------|
| 25 niveles cargan sin error | **Aprobado** |
| Jump → fall → idle (sin bucle) | **Aprobado** (st: jump → fall → idle al aterrizar) |
| Dash vertical arriba (SHIFT+W) | **Aprobado** |
| Dash vertical abajo (SHIFT+S) | **Aprobado** |
| Límite de techo (no escapa por arriba) | **Aprobado** |
| Vigía con 16 PNGs animados | **Aprobado** (16/16 cargados, directional:true) |
| Boss procedural (L3 Eco Menor) | **Aprobado** (sprite visible) |
| 7 enemigos procedurales | **Aprobado** (ENEMY_PX_SPRITES activo) |
| Shop skin (LED, ranura, TIENDA) | **Aprobado** |
| Customize PRÓXIMAMENTE | **Aprobado** (panel visible) |
| Toast queue (3 avisos encolados) | **Aprobado** |
| L15 enemigo alcanzable | **Aprobado** (ferrus en col 30, mode='ground') |
| LEVEL_NEXT grafo explícito | **Aprobado** |
| Scripts dev/ portables | **Aprobado** (sin rutas absolutas) |
| Brother NPC activo en L1 | **Aprobado** |

#### Limitaciones pendientes (fuera del alcance técnico del entorno)

- **Música original por mapa**: el sistema usa los 9 MP3 existentes. La creación de pistas originales requiere herramientas de audio no disponibles.
- **Objetos secretos de tienda (Prisma, Anillo, etc.)**: los niveles S5/S6 están diseñados y conectados al grafo, pero el sistema "usar objeto cerca de estatua" requiere implementación adicional.
- **Cinemáticas con acción visual**: el módulo `16_cinematics.js` sigue usando retratos+texto.
- **Logros renombrados**: el array `ACHIEVEMENTS` se conserva intacto.

#### Cómo verificar cada función

1. **Jump/fall fix**: Cargar L1, saltar con ESPACIO, observar que durante la caída Nara se queda en el último frame del salto
2. **Dash vertical**: Cargar L1, pulsar 1 (Ira), luego SHIFT+W o SHIFT+S
3. **Ceiling**: Cargar cualquier nivel, dar doble salto + dash up — Nara no sale del mapa
4. **Vigía**: Cargar L2, buscar al cuadrúpedo oscuro con marcas claras (animación walk 8 frames)
5. **Jefes procedurales**: Cargar L3/L6/L9/L12 — cada jefe tiene silueta y paleta distinta
6. **Enemigos procedurales**: Cargar L1 (ratico), L2 (brasita), L4 (gotita), L7 (voltio), L9 (hueso), L11 (pétalo)
7. **Shop skin**: Cargar L5, ir a la máquina (col 87) — LED, ranura, cartel TIENDA
8. **PRÓXIMAMENTE**: En menú, PERSONALIZAR → panel amarillo
9. **25 niveles**: En consola: `Object.keys(LEVELS).length` → 25
10. **Toast queue**: Activar varios avisos a la vez — se reproducen en orden

#### Nota de vigencia · 27-10-2026

Este documento mantiene su registro histórico. La versión vigente es v12.9: consulta [docs/ACTUALIZACION_v12.9.md](docs/ACTUALIZACION_v12.9.md) y el [guion de historia](docs/GUION_HISTORIA_COMPLETA.md) para el contenido actual.


#### Nota de vigencia · v12.3 · 27-10-2026

Correcciones posteriores: franjas horizontales fuera de la cinemática de recuerdo; enemigos terrestres alineados por los pies y lienzos de sprites ampliados cuando una fila excedía su marco; Espejo Roto con patrón alternado, cambios de flanco cercanos y menor vida; L19 rediseñado con checkpoints, saltos alcanzables y fragmentos en repisas. Ver `docs/ACTUALIZACION_v12.3.md`.

#### Nota de vigencia · v12.4 · 27-10-2026

La antigua silueta humanoide del Vigía fue reemplazada por Farolín, una criatura terrestre original. Se corrigió el apoyo de los sprites PNG terrestres y se revisaron las ubicaciones de NPCs y enemigos en los 25 niveles; los voladores fuera del alcance del salto se reubicaron. Ver `docs/ACTUALIZACION_v12.4.md`.

---

## Fuente: `informe_v12.md`

### EMO-SHIFT TRAVEL v12 — Auditoría, dash vertical, 25 niveles y fixes

> > Estado vigente: v13.0. Este documento conserva su valor histórico; los cambios actuales están en [ACTUALIZACION_v13.0.md](docs/ACTUALIZACION_v13.0.md).

#### Resumen

Versión v12 basada en el ZIP v11.4 (proyecto completo del usuario). Aplicadas las correcciones críticas que pediste, siguiendo el orden del prompt:

1. **Dash multidireccional** (SHIFT+W arriba, SHIFT+S abajo, SHIFT solo horizontal)
2. **Límite superior del mundo** (techo invisible que evita que Nara escape por arriba)
3. **Enemigo inalcanzable de L15** corregido (ferrus movido a posición con suelo)
4. **Cola de avisos (toast queue)** que ya no sobrescribe avisos simultáneos
5. **Grafo de progresión explícito** (tabla LEVEL_NEXT en vez de Object.keys)
6. **Expansión a 25 niveles** (L17, L18, L19, S5, S6 — todos únicos)
7. **Scripts dev/ portables** (rutas relativas, no absolutas)

#### Matriz de auditoría y correcciones

| ID | Sistema/archivo | Problema | Causa | Corrección | Prueba | Estado |
|----|----------------|---------|-------|-----------|--------|---------|
| A-01 | `07_player.js` | Dash solo horizontal | `p.dashDir = p.facing` sin soporte vertical | Añadido `p.dashVertical` (0/-1/+1); SHIFT+W = arriba, SHIFT+S = abajo | Nara sube de y=366 a y=229 con dashV=-1 | **Aprobado** |
| A-02 | `08_tiles.js` | `tileAt(tx,ty<0)` devuelve aire → Nara escapa por arriba | `isSolidAt` no comprobaba `ty<0` | `isSolidAt` ahora devuelve true para `ty<0` (techo invisible) | Nara con dash up choca en y=0, no sigue subiendo | **Aprobado** |
| A-03 | `05_levels.js` L15 | Ferrus en col 82 row 10 sin suelo bajo (caía al agua) | Spawn sobre agua, sin `#` en filas 11-13 | Movido a col 30 row 10 (sobre `###` de row 13) | Ferrus ahora en mode='ground', y=353 (alcanzable) | **Aprobado** |
| A-04 | `13_ui_helpers.js` | `showToast` sobrescribe avisos simultáneos | Toast único con un solo timer | Cola FIFO de 3, deduplicación por firma en 60f | 3 toasts → primero muestra, otros encolados, aparecen en orden | **Aprobado** |
| A-05 | `15_level_manager.js` L202 | `Object.keys(LEVELS)` para fallback de progresión | Orden de props depende de inserción | Tabla `LEVEL_NEXT` centralizada; `Object.keys` solo como última red de seguridad | `completeLevel` usa `LEVEL_NEXT[L.key]` si no hay `next` | **Aprobado** |
| A-06 | `05_levels.js` | Solo 20 niveles (L1-L16 + S1-S4) | Diseño original | Añadidos L17, L18, L19, S5, S6 con identidades únicas | 25 niveles cargan sin error (`Object.keys(LEVELS).length === 25`) | **Aprobado** |
| A-07 | `dev/*.py` `dev/*.js` | Rutas absolutas `/home/z/my-project/game_v9/...` | Scripts heredados de otra máquina | `os.path.dirname(__file__)` + path relativo `../js/05_levels.js` | `grep /home/z dev/` solo muestra SRC de música (externo esperado) | **Aprobado** |
| A-08 | `dev/test_v9_full.py` | "20 mapas" hardcoded | Cantidad vieja | Actualizado a "25 mapas" y `loadLevel` (no `startLevel`) | Test carga los 25 mapas en navegador | **Aprobado** |

#### Cambios técnicos por archivo

##### `js/07_player.js`
- Nuevo campo `p.dashVertical` (0 = horizontal, -1 = arriba, +1 = abajo)
- Dash trigger detecta W/S presionado → dash vertical; si no, horizontal
- Dash movement: si `dashVertical != 0`, mueve en Y; si no, en X
- Reset de `dashVertical` en `resetPlayer()` y respawn

##### `js/08_tiles.js`
- `isSolidAt(tx, ty<0, emotion)` ahora devuelve `true` (techo invisible del mundo)
- El dash ascendente choca contra este techo y se cancela (vía `moveY` → `rectVsLevel`)

##### `js/13_ui_helpers.js`
- `toastQueue[]` (FIFO, máx 3)
- `lastToastSignature` + `lastToastFrame` para deduplicación en 60f
- `_showNextToast()` saca el siguiente de la cola
- `clearToasts()` para limpiar al cambiar de nivel

##### `js/15_level_manager.js`
- `completeLevel` usa `LEVEL_NEXT[Game.levelKey]` como fallback explícito
- `Object.keys(LEVELS)` solo como última red de seguridad
- `loadLevel` llama `clearToasts()` al cargar nivel nuevo

##### `js/05_levels.js`
- **5 niveles nuevos** (L17, L18, L19, S5, S6) — cada uno con identidad propia
- Tabla `LEVEL_NEXT` al final con el grafo de progresión explícito
- L15 ferrus movido de col 82 a col 30 (sobre suelo sólido)

##### `dev/validate_levels_v9.py`
- `PATH` ahora relativo (`../js/05_levels.js` desde `dev/`)

##### `dev/rebuild_levels_v9.py`
- `JSON_PATH` y `JS_PATH` ahora relativos

##### `dev/test_v9_full.py`
- "20 mapas" → "25 mapas"
- `startLevel` → `loadLevel` (nombre correcto de función)
- URL relativa `file://../index.html`

##### `dev/export_levels_v9.js`
- Rutas relativas vía `path.join(__dirname, '..')`

#### Diseño de los 5 niveles nuevos

##### L17 — "CÁMARAS DE CONTROL" (Acto 5: Manipulation Tour)
- **Mundo**: 3
- **Emoción**: Ira (con combinación Calma)
- **Mecánica**: válvulas (V) calentadas con Ira+Dash generan vapor; Calma flota en el vapor
- **Tema narrativo**: control familiar, silencios que esperaban
- **Conexión**: L6 (Guardián) → L17 → L18 → L7

##### L18 — "PASILLO DE LOS NO DICHO" (Acto 6: consecuencias)
- **Mundo**: 3
- **Emoción**: Miedo
- **Mecánica**: plataformas ocultas (H) reveladas con Miedo, conducen a rutas altas
- **Tema narrativo**: lo que no se dice pesa más
- **Conexión**: L17 → L18 → L7

##### L19 — "PRECIPICIO DE ERRORES" (Acto 9: descenso)
- **Mundo**: 4
- **Emoción**: Ira (gauntlet que combina todas)
- **Mecánica**: secuencias de dash, salto, doble salto, vapor, viento, oculto, agua
- **Tema narrativo**: cada paso es uno que el hermano no pudo dar
- **Conexión**: → L12 (La Voz Original, clímax)

##### S5 — "RAÍCES DEL PRISMA" (Secreto: Prisma del corazón)
- **Mundo**: 5 (secreto)
- **Mecánica**: puzzle de reflexión con estatuas de raíces y plataformas H
- **Activación**: comprar Prisma en tienda, usarlo cerca de estatua
- **Conexión**: S5 → L9 (Espejo Roto, jefe de mundo 3)

##### S6 — "HOYO NEGRO" (Secreto: Duelo del anillo de espinas)
- **Mundo**: 5 (secreto final alternativo)
- **Mecánica**: gauntlet de hordas con recompensa narrativa única
- **Activación**: comprar Anillo de Espinas, usarlo con poca vida cerca del cuarto jefe
- **Conexión**: S6 = final secreto (sin siguiente)

#### Tabla de progresión explícita (LEVEL_NEXT)

```
L1 → L2 → L3 → L4 → L5 → L6 → L17 → L18 → L7 → L8 → L9
                                                         ↓
                                          ┌──────────────┴──────────────┐
                                          ↓                              ↓
                                         L10                            L13
                                          ↓                              ↓
                              ┌───────────┴──────────┐                 L10
                              ↓                       ↓                 ↓
                             L11                     L16               (merge)
                              ↓                       ↓
                       ┌──────┴──────┐                L11
                       ↓             ↓                 ↓
                      L12           L14               (merge)
                     (FINAL)          ↓
                                     L12
                                      ↓
                                     L19 → L12 (alt path)
                                     
Secretos: S1→L1, S2→L12, S3→L1, S4→L12, S5→L9, S6=final secreto
```

#### Pruebas funcionales

| Prueba | Resultado | Detalle |
|--------|-----------|---------|
| Dash horizontal intacto | **Aprobado** | SHIFT solo → dash según `p.facing` |
| Dash vertical arriba (SHIFT+W) | **Aprobado** | Nara sube de y=366 a y=229 (137px = ~5 tiles) |
| Dash vertical abajo (SHIFT+S) | **Aprobado** | Nara baja de y=50 a y=187 (137px) |
| Límite superior del mundo | **Aprobado** | Nara con dash up choca en y=0, no sigue subiendo |
| Colisión al golpear techo | **Aprobado** | `vy` se cancela al chocar contra `ty<0` |
| Cola de toasts (3 avisos) | **Aprobado** | Primero muestra, otros encolados, aparecen en orden |
| Enemigo L15 alcanzable | **Aprobado** | Ferrus ahora en col 30 (suelo sólido), mode='ground' |
| 25 niveles cargan | **Aprobado** | `Object.keys(LEVELS).length === 25`, todos cargan sin error |
| Grafo explícito LEVEL_NEXT | **Aprobado** | `typeof LEVEL_NEXT === 'object'`, usado en `completeLevel` |
| Scripts dev/ portables | **Aprobado** | `grep /home/z dev/` solo muestra SRC externo de música |
| Niveles únicos (no clones) | **Aprobado** | L17/L18/L19/S5/S6 con geometrías y mecánicas distintas |

#### Referencias indie adaptadas

| Juego | Principio | Dónde se aplica |
|-------|-----------|-----------------|
| **Celeste** | Control preciso, ventanas de tolerancia | Dash vertical respeta colisiones reales; techo cancela dash; el jugador puede reaccionar |
| **Hollow Knight** | Dificultad que enseña, no castiga | L17 introduce válvula+vapor en lugar seguro; L19 combina mecánicas ya enseñadas antes del clímax |
| **Mega Man** | Colocación gradual de enemigos | L18 introduce H (oculto) con Miedo en secuencia enseñanza→práctica→desafío |
| **Sonic** | Ritmo: acción→descanso→revelación | L19 es gauntlet creciente; L17/L18 son más exploratorios |
| **GRIS/Neva** | Vínculo y narrativa visual | Diálogos del hermano en L17/L18/L19 con subtexto personal |

#### Limitaciones y tareas pendientes

- **Música original para 25 mapas**: el sistema de audio (`02_audio.js`) sigue usando los 9 MP3 existentes (menu/ira/calma/miedo/alegria/boss/finalboss/secreto/ending). Los 5 niveles nuevos usan música existente (L17=miedo, L18=miedo, L19=miedo, S5=secreto, S6=finalboss). La creación de pistas musicales originales por mapa queda fuera del alcance técnico del entorno (no se puede exportar audio desde aquí).
- **Objetos secretos de tienda (Prisma, Anillo, Papel, TNT, Estrella)**: las descripciones y los niveles S5/S6 están diseñados, pero la compra en tienda y activación por uso-cerca-de-estatua requieren un sistema de "use item near object" que no está implementado en `29_shop.js`. La tabla LEVEL_NEXT ya conecta S5 y S6 al grafo, pero el acceso real por objetos queda pendiente.
- **Cinemáticas mejoradas (prólogo con acciones, recuerdos con movimiento)**: el sistema `16_cinematics.js` sigue usando retratos + texto. La expansión a cinemáticas con acción visual requiere rediseñar el módulo completo, fuera del alcance de esta tarea.
- **Logros renombrados**: el array `ACHIEVEMENTS` se conserva intacto (22 logros). El renombrado con títulos memorables requiere edición manual de cada entrada, pendiente.

#### Cómo reproducir las pruebas

1. **Dash vertical**: Cargar L1, pulsar 1 (Ira), luego SHIFT+W para subir o SHIFT+S para bajar
2. **Ceiling**: Cargar cualquier nivel, dar doble salto+dash up repetidamente — Nara no sale del mapa por arriba
3. **Toast queue**: Activar varios logros o toasts a la vez — se reproducen en orden, no se sobrescriben
4. **L15 enemigo**: Cargar L15, ir a col 30 — el ferrus está en el suelo, alcanzable con dash de Ira
5. **25 niveles**: En el selector de niveles o vía `loadLevel('L17')`, `loadLevel('S5')`, etc.
6. **Dev scripts portables**: `cd dev/ && python3 validate_levels_v9.py` funciona desde cualquier ruta

#### Criterio final

EMO-SHIFT TRAVEL v12 conserva su identidad (4 emociones, jefes únicos, hermano NPC, recuerdos) y ahora tiene:
- **Dash multidireccional** que respeta colisiones y techo
- **25 niveles** con identidades propias (no clones)
- **Grafo de progresión explícito** que no depende del orden de propiedades
- **Cola de avisos** que no sobrescribe ni satura
- **Scripts dev portables** sin rutas absolutas de otra máquina
- **L15 enemigo arreglado** (ya no está atrapado sobre agua)

#### Nota de vigencia · 27-10-2026

Este documento mantiene su registro histórico. La versión vigente es v12.9: consulta [docs/ACTUALIZACION_v12.9.md](docs/ACTUALIZACION_v12.9.md) y el [guion de historia](docs/GUION_HISTORIA_COMPLETA.md) para el contenido actual.

---

## Fuente: `informe_v9.6.md`

### Informe — EMO-SHIFT TRAVEL v9.6

> > Estado vigente: v13.0. Este documento conserva su valor histórico; los cambios actuales están en [ACTUALIZACION_v13.0.md](docs/ACTUALIZACION_v13.0.md).

#### 1. Resumen

Esta versión añade el **sistema completo de tiendas** (máquinas
expendedoras funcionales), **sprites PNG reales** para 6 tipos de
enemigos, e integra **23 objetos nuevos** del autor (assets
proporcionados en `Assets faltantes.zip`).

No se han roto las mecánicas existentes: el movimiento, los jefes,
los powerups, la personalización y la persistencia siguen
funcionando como en v9.5.

#### 2. Errores encontrados y corregidos

##### Error 1: `drawNara` recursión infinita en motor PNG (v9.3, ya corregido)
- **Causa**: `_originalDrawNaraRLE = drawNara` apuntaba a la nueva
  función PNG, no a la RLE original (por hoisting de JS).
- **Solución**: renombrada a `drawNaraRLE` (nombre exclusivo).

##### Error 2: Crouch hundía 10px bajo el suelo (v9.5, ya corregido)
- **Causa**: el render usaba siempre `NARA_HITBOX_H=26` para
  `footY`, incluso cuando `p.h=16` (agachado).
- **Solución**: `hitH = (state==='crouch') ? CROUCH_H : NARA_HITBOX_H`.

##### Error 3: Bob vertical de 1px en idle (v9.4, ya corregido)
- **Causa**: `fx.bob` aplicaba `Math.sin > 0.55 ? 1 : 0`.
- **Solución**: `bob: 0` siempre. La respiración ya está en los
  frames del GIF (o idle static en v9.5).

##### Error 4: Partículas del retrato cinemático titilaban (v9.4, ya corregido)
- **Causa**: `Math.random()` por frame para el alpha.
- **Solución**: alpha determinista por índice: `Math.sin(i*0.7)`.

##### Error 5: Apertura de tienda no detectaba máquinas adyacentes (v9.6)
- **Causa**: el escaneo solo miraba tiles del cuerpo del jugador,
  no tiles adyacentes.
- **Solución**: extender el rango horizontal ±1 tile y verificar
  distancia en píxeles (< 60px).

#### 3. Tiendas — implementación completa

##### 3.1 Catálogo centralizado (SHOP_ITEMS en 06_game_state.js)

14 items en 3 categorías, todos con efecto funcional real:

| ID | Nombre | Categoría | Precio | Efecto |
|---|---|---|---|---|
| up_dashRange | Dash +alcance | mejora | 80 | +1 nivel a UPGRADES.dashRange |
| up_cooldown | Dash recarga | mejora | 80 | +1 nivel a UPGRADES.cooldown |
| up_doubleJump | Doble salto +alto | mejora | 90 | +1 nivel a UPGRADES.doubleJump |
| up_slowFall | Caída lenta+ | mejora | 70 | +1 nivel a UPGRADES.slowFall |
| up_revealRadius | Visión Miedo+ | mejora | 90 | +1 nivel a UPGRADES.revealRadius |
| up_maxHp | +Vida máxima | mejora | 120 | +1 nivel a UPGRADES.maxHp, cura al máximo |
| c_potion | Poción | consumible | 30 | +1 a inventory.potion (tecla P para usar) |
| c_shield | Escudo | consumible | 50 | +1 a inventory.shield (auto-consume al recibir golpe) |
| c_extra_life | Vida extra | consumible | 100 | +1 a inventory.extra_life (auto-consume al morir) |
| cos_scarf_purple | Bufanda Púrpura | cosmético | 60 | desbloquea scarf='purple' (oneTime) |
| cos_scarf_winter | Bufanda Nieve | cosmético | 80 | desbloquea scarf='winter' (oneTime) |
| cos_hat_beanie | Gorro de lana | cosmético | 50 | desbloquea hat='beanie' (oneTime) |
| cos_hat_flower | Flor | cosmético | 80 | desbloquea hat='flower' (oneTime) |
| cos_outfit_hoodie | Buzo del andén | cosmético | 100 | desbloquea outfit='hoodie' (oneTime) |

##### 3.2 Distribución de máquinas por nivel

Lista definitiva de ubicaciones (respetando todas las reglas
obligatorias: nada en L1-L4, separación mínima 2 niveles, nada en
jefes, nada en paredes/peligros):

| Nivel | Mundo | Emoción | M en columna | Notas |
|---|---|---|---|---|
| L1-L4 | 1-2 | — | SIN TIENDA | regla 1 (ninguna en 1-4) |
| L5 | 2 | calma | col 87 | primera tienda (CAVERNAS REFLECTANTES) |
| L6 (jefe) | 2 | — | SIN TIENDA | jefe, sin tienda |
| L7 | 3 | miedo | col 75 | 2 niveles después de L5 ✓ |
| L8 | 3 | — | SIN TIENDA | respeta separación |
| L9 (jefe) | 3 | — | SIN TIENDA | jefe |
| L10 | 4 | alegria | col 60 | 3 niveles después de L7 ✓ |
| L11 | 4 | — | SIN TIENDA | respeta separación |
| L12 (jefe) | 4 | — | SIN TIENDA | jefe |
| L13 (ruta) | 3 | miedo | col 73 | 3 niveles después de L10 ✓ |
| L14 (ruta) | 4 | — | SIN TIENDA | respeta separación |
| L15 (extra) | 2 | — | SIN TIENDA | respeta separación |
| L16 | 4 | alegria | col 60 | 3 niveles después de L13 ✓ |
| S1-S4 (secretos) | — | — | SIN TIENDA | niveles secretos, sin tiendas |

**Verificado en runtime**: cada nivel objetivo tiene exactamente 1
tile M, y L1-L4 + jefes tienen 0.

##### 3.3 Sistema económico

- Usa **memoryPoints** (moneda existente, sin crear nueva moneda).
- Memoria se obtiene: +5 por fragmento, +30 por nivel completado,
  +20 por logro, +1 por uso de mejora (no implementado).
- Mostrar saldo en tiempo real en la tienda (`#shopMemoryPts`).
- Compras inválidas (puntos insuficientes, ya comprado, al máximo)
  no descuentan nada y muestran toast de aviso.

##### 3.4 Co-op

- Solo P1 abre la tienda (verificación `!p.isP2`).
- El descuento de puntos se hace UNA vez (estado 'shop' congela la
  simulación).
- AMBOS jugadores se benefician: escudo/vida extra protegen a
  cualquiera; maxHp afecta a ambos; accesorios desbloqueados están
  disponibles para ambos.

#### 4. Enemigos — sprites PNG reales

##### 4.1 Auditoría de assets

**Assets disponibles** (de `Assets faltantes.zip`):

- `enemigos_v7/`: 6 enemigos × 3 frames (22-26 px de ancho)
  - brasita, cefiro, golemita, gotita, sombrita, voltio
- `enemigos/`: 7 enemigos × 4-6 frames (19-47 px de ancho)
  - cangrejo, craneo, golem, lobo, lobo_oscuro, murcielago, rata
- `objetos_zroth/`: 23 objetos de 32×32 (para iconos de tienda)
- `objetos/`: 7 objetos (checkpoint, eco, farol, fragmento, puerta,
  tren_vagon, etc.)

##### 4.2 Mapeo SPECIES → PNG

| SPECIES (actual) | Carpeta PNG | Frames | Tamaño | ¿Disponible? |
|---|---|---|---|---|
| brasita | brasita | 3 | 22x24 | ✅ |
| gotita | gotita | 3 | 24x18 | ✅ |
| voltio | voltio | 3 | 22x20 | ✅ |
| petalo | cefiro | 3 | 26x20 | ✅ (renombrado) |
| ferrus | golemita | 3 | 26x28 | ✅ (renombrado) |
| hueso | sombrita | 3 | 22x24 | ✅ (renombrado) |
| ratico | (sin PNG) | — | — | ❌ cae a RLE |

##### 4.3 Renderizado

- **Módulo `05c4_enemy_png.js`**: preload de PNGs al arranque,
  función `tryDraw(ctx, e, sx, sy, drawH, drawW, flip)` que dibuja
  el frame correcto basado en `enemyFrameIndex`.
- **`drawEnemyCreature` actualizado** en 14_render.js: intenta
  PRIMERO el PNG, si no está disponible cae al RLE de WORLD_DATA.
  **NO usa placeholders genéricos**: el fallback es el sprite
  pixel-art RLE original.
- Conserva sombra elíptica, aura emocional y chispitas de eco.

##### 4.4 Hitboxes

Las hitboxes (`SPECIES.hitW`/`hitH`) no se han modificado. Siguen
siendo coherentes con el tamaño visual de los sprites (ajustadas en
v9.0). El render del PNG usa `def.h` como altura objetivo y
mantiene el aspect ratio del PNG.

#### 5. Mapas — cambios

No se han modificado las geometrías de los niveles existentes para
no romper las rutas validadas por BFS. Solo se han añadido los
tiles 'M' en las ubicaciones listadas en §3.2.

La paleta Emo ya estaba aplicada desde v9.3 (CSS + EMOTION_INFO).
Cada mundo conserva su identidad:
- Mundo 1 (Ira): tonos naranja/borgoña #EB5A2F / #511410
- Mundo 2 (Calma): verde bosque #10422B + amarillo lima #DFE05C
- Mundo 3 (Miedo): vino #5D1034 + malva #D8BADA
- Mundo 4 (Alegría): amarillo lima #DFE05C + crema #FAE9E1

#### 6. Pruebas de aceptación

##### Tiendas
- ✅ L1-L4 no contienen máquinas expendedoras (count=0)
- ✅ Primera tienda aparece en L5
- ✅ Separación mínima 2 niveles respetada (L5→L7→L10→L13→L16)
- ✅ Cada tienda abre (state='shop') y cierra (state='playing')
- ✅ Compras descuentan puntos UNA sola vez
- ✅ Compras inválidas no alteran inventario ni progreso
- ✅ Mejoras adquiridas tienen efecto real (verificado maxHp)
- ✅ Guardado y carga conservan progreso (verificado tras reload)

##### Enemigos
- ✅ 6 enemigos con PNG real (brasita, gotita, voltio, petalo, ferrus, hueso)
- ✅ ratico cae a RLE (sin PNG directo)
- ✅ No hay animaciones superpuestas (un solo sprite por frame)
- ✅ PNG cargado: 22x24, 3 frames
- ✅ Sintaxis JS válida en todos los módulos

##### Regresión general
- ✅ El juego inicia desde cero (sin guardado)
- ✅ El juego inicia con guardado (verificado memoryPoints=390,
  upgrades.dashRange=1, inventory.potion=1 tras reload)
- ✅ Menú, selección de nivel, pausa, opciones siguen funcionando
- ✅ No aparecen errores nuevos en la consola del navegador

##### Pendientes (no implementadas)
- ❌ Mejora de IA de enemigos: NO se ha añadido detección/seguimiento
  del jugador. La patrulla senoidal original sigue activa (estable).
- ❌ Rediseño visual completo de mapas: NO se han modificado las
  geometrías. Solo se aplicó la paleta Emo (v9.3) y se añadieron
  tiles M en ubicaciones seguras.
- ❌ HUD visual de consumibles: NO se muestran iconos de
  poción/escudo/vida extra en el HUD. El jugador puede verlos
  abriendo la tienda (verifica `inventory`).

#### 7. Archivos nuevos y modificados

##### Nuevos
- `js/29_shop.js` — sistema completo de tiendas
- `js/05c4_enemy_png.js` — motor de sprites PNG para enemigos
- `assets/enemies/` (6 carpetas con 3 frames PNG cada una)
- `assets/enemies/full/` (7 carpetas con 4-6 frames PNG cada una)
- `assets/objects/` (23 objetos PNG de 32×32)
- `informe_v9.6.md` (este archivo)

##### Modificados
- `js/06_game_state.js` — SHOP_ITEMS, Game.inventory,
  Game.purchasedItems, SAVE_VERSION=3, saveGame/loadGame/resetAllProgress
- `js/07_player.js` — interacción con tile 'M', escudo/vida extra en
  damagePlayer/killPlayer
- `js/14_render.js` — render del tile 'M', uso de PNG en
  drawEnemyCreature
- `js/18_input.js` — cerrar tienda con E/ESC, usar poción con P
- `js/19_game_loop.js` — pausa el mundo cuando state='shop'
- `js/28_boot.js` — initShopUI al arranque
- `js/05_levels.js` — tiles 'M' añadidos en L5, L7, L10, L13, L16
- `index.html` — overlay #shopScreen + scripts 05c4 y 29
- `css/styles.css` — estilos de .shop-card y #shopScreen
- `CHANGELOG.md` — actualizado con v9.6

#### 8. Cómo arrancar

1. Descomprime el zip.
2. Sirve la carpeta con `python3 -m http.server 8765` (recomendado)
   o abre `index.html` directamente con doble-clic.
3. JUGAR → elige dificultad → selecciona nivel L5+.
4. Camina hasta la máquina expendedora (ícono grande con sprite de
   vending). Cuando estés cerca, verás un "E" pulsante amarillo.
5. Pulsa E para abrir la tienda.
6. Compra con click en las tarjetas.
7. Cierra con E o ESC.

#### 9. Resumen de funciones pendientes

- Mejora de IA de enemigos (detección/seguimiento del jugador)
- HUD visual de consumibles (poción/escudo/vida extra como iconos)
- Rediseño visual completo de mapas (cambiar geometrías, no solo
  paleta)
- Animaciones adicionales de enemigos (ataque, daño, derrota):
  los PNG actuales son solo 3 frames (idle/run)

**Prioridad general respetada**: funcionalidad primero (tiendas
100% funcionales con efectos reales), coherencia visual después
(PNG de enemigos integrados), contenido nuevo al final (objetos
PNG disponibles pero no todos integrados en gameplay).

#### Nota de vigencia · 27-10-2026

Este documento mantiene su registro histórico. La versión vigente es v12.9: consulta [docs/ACTUALIZACION_v12.9.md](docs/ACTUALIZACION_v12.9.md) y el [guion de historia](docs/GUION_HISTORIA_COMPLETA.md) para el contenido actual.

---

## Fuente: `informe_v9.7.md`

### Informe — EMO-SHIFT TRAVEL v9.7

> > Estado vigente: v13.0. Este documento conserva su valor histórico; los cambios actuales están en [ACTUALIZACION_v13.0.md](docs/ACTUALIZACION_v13.0.md).

#### 1. Problema corregido: animación idle/jump superpuesta

##### Causa raíz
`rectVsLevel` usaba `p.y+p.h-1` (1px ARRIBA de los pies) como borde
inferior de colisión. Cuando el jugador estaba EXACTAMENTE sobre el
suelo (p.y+p.h == top de la tile del suelo), ese borde caía en la fila
del cuerpo, no en la del suelo → NO detectaba colisión → grounded=false
→ state='fall' (con vy=0.55 de la gravedad) → al siguiente frame
re-colisionaba → state='idle'. El estado alternaba entre 'idle' y 'fall'
cada 2 frames, causando que el sprite "titilara" entre idle y jump.

##### Solución
Añadido un **ground sensor** en `updatePlayer` (07_player.js): después
de moveY, si el jugador NO está grounded, se comprueba si hay tile
sólido en la fila JUSTO DEBAJO de los pies (p.y+p.h). Si lo hay, se
marca grounded=true, vy=0 y se hace snap al suelo.

##### Verificación
- Estado estable: `idle grounded=true vy=0` durante 5+ segundos ✓
- Walk estable: `run grounded=true` sin flicker ✓
- Jump→fall→idle: transición limpia al aterrizar ✓
- VLM confirmó: "no duplicated sprites, ghost images, or jump animations"

#### 2. Paleta atmosférica (sin neón)

##### Cambios
- **CSS** (`styles.css`): sustituidos los tonos saturados por:
  - Acento primario: dorado envejecido #C9A961 (antes lima #DFE05C)
  - Acento secundario: lavanda apagada #8E7CAE (antes malva #D8BADA)
  - Texto: marfil cálido #E8DDC4 (antes crema #FAE9E1)
  - Fondos: azul petróleo oscuro #0c1018 (antes #101116)
  - Ira: terracota #B5573A (antes naranja #EB5A2F)
  - Calma: verde salvia #5A8C7A (antes verde bosque #10422B)
  - Miedo: lavanda apagada #6E5A8E (antes vino #5D1034)
  - Alegría: dorado suave #C9A961 (antes lima #DFE05C)
- **EMOTION_INFO** (`01_config.js`): mismos colores aplicados al
  mundo (cielo, suelo, niebla, parallax, groundEdge).

#### 3. Sombra del hermano — sprite procedural

##### Implementación
- Nuevo módulo `05c5_shadow_brother.js` con sprite pixel-art procedural.
- Canvas 36×44, baseline 42. Colores: azul petróleo oscuro #1F2A38,
  contorno #0E1520, bufanda morada #5A4A7A, ojos marfil #E8DDC4.
- Animaciones: appear (fade-in + aura), idle (respiración sutil),
  walk (pasos), vanish (fade-out + partículas).
- Función global `drawShadowBrother(ctx, x, y, anim, frame, facing, alpha, scale, fx)`.

#### 4. Cinemáticas de recuerdos

##### Sistema
- Nuevo módulo `30_memory_cinematics.js`.
- Catálogo `MEMORIES_BY_LEVEL` con 16 entradas (L1-L16), cada una con:
  title, character (nara/shadow/jefe), bg, emotion, text, duration.
- Se activa al completar un nivel CON TODOS los fragmentos
  (`Game.fragmentsCollected >= Game.fragmentsTotal`).
- NO se reactiva si el recuerdo ya está desbloqueado
  (`Game.unlockedMemories[levelKey]`).
- Se puede saltar con ESPACIO/ENTER/ESC.
- Duración: 600-800 frames (10-13s).
- Estructura: fade-in (1s) → escena con personaje + partículas
  doradas → texto del recuerdo → fade-out.
- HUD oculto durante la cinemática.

##### Persistencia
- `Game.unlockedMemories` añadido al blob de guardado (SAVE_VERSION=4).
- Validación al cargar. Migración legacy automática.

##### Integración con completeLevel
- En `15_level_manager.js`, `completeLevel()` ahora comprueba:
  `allFrags && !memoryAlreadyUnlocked` → si true, lanza la cinemática
  antes de ir a showLevelSelect. Si false, comportamiento habitual.

#### 5. Tabla de recuerdos por nivel

| Nivel | Título | Personaje | Frase |
|---|---|---|---|
| L1 | ANDÉN CERO | shadow | "No recordaba su voz. Pero nunca había olvidado cómo me esperaba." |
| L2 | VÍAS OLVIDADAS | nara | "Aquel día no perdimos el camino. Dejamos de caminar juntos." |
| L3 | ECO MENOR | eco_menor | "La primera vez que oí su silencio, supe que algo se había roto para siempre." |
| L4 | ESTACIÓN MAREA | nara | "Aprendí a flotar sobre lo que me hundía. Pero no era lo mismo sin él." |
| L5 | CAVERNAS REFLECTANTES | nara | "Cada reflejo era una versión de mí que todavía lo buscaba." |
| L6 | GUARDIÁN DEL SILENCIO | guardian | "El silencio no era vacío. Era lo que él no se atrevía a decirme." |
| L7 | VOLTAJE NOCTURNO | nara | "Lo oculto se revela solo cuando dejas de temer mirarlo." |
| L8 | PASILLO INVERSO | shadow | "Caminé en sentido contrario por mucho tiempo. Y él esperaba al final." |
| L9 | ESPEJO ROTO | espejo | "No todo lo que se rompe desaparece. A veces solo está esperando ser visto." |
| L10 | BRISA ALTA | nara | "Por primera vez, el recuerdo no dolía igual." |
| L11 | JARDINES COLGANTES | nara | "Había cosas que crecí sin ver, colgadas donde él las dejó para mí." |
| L12 | LA VOZ ORIGINAL | voz | "Al final, su voz y la mía eran la misma melodía, rota y reconstruida." |
| L13 | ESTACIÓN ESPEJO | nara | "Cada puerta exige una llave distinta. Pero yo era todas las llaves." |
| L14 | VÍA DEL CIELO | nara | "Confío en el viento. No porque me lleve a él, sino porque me lleva." |
| L15 | DEPÓSITO DE AGUA | shadow | "El agua que dormía aquí guardaba algo que él no quiso olvidar." |
| L16 | JARDINES COLGANTES | shadow | "Bajo el viento escondió plataformas. Solo el miedo me las reveló." |

#### 6. Pruebas realizadas

##### Animaciones
- ✅ Idle estable durante 5s (state='idle grounded=true' consistente)
- ✅ Walk/run estable sin flicker
- ✅ Jump→fall→idle al aterrizar (transición limpia)
- ✅ VLM: "no duplicated sprites, ghost images, or jump animations"

##### Recuerdos
- ✅ completeLevel con todos los fragmentos → state='memoryCinematic'
- ✅ Cinematic visible (personaje + texto + atmósfera oscura)
- ✅ ESC salta la cinemática → state='menu' + levelSelect visible
- ✅ Recuerdo registrado: Game.unlockedMemories[levelKey]=true
- ✅ No se reactiva si ya desbloqueado
- ✅ Vuelve a selección de niveles

##### Paleta
- ✅ CSS actualizado con tonos atmosféricos
- ✅ EMOTION_INFO actualizado

##### Sintaxis
- ✅ Todos los JS pasan `node --check`

#### 7. Archivos nuevos y modificados

##### Nuevos
- `js/05c5_shadow_brother.js` — sprite procedural de la Sombra
- `js/30_memory_cinematics.js` — sistema de cinemáticas de recuerdos
- `informe_v9.7.md` — este informe

##### Modificados
- `js/07_player.js` — ground sensor fix (idle/jump overlap)
- `js/01_config.js` — EMOTION_INFO con paleta atmosférica
- `js/06_game_state.js` — Game.unlockedMemories, SAVE_VERSION=4
- `js/14_render.js` — drawMemoryCinematic en render(), P2 aro visual
- `js/15_level_manager.js` — completeLevel lanza cinemática de recuerdo
- `js/18_input.js` — skip memory cinematic con ESPACIO/ENTER/ESC
- `js/19_game_loop.js` — fixedUpdate maneja state='memoryCinematic'
- `css/styles.css` — paleta atmosférica + #memoryCinematic transparente
- `index.html` — overlay #memoryCinematic + scripts 05c5 y 30

#### 8. Pendientes

- Renovación visual completa de las cinemáticas EXISTENTES (intro,
  finales): no se han modificado en esta iteracción.
- Sprites dedicados para cada jefe en las cinemáticas de recuerdo
  (actualmente usan un placeholder circular).
- Mejora de IA de enemigos: no se ha modificado en esta versión.

#### Nota de vigencia · 27-10-2026

Este documento mantiene su registro histórico. La versión vigente es v12.9: consulta [docs/ACTUALIZACION_v12.9.md](docs/ACTUALIZACION_v12.9.md) y el [guion de historia](docs/GUION_HISTORIA_COMPLETA.md) para el contenido actual.

---

## Fuente: `PROMPT_UNITY_2D.md`

### PROMPT — Reconstruir EMO-SHIFT TRAVEL v13.0 en Unity 2D

> Copia este documento completo como prompt para una IA (o úsalo como
> especificación de equipo) para reconstruir el juego en **Unity 2D**
> con todo el contenido de la versión HTML v12.9 "Voces que vuelven".
> Está escrito para ser autónomo: no necesita contexto previo.

---

Eres un desarrollador senior de Unity 2D. Reconstruye **EMO-SHIFT TRAVEL**,
un plataformero de puzles donde el jugador cambia de emoción en tiempo real
y cada emoción cambia la física y las reglas del mundo. Entrega un proyecto
Unity (2022.3 LTS o superior, URP o 2D renderer por defecto) con la
estructura descrita abajo. El juego debe ser 100 % jugable con teclado.

#### 1. Identidad y tono

- Título: EMO-SHIFT TRAVEL — Viaje de Recuerdos. Estación de tren surrealista.
- Nara, joven con chaqueta azul marino, bufanda roja con franjas amarillas,
  falda esmeralda y botas marrones, busca la voz de su hermano en una cinta
  rota recorriendo el "Andén Cero".
- Paleta visual: azul tinta, cobre apagado `#bd8067`, lavanda ceniza `#85889c`, jade gris `#63877f` y marfil cálido. Mantén saturación controlada, fondos profundos y cero neón. Separa el color de escena de la paleta de Nara.
- Referencias: Celeste (game feel), Gris (emociones = paletas), Animal Well
  (secretos), SANABI (ganchos de historia).

#### 2. Mecánica central: emociones

Cuatro estados intercambiables con las teclas 1-4 (reasignables). Cada uno
modifica la física y el color del mundo (lerp de paleta en 0.5 s):

| Emoción | Nombre | Cambia | Uso en puzzles |
|---|---|---|---|
| Ira | IRA · BRASA | +12 % velocidad, habilita DASH (Shift, 9.8 px/f, cooldown 26 f) | Romper barreras B, golpear jefes/criaturas, calentar válvulas V |
| Calma | CALMA · MAREA | caída lenta (1.7 px/f), camina sobre agua W | Cruzar lagos, flotar en columnas de vapor |
| Miedo | MIEDO · VOLTAJE | plataformas ocultas H se vuelven sólidas, pared desliza | Puentes invisibles, wall-jump |
| Alegría | ALEGRÍA · BRISA | doble salto (-9.8 px/f), corrientes ^ te elevan | Ascensores de viento, huecos amplios |

**Resonancia Emocional**: combinar emociones en secuencia. Ejemplo: calentar
una válvula (dash de Ira sobre V) crea 5 tiles de vapor sobre ella durante
4 s; flotar en el vapor con Calma sube al jugador.

#### 3. Física del jugador (valores exactos)

Tile = 28 px. Hitbox 18×26 (agachado 18×16). Constantes (unidades px/frame
a 60 fps, usar Fixed timestep 0.0167):

```
gravedad 0.55 · caída máx 11 · aceleración 0.7 · velocidad máx 3.8
fricción suelo 0.78 · aire 0.94
salto -10.8 · corte de salto ×0.45 (SOLO saltos iniciados por el jugador)
coyote 7 f · buffer 8 f
wall-slide 2.2 · wall-jump ±6.8 / -10.2 · lock 8 f
dash 9.8 · duración 10 f · cooldown 26 f
doble salto -9.8 · caída lenta Calma 1.7
RESORTE: -13.5 con noCut 34 f (el impulso NUNCA se recorta) — regla crítica
viento (^, con Alegría): vy = -7 mientras se solapa
vapor: vy = -6.2 mientras se solapa
```

Reglas de diseño de niveles: salto ≈ 3.7 tiles alto / 5 ancho; doble salto
+3; resorte ≈ 6. **Todo nivel se valida con un solver**: desde el spawn P se
deben alcanzar la puerta D y TODOS los fragmentos F.

#### 4. Personaje: Nara (animaciones y personalización)

- Sprite base 40×36, pivote en los pies (baseline y=34), vista lateral.
- **11 animaciones**: idle (4 f, 6 fps), run (8 f, 12 fps), jump (3 f),
  fall (3 f), dash (3 f), hurt (2 f), crouch (2 f), wall (2 f), lookup (1 f),
  interact (2 f, escucha la cinta), victory (2 f, celebra) — cada una con
  volteo east/west (o Animator con flipX).
- Animaciones de historia: usa interact/lookup/run/victory en la intro y
  cinemáticas (ver §10).
- **Personalización por recoloreo de zonas** (SpriteRenderer + paleta o
  shader swap): ropa de Nara se tiñe con la emoción activa POR DEFECTO;
  si equipa un atuendo, esa prenda mantiene su color. Zonas: chaqueta C,
  falda K, leggings P, botas B, bufanda F+franja Y, pelo H.
  - 8 atuendos: Reactiva (por emoción), Abrigo largo, Chaqueta corta,
    Chaleco vintage, Buzo del andén, Vestido baya, Uniforme de estación,
    Noche estrellada.
  - 7 bufandas: Reactiva, Roja, Azul, Verde, Dorada, Púrpura, Nieve.
  - 6 gorros: ninguno, Gorra, Gorro de lana, Flor, Corona, Aureola.
  - Se compran con puntos de memoria (◆) o se desbloquean cada 10 fragmentos.
  - SIN bordados ni capas ajenas: solo recoloreo de la ropa actual + gorros.

#### 5. Niveles (27 mapas definidos)

La selección visual usa `LEVEL_SELECT_ORDER`; la progresión jugable usa el
grafo `LEVEL_NEXT` y los campos `next`. No deducir destinos del orden de
declaración de niveles. Niveles sin ruta explícita terminan su rama. L6 abre
L15 o L17→L18 y ambas rutas convergen en L7; L10 abre L11 o L16; L11 abre
L12, L14 o L19, y L19→L20→L21→L12. Mantener los 6 secretos y sus
condiciones de desbloqueo.

L19 debe conservar tramos de plataformas seguros, huecos cortos con repisas
de aterrizaje, tres checkpoints y una barrera central que enseñe dash. Los seis
fragmentos deben estar a una altura alcanzable con salto normal; H solo abre
un desvío opcional.

Tilemap por nivel, tiles de 28 px (escala 1 unidad = 28 px recomendado).
Chars → tiles: `#` suelo · `B` barrera rompible (dash) · `H` oculta (Miedo)
· `Y` cristal frágil (45 f pisado) · `G` compuerta (abre con botón O) ·
`J` resorte · `O` botón · `Z` interruptor de emoción · `W` agua ·
`^` viento · `V` válvula · `X` pinchos (muerte) · `F` fragmento ·
`C` checkpoint · `E` spawn de criatura · `T` farol guía · `P` spawn ·
`D` puerta de salida (requiere TODOS los F).

Mapas (120×18): L1 Andén Cero (tutorial) · L2 Vías Olvidadas (resortes) ·
L3 **Eco Menor** (jefe) · L4 Estación Marea (agua+válvula) · L5 Cavernas
Reflectantes · L6 **Guardián del Silencio** (jefe) · L15 Depósito de Agua ·
L7 Voltaje Nocturno (ocultas H) · L8 Pasillo Inverso (mezcla + viento) ·
L9 **Espejo Roto** (jefe) · L10 Brisa Alta · L16 Jardines Colgantes ·
L11 Cumbre Tormentosa · L12 **La Voz Original** (jefe final) · L13/L14
rutas alternativas (se desbloquean como bifurcación tras L9/L11) ·
L17 Cámaras de Control · L18 Pasillo de los No Dicho · L19 Precipicio de Errores ·
L20 Sala de Espera · L21 La Llamada que Sí Llega ·
S1 Habitación 0 (secreto: 6 niveles) · S2 Vacío Eterno (secreto: campaña) ·
S3 Andén Negativo (secreto: vencer Guardián) · S4 La Última Cinta
(secreto: vencer Espejo Roto).

#### 6. Elementos interactivos del suelo

- **Resorte J**: al pisarlo vy=-13.5 + noCut 34 f + recarga doble salto +
  partículas + squash&stretch. (Corregido: el impulso externo nunca se
  recorta con el corte de salto variable.)
- **Botón O** (pulsable, pulso rojo visible): abre TODAS las compuertas G
  del nivel para siempre (barras metálicas → marco vacío con luz verde).
- **Cristal Y**: cruje a los 16/32 f y se rompe a los 45 f pisado (3 sprites
  de agrietado), se recarga al reiniciar nivel.
- **Interruptor Z**: rota a la siguiente emoción al pisarlo.
- **Válvula V**: dash de Ira sobre ella → 4 s caliente → columna de vapor
  mientras Calma esté activa; el impulso acumulado se limita a seis tiles.
- **Checkpoint C**: farol apagado → encendido con halo; guarda respawn.
- **Puerta D**: cerrada (cerradura dorada) → haz de luz al completar →
  secuencia: Nara camina sola, celebra (victory), hojas corredizas se abren
  en 4 frames, es absorbida (escala → 0) y fundido a resumen de nivel.
  NUNCA dejar el juego congelado durante la transición.

#### 7. Criaturas (8 especies, IA simple)

Patrulla senoidal (ground: pegada al suelo, gira en los extremos; fly:
balanceo vertical). Daño por contacto; mueren al ser dasheadas con Ira.

| Especie | Modo | Velocidad | Tamaño dibujo |
|---|---|---|---|
| Brasita | suelo | 1.25× | 30 px (rápida, fuego) |
| Ratico | suelo | 1.15× | 24 px (rata del andén) |
| Gotita | suelo | 0.70× | 27 px (lenta, agua) |
| Ferrus | suelo | 0.50× | 27 px (acorazada, metal) |
| Voltio | vuelo | 1.35× | 30 px (chispa eléctrica) |
| Pétalo | vuelo | 0.95× | 30 px (flotante, naturaleza) |
| Hueso | vuelo | 0.90× | 30 px (cráneo errante) |
| Farolín | suelo | 0.85× | 36 px (criatura baja de musgo con luz cálida; reemplaza al antiguo Vigía) |

Reparto por mundo: Ira→Brasita/Ratico · Calma→Gotita/Pétalo ·
Miedo→Voltio/Hueso · Alegría→Pétalo · Secretos→Eco fantasma (espectro
translúcido con ojos que siguen al jugador).

Los enemigos terrestres apoyan los pies sobre suelo o plataformas sólidas.
Los voladores se ubican dentro del alcance normal de salto y conservan su
balanceo corto.

#### 8. Jefes (4, mecánicas ÚNICAS e intransferibles)

Golpeables SOLO con dash de Ira; ventana de castigo tras cada ataque;
barra de vida arriba; cambio de fase = nueva emoción + táctica.

1. **Eco Menor (L3, 8 HP, 3 fases)** — DISPAROS: fase 1 triple dirigido
   (proyectil con gravedad 0.22), fase 2 ráfaga radial de 8, fase 3 rayos
   celestes sobre el jugador + 2 dirigidos.
2. **Guardián del Silencio (L6, 14 HP, 3 fases)** — NUNCA dispara: sismo
   (se sitúa sobre ti 34 f con INDICADOR de círculo rojo en el suelo, cae,
   2 ondas de choque por el suelo que se saltan), embestida horizontal
   (telegrafía 26 f), pilares de silencio (fase 3: destructibles con dash,
   emiten anillos expandibles).
3. **Espejo Roto (L9, 8 HP por fase, 3 fases)** — alterna un clon cercano que
   anuncia su embestida y un cambio de flanco dentro del alcance de dash. Evitar
   destinos aleatorios fuera de cámara; tras el cambio queda una recuperación
   vulnerable. La fase invisible se limita al fundido breve de 18 frames.
4. **La Voz Original (L12, 20 HP, 4 fases)** — MEZCLA de los 3: fase 1
   disparos, fase 2 sismo, fase 3 clones/TP, fase 4 todo intercalado + 4
   orbes de emoción en órbita.

#### 9. Tren, guía y mundo

- **Tren independiente**: 3 vagones de 108×38 px cruzando el nivel a
  velocidad CONSTANTE (2.8 px/f, loop infinito) por rieles bajo el suelo
  principal, dibujado DETRÁS de los tiles. NUNCA retrocede ni depende del
  jugador; humo en la chimenea.
- **Faroles-guía T**: al acercarse muestran un PANEL GRANDE con el título
  de la mecánica y 2-3 líneas (fragmentos, resortes, compuertas, válvulas).
  Es la guía principal: nada de cajas pequeñas fáciles de perder.
- Props por emoción (decoración no colisionable): barriles/señales/engranajes
  (Ira), bancos/plantas (Calma), máquinas expendedoras, carteles.

#### 10. Historia, intro y finales

La escena narrativa de cierre asociada a un nivel se reproduce siempre al
completarlo y vuelve a mostrarse al repetirlo, aunque ya se hubiera registrado
el recuerdo. Mantener el requisito de fragmentos que abre la salida; registrar
el recuerdo es un estado separado de la escena. Se puede saltar con
Espacio/Enter/Esc. Las cinemáticas de jefe usan sus sprites correspondientes,
no placeholders circulares.

La trama trata una separación familiar reconocible: cuidados de una madre
enferma, dinero, turnos largos, cansancio, partidos perdidos, mensajes de voz y
llamadas aplazadas. Ambos hermanos hacen suposiciones, ocultan cuánto les cuesta
la situación y tienen responsabilidad en la ruptura y posibilidad de reparar.
Mantener el tono empático, sin simplificar el conflicto en una sola causa.

**Restricción de arte:** conservar exactamente el modelo, sprite, animaciones,
ropa base y comportamiento de Nara. Las mejoras visuales se aplican a fondos,
criaturas, jefes, props y cinemáticas.

- **Intro (13 beats)** con viñetas animadas: Nara idle (años de silencio) →
  interact con la cinta → lookup (aparece el Andén Cero) → run (viaje) →
  victory ("Estoy lista"). Avanza con Espacio/Enter; botón SALTAR.
- **Diálogos por nivel** con retratos (Nara con su sprite real; ??? como
  silueta; el HERMANO como Nara en azul con aura fría; los jefes con su
  silueta) y tips de mecánica al empezar.
- **3 finales** tras L12: A "Reencuentro" (ruta principal), B "El Andén
  Olvidado" (≥1 ruta o secreto), C "Resonancia Perfecta" (2 rutas + S1).
  Ver los 3 = logro "Finales".

#### 11. Audio

9 pistas MP3 (incluidas en el proyecto, 44.1 kHz, loop): menu (tema de
menú), ira/calma/miedo/alegria (un tema por emoción para niveles),
secreto, boss (jefes 1-3), finalboss, ending. AudioMixer con buses
Música/Efectos y crossfade de 0.8 s (dos AudioSources alternos). Los SFX
(salto, dash, moneda, herida, jefe, puerta, vapor, resonancia, logro) se
sintetizan o se toman de un pack libre. La música empieza tras el primer
input (política de autoplay/asset). Mapeo: nivel secreto>secreto, jefe>
boss/finalboss, resto>emoción del nivel, menú>menu.

#### 12. UI, metajuego y guardado

- Pantallas: Menú principal (logo de color sólido, 4 tarjetas de emoción, 8
  botones), Historia, Dificultad (FÁCIL 5 HP / NORMAL 3 / DIFÍCIL 2 con
  velocidad de enemigos ×0.7/×1.0/×1.3), **Selección de niveles agrupada
  por mundos** con badges (jefe rojo, secreto dorado, chip RUTA), Pausa,
  Game Over, Resumen de nivel (fragmentos/muertes/tiempo), Personalización
  con vista previa animada 3D→2D del look, Logros (27), Mejoras (6:
  alcance de dash, doble salto extra, caída lenta, radio de reveal, +HP,
  cooldown), Controles reasignables, Opciones, Co-op local (P2: flechas +
  Enter + Ctrl, look alternativo), Créditos.
- HUD: 4 slots de emoción con cooldown de dash, vida en pips, contador de
  fragmentos 0/total, nombre del nivel, pista de controles, toasts y
  subtítulos.
- **27 logros** incluyendo: primer fragmento/nivel/jefe, sin morir, 30 bajas
  con dash, 10 resortes, 5 botones, 15 cristales, 100 fragmentos, todas las
  rutas, los 6 secretos, los 4 jefes, jefe sin daño, speedrun (<90 s),
  los 3 finales, perfeccionista (mejoras al máximo).
- Guardado: JSON en persistentDataPath (nivel actual, desbloqueados,
  completados, puntos, mejoras, logros, look, opciones, finales vistos,
  estadísticas). Migración de guardados antiguos si cambia el formato.
- Economía: fragmento = 5 ◆, nivel = 30 ◆; prendas 30-400 ◆; mejoras 40-150 ◆.

#### 13. Arquitectura C# recomendada

```
Assets/
├── Scenes/  (Boot, MainMenu, Game, [1 escena por nivel o 1 escena + datos])
├── Scripts/
│   ├── Core/      GameManager (máquina de estados: Menu/Story/Cinematic/
│   │              Playing/Paused/Exit/GameOver/Victory), SaveSystem, EventBus
│   ├── Player/    PlayerController (Rigidbody2D cinemático o custom),
│   │              EmotionState, PlayerAnimator, CustomizationApplier
│   ├── World/     TileRules (B/H/Y/G/J/O/Z/W/^/V/X), LevelLoader (parse ASCII),
│   │              TrainConductor, GuideLamp, ExitDoor (corutina animada)
│   ├── Enemies/   CreatureBase + 7 subclases (patrulla/vuelo)
│   ├── Bosses/    BossBase + Menor/Guardian/Espejo/Voz (State machine)
│   ├── Audio/     MusicCrossfade, SfxSynth
│   └── UI/        ScreenRouter, LevelSelectGrid, WardrobeUI, Toasts
├── Art/     (sprites de Nara por carpeta de animación, tiles, criaturas, jefes)
├── Audio/   (9 MP3 + SFX)
└── Data/    (ScriptableObjects: EmotionDef, LevelDef, OutfitDef, BossDef)
```

Principios: física en FixedUpdate; recoloreo por MaterialPropertyBlock; el
nivel se carga desde el mismo formato ASCII de la versión HTML (120×18);
CADA módulo/clase comentado en español explicando qué hace y cómo ajustarlo.

#### 14. Plan de hitos

1. **Movimiento + 1 nivel** (física exacta de §3, tilemap, cámara, muerte).
2. **Emociones** (4 estados + dash + agua + viento + válvula + resorte noCut).
3. **Nara completa** (11 animaciones, guardarropa y recoloreo de pelo por emoción; mantener su modelo, hitbox, controles y animaciones; sin sombra de contacto bajo el personaje).
4. **Niveles 1-16 + rutas** con solver de validación automática.
5. **Jefes 1-4** con sus mecánicas exclusivas.
6. **Secretos + finales + logros + mejoras + guardarropa**.
7. **Audio + menús + paleta azul tinta y cobre apagado + pulido** (squash&stretch,
   partículas, screenshake configurable, toasts).
8. **QA**: 0 errores, 60 FPS, 27/27 niveles accesibles y completables, resorte/puerta/
   música verificados.

#### 15. Criterios de aceptación

- [ ] Los 27 mapas están accesibles por las condiciones correctas; el orden del menú no cambia el grafo.
- [ ] Cada nivel muestra su cierre narrativo al completarlo, incluso en repeticiones.
- [ ] Nara conserva sin cambios su modelo, sprites y animaciones.
- [ ] El resorte lanza ~6 tiles aunque no se mantenga el salto.
- [ ] La puerta anima walk→victory→apertura→absorción sin congelarse.
- [ ] Los 4 jefes tienen mecánicas distintas y el final mezcla las 3.
- [ ] La ropa reacciona a la emoción y la personalización recolorea la ropa
      actual (sin bordados) + gorros discretos.
- [ ] Suena el tema correcto por contexto con crossfade.
- [ ] El menú combina azul tinta, cobre apagado, lavanda ceniza, jade gris y marfil; la selección de niveles
      está agrupada por mundos.
- [ ] La intro muestra las animaciones de historia de Nara.

#### Nota de actualización · v12.9

Este bloque documenta la versión 12.9. Para el estado actual, consultar `docs/ACTUALIZACION_v13.0.md`, el [guion completo](GUION_HISTORIA_COMPLETA.md) y [referencias de arte](REFERENCIAS_Y_ARTE.md). Integra los PNG de jefes por estado; no reproduzcas los GIF fuente. Los colores son sólidos, sin neón ni degradados. L2/L15 usan carteles interactivos. L19 conduce al epílogo L20–L21 y luego al cierre. El vapor de caldera tiene un límite de seis tiles. Espejo Roto solo recibe daño durante recuperaciones visibles. El lobby online usa relay WebSocket; sincroniza avatares, no el estado de combate. El diálogo sensible se escribe con escucha y apoyo práctico, sin diagnosticar personajes ni presentar el juego como tratamiento. Mantén el guion narrativo separado de especificaciones mecánicas.


#### Nota de actualización · v13.0

Usa las secuencias terrestres de `assets/enemies/ground_v13/` para Brasita, Gotita, Ferrus, Ratico y Farolín. Mantén intactos los PNG y el comportamiento de Voltio, Pétalo y Hueso. Las cinemáticas usan planos anchos animados con objetos que explican la historia y poses ligadas al diálogo. Conserva controles, hitboxes, IA, físicas y modelo del personaje principal; sigue usando colores planos mate sin neón ni degradados.

---

## Fuente: `README.md`

### EMO-SHIFT TRAVEL — v13.1 (documentación unificada)

> Juego vigente: **v13.0 «La estación en movimiento»**. Esta carpeta v13.1 incorpora una actualización documental; no cambia el ejecutable ni las mecánicas del juego.

**Grillo Studio × Clarity Studio's** · Creador: Jhon Didier Urbano Hernandez  
Equipo: Camila Castro (Diseño) · Natalia Caicedo (Arte) · Kevin Montoya (Programación)

#### Manual completo

Consulta [MANUAL_COMPLETO_DEL_JUEGO.md](MANUAL_COMPLETO_DEL_JUEGO.md) para la documentación consolidada del juego. Reúne el estado vigente, la historia íntegra, controles y sistemas, progresión, niveles, enemigos, jefes, arte, audio, arquitectura, instalación y las 27 fuentes Markdown del proyecto.

La documentación v13.0 describe el juego vigente. Las notas anteriores se conservan dentro del manual como historial; si difieren, prevalece la ficha «Estado vigente» al inicio del manual y el código de esta carpeta.

#### Inicio rápido

1. Abre `index.html` en Chrome, Edge o Firefox.
2. Haz clic o pulsa una tecla para habilitar el audio.
3. Selecciona **Nueva partida**, dificultad y nivel.

| Tecla predeterminada | Acción |
|---|---|
| `A` / `D` | Moverse |
| `ESPACIO` | Saltar |
| `SHIFT` | Dash (Ira) |
| `1` / `2` / `3` / `4` | Ira / Calma / Miedo / Alegría |
| `S` / `W` | Agacharse / mirar arriba |
| `E` | Interactuar |
| `ESC` | Pausar |
| `R` | Reaparecer en checkpoint |

Los controles se pueden reasignar desde **CONTROLES**.

#### Versión del juego y documentación

- Build del juego: **v13.0 «La estación en movimiento»**.
- Revisión de carpeta/documentación: **v13.1**.
- Juego base: HTML5 + Canvas 2D, se ejecuta localmente sin instalar dependencias.
- Relay remoto experimental: Node.js + `ws`; necesita hospedaje público y `wss://` para redes distintas.

Para el alcance y las limitaciones de la sincronización, consulta el manual completo.

© 2026 Grillo Studio. Todos los recuerdos reservados.

---

## Fuente: `REFERENCIAS_Y_ARTE.md`

### EMO-SHIFT TRAVEL v13.0 — Referencias y dirección de arte

**Grillo Studio** · Documento de apoyo · 2026

#### Estado de arte v13.0

La atmósfera de la estación usa carbón, tierra, musgo, pizarra, terracota,
jade y cobre. Los tonos del suelo y la interfaz subieron de luminosidad y
conservan separación para leerse en pantallas oscuras. No se usan colores neón
ni degradados; cada material utiliza colores sólidos y textura pixelada. Los
recuerdos se distinguen por siluetas y objetos además del color. El pelo se tiñe por emoción desde el sprite
original y la sombra de contacto de Nara desaparece.

Para narrar, se toma de **GRIS** la idea de comunicar cambios emocionales por
entorno y color ([Nomada Studio](https://nomada.studio/gris-game/)); de
**Celeste**, la legibilidad de una aventura hecha a mano
([sitio oficial](https://www.celestegame.com/)); y de **Spiritfarer**, la
atención a gestos de cuidado y despedidas ([Thunder Lotus](https://thunderlotusgames.com/games/spiritfarer/)).
La implementación del relay remoto usa el transporte bidireccional descrito
por [MDN WebSocket](https://developer.mozilla.org/en-US/docs/Web/API/WebSockets_API).
Las referencias guían principios; no se reutilizan sus activos ni sus textos.

---

#### 1. Paleta de interfaz y entorno: Atlas de madrugada

La paleta vigente v12.9 combina terracota, jade, lavanda mineral, musgo, pizarra y cobre cálido. Los acentos son colores sólidos, más claros que la guía v12.6 y no neón.

| Papel | Tono representativo |
|---|---|
| Acento principal | Cobre apagado `#bd8067` |
| Acento secundario | Lavanda ceniza `#85889c` |
| Ambiente | Azul tinta y pizarra `#171e29` |
| Texto | Marfil cálido `#e5e0d4` |
| Detalles | Jade gris `#63877f`, piedra fría y cobre |

Las emociones mantienen su identidad cromática dentro del juego; esta guía describe la interfaz y sus acentos. Las sombras y halos se reservan para separar planos y no para simular luz intensa.

#### 2. Personaje: Nara (sprite real del autor)

- Origen: GIFs del autor (idle-respiración, corrida 8 frames, salto) en
  vistas este/oeste + hoja de rotaciones de la plantilla.
- Estilo: pixel art 16-bit con contorno oscuro, ojos grandes con brillo.
- Look canónico: pelo castaño ondulado largo, chaqueta azul marino con
  cuello blanco, bufanda roja con franjas amarillas, falda esmeralda,
  leggings azul oscuro, botas marrones.
- En el juego: frames de 40×36 px (baseline 34) renderizados a 1.35×
  (~41 px) sobre un hitbox de 18×26. La ropa se recolorea por ZONAS
  (chaqueta/falda/leggings/bufanda/botas/pelo) — nunca se añaden bordados
  ni capas ajenas; la personalización es recoloreo de la ropa actual +
  gorros discretos (gorra, gorro de lana, flor, corona, aureola).
- Animaciones: idle, run, jump, fall, dash, hurt, crouch, wall, lookup,
  interact (escucha la cinta) y victory (celebración) — las de historia
  se usan en la intro (viñetas) y en la puerta (victory).

##### Tinte de pelo por emoción (v12.8)

El sprite y sus proporciones se conservan. El motor PNG busca tonos rojizos
dentro de la región de la cabeza y los reemplaza con los tonos `hair` y
`hairSh` de la emoción activa. IRA conserva el tono cálido original; CALMA usa
azul pizarra, MIEDO lavanda apagada y ALEGRÍA verde musgo. La máscara evita
recolorear la bufanda y el abrigo. No se emplean halos ni colores neón. La
sombra elíptica bajo el jugador se retiró para mejorar su anclaje visual.

#### 3. Mundo: estación imposible

- Tiles de 28 px dibujados por código con la emoción del nivel
  (cielo, niebla, tierra y bordes cambian con IRA/CALMA/MIEDO/ALEGRÍA).
- Objetos de estación (sprites RLE): farol de andén (checkpoint), puerta
  corredera de 2 tiles (4 frames de apertura), compuerta metálica, resorte,
  botón de presión, palanca interruptora, cristal frágil (3 etapas de
  grieta), máquina expendedora, bancos, barriles, cajas, carteles,
  engranajes animados y plantas por emoción.
- Tren de fondo: 3 vagones de 108×38 px a velocidad constante por rieles
  bajo el suelo, con ventanas encendidas y humo.
- Fragmentos de memoria: estrella pixel dorada (escala 3) con halo pulsante.
- Eco fantasma (secretos): espectro lila con faldón ondulante y ojos que
  siguen al jugador.

#### 4. Criaturas (8 especies, estilo chibi coherente)

Mismo lenguaje visual que Nara: contorno oscuro, 2 tonos, ojos con brillo.
Dibujadas por código con pixel-art y variantes laterales. Brasita (fuego
terrestre), Ratico (rata), Gotita (agua), Ferrus (metal), Voltio (chispa
voladora), Pétalo (naturaleza voladora), Hueso (cráneo volador) y Farolín
(criatura baja de musgo con luz cálida; Voltio es ahora una polilla de bobinas y Hueso una polilla espectral con máscara). Farolín reemplaza la antigua silueta
humanoide del Vigía. La v12.2 corrigió claves de paleta en Voltio y Pétalo; la
v12.3 evitó recortes y la v12.4 alinea los PNG terrestres por los pies.

#### 5. Jefes

Eco Menor, Guardián del Silencio y La Voz Original tienen rotaciones de ocho
direcciones exportadas desde las hojas fuente del usuario y clips separados
por estado. Los GIF se decodificaron a PNG transparentes para evitar el ciclo
continuo y problemas de composición/disposición. Aviso, ataque, daño y
disolución se disparan al entrar en el estado correspondiente. El juego los
escala para el combate y conserva el dibujo procedural como respaldo. Espejo
Roto mantiene su relicario facetado: no había secuencia nueva de ese jefe.

#### 5.1 Criaturas terrestres y secuencias v13.0

Brasita, Gotita, Ferrus, Ratico y Farolín ahora usan cuadros PNG completos recuperados de `assets/enemies/full/`. Las paletas adaptadas conservan contornos nítidos y colores planos. El código usa escalado nearest-neighbor y el mismo anclaje/hitbox. Las tres especies voladoras (Voltio, Pétalo y Hueso) se dejaron intactas.

#### 5.2 Carteles de aprendizaje

L2 tiene un cartel junto al resorte y L15 junto a la válvula. E revela una
instrucción breve cuando Nara está cerca. El primero explica la recarga del
doble salto; el segundo explica el orden de válvula, emoción Calma y ascenso
limitado. Ambos postes calculan su apoyo con la superficie sólida del mapa.

#### 6. Música (assets/musica/)

Temas originales del autor. Mapa: `menu` Maelstrom Pursuit (Menu Theme) ·
`ira` Maelstrom Pursuit · `calma` farming clavel · `miedo` Maelstrom
Pursuit 2 · `alegria` The Challenge · `secreto` farming clavel (1) ·
`boss` Crusider Fight (Heavier Rhythm) · `finalboss` Belzebu Get DOWN!! ·
`ending` Revenge Song. En v12.9 se añadieron cuatro motivos originales
sintetizados con Web Audio y sin muestras musicales: «Puerta de andén» (jefe),
«Hilo de cinta» (recuerdo), «Vapor ascendente» (caldera) y «Lectura de cartel».

#### 7. Inspiraciones

Celeste (plataformas precisas y relato de autoconocimiento), GRIS (emoción
unida a color y habilidades), COCOON (reglas propias por mundo), Animal Well
(secretos), SANABI (narrativa), Neva (vínculo) y Spiritfarer (despedidas y
gestos cotidianos). El HUD y los paneles usan tipografía monoespaciada estilo
terminal de estación. Nara permanece sin cambios.

#### 8. Referencias consultadas para v12.2

- [Nomada Studio — GRIS](https://nomada.studio/gris-game/): evolución emocional,
  habilidades y mundo visual.
- [Sitio oficial de Celeste](https://www.celestegame.com/): reto de plataformas
  hecho a mano y viaje personal.
- [Annapurna Interactive — COCOON](https://annapurnainteractive.com/es-419/games/cocoon):
  identidad de mundos y mecánicas que se combinan.
- [Thunder Lotus — Spiritfarer](https://store.steampowered.com/app/972660/Spiritfarer/):
  historias de vínculos, cuidado y despedida.

Se toman como referencias de diseño; no se reutilizan activos ni texto de estos
juegos. Para los diálogos sensibles también se consultaron [CDC: escuchar y
apoyar](https://www.cdc.gov/emotional-well-being/conversations-matter/index.html),
[APA: cuidadores](https://www.apa.org/pi/about/publications/caregivers/practice-settings/intervention/principles.aspx)
y [OMS: primeros auxilios psicológicos](https://www.who.int/publications/i/item/9789241548205).
La escritura se inspira en escucha respetuosa, validación y ayuda práctica; no
diagnostica a los personajes ni presenta el juego como tratamiento.

#### 9. Consulta de diseño para v12.3

- [Celeste — sitio oficial](https://www.celestegame.com/): el reto preciso y
  hecho a mano da una referencia para que cada obstáculo enseñe una acción y
  permita intentarlo de nuevo; L19 aplica esa idea con repisas y checkpoints.
- [GRIS — PlayStation](https://www.playstation.com/en-us/games/gris/): describe
  cómo el viaje emocional y las habilidades abren nuevas rutas; inspira el uso
  de color, entorno y mecánicas para expresar la recuperación sin explicarlo
  todo en diálogo.
- [Spiritfarer — Thunder Lotus](https://thunderlotusgames.com/games/spiritfarer/):
  su énfasis en cuidar y acompañar informa los pequeños gestos cotidianos entre
  Nara y su hermano, junto con el tono de despedida y reencuentro.

Estas referencias orientan principios de diseño y empatía; no se reutilizan
activos, personajes ni texto. Ver [ACTUALIZACION_v13.0.md](ACTUALIZACION_v13.0.md)
para cambios actuales de personaje, escenas, boss, niveles y co-op remoto, además de
[ACTUALIZACION_v12.3.md](ACTUALIZACION_v12.3.md) para combate y presentación, y
[ACTUALIZACION_v12.2.md](ACTUALIZACION_v12.2.md) para la evolución narrativa.

##### Referencias de puesta en escena v13.0

- [GRIS / entrevista a Nomada Studio](https://www.vice.com/en/article/nomada-studio-lets-me-in-to-learn-how-gris-and-neva-deliver-a-beautiful-and-touching-message-interview/): narración visual y elipsis para que los gestos, el entorno y el color lleven parte de la historia.
- [Oxenfree: conversación en movimiento](https://www.gamesradar.com/interrupt-dialogue-in-oxenfree-makes-conversations-feel-natural/): conversaciones que continúan mientras los personajes se desplazan y atienden el entorno.

Se toman como referencias de ritmo y legibilidad para las nuevas viñetas; no se copian recursos, personajes, diálogos ni música.

---


