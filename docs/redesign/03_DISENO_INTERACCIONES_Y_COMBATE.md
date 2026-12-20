# 03 — Diseño de Interacciones del Escenario, Enemigos y Jefes

**Fecha:** 2026-12-19  
**Base auditada:** `js/05_levels.js`, `js/05c_asset_sprites.js`, `js/07_player.js`, `js/08_tiles.js`, `js/10_boss.js`, `js/36_enemy_sprites.js`, `js/37_bestiary.js`.

---

## 1. Taxonomía clara de elementos del escenario

Ningún elemento decorativo puede compartir silueta ni contraste con un objeto interactivo o un peligro. Los 16 elementos actuales del mundo se organizan en **seis familias inconfundibles**:

### 1.1 Elementos de navegación
| Tile | Nombre | Regla funcional | Señal visual diferenciadora |
|---|---|---|---|
| `#` | Terreno sólido | Soporte permanente y paredes para wall-slide/wall-jump. | Bloque 3-tono con borde superior de luz `1 px` y césped/material de región. |
| `J` | Resorte | Impulso automático `SPRING_VY (-13.5)` con `noCut = 34`, recarga doble salto y dash aéreo; enfriamiento de re-disparo `6 ticks`. | Espiral/almohadilla cobriza comprimible con contraste vertical claro; se comprime y rebota al pisarlo. |
| `W` | Agua | Sólida bajo **Calma** (con ondas y hit-stop 50 ms); en otras emociones frena/hunde ligeramente. Con **Ira + Dash** dispara la **Ola Mineral**. | Superficie azul petróleo/jade con líneas de ola animadas y reflejo horizontal. |
| `^` | Corriente de viento | Asciende a Nara suavemente bajo **Alegría** hasta `WIND_BOOST (-6.8)`. | Columna vertical de trazos finos y hojas/motas subiendo a ritmo constante. |

### 1.2 Elementos de puzle
| Tile | Nombre | Regla funcional | Señal visual diferenciadora |
|---|---|---|---|
| `B` | Barrera rompible | Sólida hasta que un **dash de Ira** la destruye (horizontal o vertical ascendente); hit-stop `50 ms` + partículas. | Pilar/bloque terracota agrietado con marcas cálidas que pulsan levemente cuando Ira está activa. |
| `H` | Plataforma oculta | Sólida y visible con **Miedo**; conserva solidez y se desvanece durante `24 ticks` (`400 ms`) al soltar Miedo. | Invisible salvo 3–4 motas de polvo cayendo de su borde inferior cuando Miedo está inactivo; contorno lavanda punteado/mineral al revelarse. |
| `Y` | Cristal frágil | Sólido durante `45 ticks` (`0.75 s`) al pisarlo (`+15 ticks` con Miedo activo); luego se quiebra. *(Propuesta Prompt 04: regeneración tras `4 s` para no bloquear puzles si el jugador falla un salto.)* | Bloque vidrioso pálido con 3 fases progresivas de grieta y crujido sonoro en ticks 1, 16 y 32. |
| `V` | Válvula de caldera | Se calienta con **dash de Ira** (`300 ticks = 5 s`); bajo **Calma** levanta columna de vapor (hasta 6 tiles). | Tubería con volante cobrizo; brilla brasa cálida al calentarse y silba al liberar vapor blanco-azulado. |
| `O` / `G` | Botón y Compuerta | Pisar `O` abre permanentemente las compuertas `G` del nivel. | `O` placa cobriza elevada que se hunde al pisarse; `G` reja metálica vertical con línea de enlace visual/sonido claro al abrirse. |
| `Z` | Interruptor de emoción | *(Hoy con 0 apariciones en los 30 mapas.)* Conservar soporte en motor solo como herramienta opcional de nivel/secreto con icono explícito de la emoción destino; **no** rotar al azar sin avisar. | Pedestal con emblema de emoción reconocible. |

### 1.3 Elementos de riesgo
| Tile | Nombre | Regla funcional | Señal visual diferenciadora |
|---|---|---|---|
| `X` | Pinchos | **Nuevo estándar:** infligen **1 HP de daño** + invulnerabilidad `45 f` + reubicación rápida (`250 ms`) al último suelo seguro (solo matan si `hp <= 0`). Nunca deben confundirse con césped o decoración. | Puntas metálicas/minerales afiladas de alto contraste con base oscura fija sobre el suelo. |
| `E` | Criaturas (Ecos) | Daño `1 HP` al contacto si Nara no está ejecutando dash ofensivo de Ira (ver sección 2). | Silueta chibi direccional animada, ojos brillantes y aura/estado emocional cuando aplica reactividad. |

### 1.4 Elementos de recompensa
| Tile | Nombre | Regla funcional | Señal visual diferenciadora |
|---|---|---|---|
| `F` | Fragmento de memoria | Otorga `+5 ★`, desbloquea recuerdo completo del nivel y abre la puerta `D` al reunirse los requeridos. *(Nota: confirmar en `GP-05` si todos los `F` siguen siendo obligatorios para `D` o opcionales como indica `CORE_LOOP_REUNION.md`.)* | Minicasete flotante sobre superficie firme con destello suave. |
| `R` | Reliquia opcional | Coleccionable narrativo persistente en desvíos (`L22–L24`); otorga `+12 ★` y habilita el Final C. Nunca bloquea la salida. | Objeto dorado/marfil diferenciado sobre repisa lateral. |
| `M` | Tienda (puesto) | Al pulsar `Interact` (`E`) dentro de `60 px`, abre el puesto de recuerdos (pausa el mundo). | Kiosco/máquina pixel-art con toldo e indicador `[E]` al acercarse. |

### 1.5 Elementos narrativos
| Elemento | Regla funcional | Señal visual diferenciadora |
|---|---|---|
| `Q` (Recuerdo de Tomás) | NPC aliado sin colisión dañina; charla ambiental al pasar cerca y diálogo interactivo con `[E]`. | Sprite propio de Tomás (sin placa ni halo circular), indicador discreto `[E]`. |
| Carteles de aprendizaje / Lore ambiental | Carteles sobre soporte firme (`L2`, `L15`) y fragmentos de lore (`38_lore_fragments.js`) recolocados sobre suelo seguro. | Poste de estación o nota luminosa discreta; nunca flotan ni se entierran en `#`. |

### 1.6 Elementos de checkpoint y progreso
| Tile | Nombre | Regla funcional | Señal visual diferenciadora |
|---|---|---|---|
| `C` | Farol checkpoint | Guarda punto de reaparición compartido (P1 y P2 en co-op) al pasar cerca. | Farol apagado → se enciende con luz cálida y sonido suave al activarse. |
| `D` | Puerta de salida | De 2 tiles de alto sobre suelo firme; inicia secuencia animada de salida al cumplirse condición del nivel. | Puerta corredera de andén: cerrada/tenue cuando faltan requisitos, luz cálida abierta cuando está lista. |
| `T` | Farol decorativo | Puramente ambiental, **sin colisión ni luz interactiva idéntica a `C`** (debe ser más bajo/discreto que los checkpoints `C` para no confundir al jugador). | Farol de fondo desaturado en capa posterior. |

---

## 2. Enemigos, daño y combate justo

### 2.1 Diagnóstico actual
Hoy los enemigos (`07_player.js:697-743`) son patrullas senoidales puras sin aviso previo, con `1 HP`, sin daño por pisotón y con actualización duplicada (`2× velocidad`) en cooperativo local (`[OBS-09]`).

### 2.2 Reglas de combate y comportamiento
1. **Separación arquitectónica:** sacar `updateEnemies()` de `updatePlayer()` a `fixedUpdate()` para que corra exactamente 1 vez por tick tanto en 1P como en co-op local.
2. **No obligar a combatir en cada tramo:** al menos el **70% de los encuentros en campaña** deben poder resolverse por tres vías válidas:
   - **Evitar** mediante salto, doble salto (Alegría) o planeo (Calma).
   - **Neutralizar/calmar** aprovechando su **emoción contraria** del Bestiario (ralentizar *Brasita*/*Ferrus* con Calma, evaporar *Gotita* con Alegría, aterrizar *Voltio* con Miedo).
   - **Derrotar** con **dash de Ira** (recompensado con `+4 ★` y progreso de Bestiario).
3. **Ciclo legible para enemigos terrestres** (*Brasita, Ratico, Gotita, Ferrus, Farolín*):
   - **Patrulla** sobre su plataforma comprobando bordes reales (no cruzar aire ni quedarse vibrando en muros).
   - **Aviso breve (*telegraph*, `18–24 ticks` = `300–400 ms`):** cuando Nara entra en rango de detección (`~110 px`) en la misma cota y la especie es agresiva (*Brasita* en resonancia de Ira, *Ferrus*), el enemigo se detiene, parpadea/tensa postura y emite sonido breve antes de acelerar.
   - **Recuperación (`20–30 ticks`):** pausa breve tras embestir antes de volver a patrullar.
4. **Ciclo legible para enemigos voladores** (*Voltio, Pétalo, Hueso, Eco fantasma*):
   - Trayectorias suaves y predecibles (onda o figura en 8) a alturas alcanzables por salto + dash de Ira o Alegría → Ira.
   - Si ejecutan caída/descenso hacia Nara (en niveles avanzados), siempre muestran un brillo/frenado previo de `24 ticks` (`400 ms`) fijando el punto objetivo antes de moverse (no persiguen con giro instantáneo).
5. **Reglas de Ira/Dash en combate (evitar spam sin pensar):**
   - El dash de Ira tiene `CD = 26 ticks` y límite de **1 dash en aire**.
   - Al derrotar un enemigo con dash de Ira, Nara obtiene `4 ticks` de gracia contra daño de contacto y `2 ticks` de hit-stop (`33 ms`), pero **no** recarga gratis el cooldown completo ni atraviesa proyectiles enemigos.
   - Enemigos blindados o resonantes (*Ferrus* con Ira) pueden requerir **calmarlos primero con Calma** o golpear por la espalda/tras aviso, evitando que pulsar `1 + Shift` ciegamente resuelva todo el juego.
6. **Presión gradual según capítulo:**
   - **W1 (`L1–L3`):** patrullas simples, lentas y espaciadas; ningún enemigo bloquea un aterrizaje ciego.
   - **W2 (`L4–L6`, `L15`):** introducción de enemigos en plataformas sobre agua y primera reactividad Calma/Ira.
   - **W3 (`L7–L9`, `L13`, `L17–L18`):** voladores combinados con plataformas `H` y espacios más estrechos.
   - **W4–W5 y Secretos:** combinaciones de especies terrestres + voladoras con sinergias emocionales claras.
7. **Daño, invulnerabilidad y retroceso:**
   - Contacto enemigo = `1 HP`, `invuln = 60 ticks` (`1.0 s`), hit-stop `4 ticks` (`67 ms`), retroceso real alejándose de `fromX = e.x` (`vx = ±3.4, vy = -2.6`).
   - El Escudo (`Game.inventory.shield`) absorbe el golpe y da `35 ticks` de invulnerabilidad.

---

## 3. Estándar común y diseño jugable de los cuatro jefes

### 3.1 Estándar común para todo encuentro de jefe
Todos los jefes del juego deben cumplir 9 reglas estructurales:
1. **Silueta y presencia en arena:** tamaño claramente superior a enemigos comunes (`74–104 px`), arena despejada sin obstáculos basura y entrada con intro saltable (`34_boss_intro_cinematics.js`).
2. **Lectura del encuentro:** barra de vida **continua y única** (con marcas visuales de fase en `66%` y `33%`, o `75/50/25%` en el jefe final) —**eliminando el reinicio completo de HP por fase (`[OBS-10]`)**.
3. **Ciclo de fases:** al cruzar un umbral de vida, el jefe limpia proyectiles en curso, ejecuta un pulso no dañino de transición, cambia su acento emocional y añade o varía 1 patrón.
4. **Señal previa (*telegraph*) obligatoria:** todo ataque avisa durante **`24–40 ticks` (`400–667 ms`)** con cambio de postura, indicador visual en el punto de impacto (suelo/columna) y audio distinto.
5. **Ventana de respuesta:** el jugador siempre dispone de al menos **dos formas de esquivar** (movimiento base + emoción defensiva/aérea).
6. **Contrajuego con las emociones:** aunque el **dash de Ira** sigue siendo la herramienta universal de daño, usar la emoción adecuada al patrón otorga una ventaja táctica clara (abrir ventana más larga, bloquear/anular amenaza o ganar posición).
7. **Recuperación y punto de daño:** tras cada ataque existe una fase `recover` explícita (`48–72 ticks`) donde el jefe baja la guardia visualmente y recibe daño limpio; durante estados de teletransporte (`tp`) o embestida activa (`charge`) no permite intercambios injustos.
8. **Variación de patrón:** el jefe nunca repite el mismo ataque más de 2 veces seguidas (selección ponderada sin racha repetitiva).
9. **Cierre y recompensa:** disolución animada visible (`100–150 ticks`), sin bugs (`eliminar Game.score`), apertura automática de la salida, logro correspondiente y recuerdo narrativo coherente.

### 3.2 Identidad jugable diferenciada de los 4 jefes

| Jefe (Nivel) | HP total propuesto (vs actual) | Fases | Identidad y patrones propios | Contrajuego emocional propuesto |
|---|---|---|---|---|
| **Eco Menor** (`L3`) | **12 HP** *(antes 24 = 8×3)* | 3 (`8`, `4`) | **Proyectiles y espacio aéreo.** F1: abanico triple parabólico; F2: anillo radial de 8 lento; F3: lluvia celeste (**con haz vertical de aviso de `30 ticks` antes de caer el rayo**). | **Ira:** dash aéreo en `recover` (daño base). **Calma:** caída lenta para pasar entre huecos del anillo radial. *(Si Alegría está disponible: doble salto para interceptarlo alto.)* |
| **Guardián del Silencio** (`L6`) | **16 HP** *(antes 42 = 14×3)* | 3 (`11`, `5`) | **Peso físico y control de suelo (sin disparos).** F1: martillazo vertical con marca en suelo + ondas saltables; F2: embestida rasante anunciada; F3: invoca hasta 2 **Pilares de Silencio** con anillos pulsantes. | **Ira:** rompe los Pilares de Silencio (al destruir un pilar el Guardián entra en `recover` extendido) y castiga tras el martillazo/embestida. **Calma:** planeo para cruzar cómodamente las ondas terrestres dobles. |
| **Espejo Roto** (`L9`) | **12 HP** *(antes 18 = 6×3)* | 3 (`8`, `4`) | **Reflejos, fintas y lectura de identidad.** Alterna clones espejo que imitan con retardo y se quiebran (`26 f` aviso) antes de embestir, con teletransporte pautado de flanco a flanco y `recover` amplio (`72 f`). | **Miedo:** al mantener Miedo durante el `tp`, revela el destello de dónde reaparecerá el Espejo real y distingue instantáneamente clones falsos. **Ira:** destruye clones y castiga al Espejo en `recover`. |
| **La Voz Original** (`L12`) | **24 HP** *(antes 80 = 20×4)* | 4 (`18`, `12`, `6`) | **Síntesis de las 4 emociones.** F1 (Ira): disparos con aviso; F2 (Calma): martillazo sísmico; F3 (Miedo): clones + flanqueo; F4 (Resonancia de las 4): secuencia combinada con huecos legibles y breve ventana de resonancia al entrar a F4. | **Las 4 emociones brillan:** **Alegría** cruza ondas y eleva a Nara para golpear alto; **Calma** controla la caída entre disparos; **Miedo** revela la trayectoria real en F3/F4; **Ira** rompe clones y cierra el daño en `recover`. |

*(Nota sobre el QTE de resonancia en la última fase de `10_boss.js`: se propone mantenerlo solo si funciona como **oportunidad opcional de bonificación** —nunca castigo mortal si se falla— o reservarlo exclusivamente para `L12 La Voz Original` para que se sienta especial; ver `GP-06` en decisiones pendientes.)*
