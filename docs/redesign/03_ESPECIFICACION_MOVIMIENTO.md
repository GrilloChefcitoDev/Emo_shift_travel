# 03 — Especificación de Movimiento y Control de Nara

**Fecha:** 2026-12-19  
**Base auditada:** `js/01_config.js` (`CFG`), `js/07_player.js`, `js/08_tiles.js`, `js/18_input.js`, `js/19_game_loop.js` (`FRAME_DT_MS = 1000/60`, 60 ticks/s).  
**Unidades:** distancias en píxeles (`1 tile = 28 px`), velocidades en `px/tick`, tiempos en `ticks` (`1 tick = 16.67 ms`).  
**Regla:** los valores propuestos son **valores iniciales justificados** sujetos a validación práctica en el Prompt 04; no se acelera el personaje de forma arbitraria para no romper las distancias de los 30 mapas existentes.

---

## 1. Aceleración y desaceleración horizontal

1. **Comportamiento actual encontrado:** en `07_player.js:251-258`, al pulsar dirección suma `MOVE_ACCEL = 0.7` cada tick hasta `MAX_RUN = 3.8` (`~5.4 ticks` = 90 ms para velocidad máxima). Al soltar, multiplica por `FRICTION_GROUND = 0.78` en suelo (`~14 ticks` hasta `< 0.1`) y `FRICTION_AIR = 0.94` en aire. Al cambiar de dirección en carrera, no hay aceleración adicional de giro (*turnaround*).
2. **Problema real observado / hipótesis:** `[HIP-01]` El arranque es ágil, pero el frenado multiplicativo deja una micro-deriva en bordes pequeños y el cambio de sentido en carrera se siente ligeramente gomoso respecto a *Celeste* u *Ori*.
3. **Cambio propuesto:** mantener `MAX_RUN = 3.8` (para no romper saltos actuales), pero usar aproximación lineal/amortiguada diferenciada: aceleración normal en suelo, desaceleración más limpia al soltar y un ligero extra de respuesta al invertir sentido (*turnaround boost*) en tierra.
4. **Sensación deseada:** pasos firmes, paradas nítidas sobre repisas de 1–2 tiles y cambios de dirección instantáneos sin teletransporte.
5. **Riesgos de interacción:** una fricción demasiado dura haría perder inercia al aterrizar de un dash o resorte; por ello el frenado fuerte solo aplica cuando `|vx| <= maxSpeed` (sobrevelocidad de dash/wall-jump decae suavemente).
6. **Parámetros ajustables:** `MOVE_ACCEL_GROUND` (`0.75`), `DECEL_GROUND` (`0.85` lineal o `FRICTION_GROUND = 0.74`), `TURN_ACCEL_GROUND` (`1.25`).
7. **Prueba de aceptación:** correr a velocidad máxima hacia un borde de 2 tiles y soltar la tecla al entrar al último tile: Nara debe detenerse sobre la plataforma en ≤ 8 ticks (`~133 ms`) sin resbalar al vacío.

---

## 2. Velocidad normal y velocidad emocional

1. **Comportamiento actual encontrado:** `MAX_RUN = 3.8 px/tick` (`228 px/s` ≈ `8.14 tiles/s`). En emoción `ira`, `maxS` se multiplica por `1.12` (`4.256 px/tick`). Las demás emociones usan `1.0×`.
2. **Problema real observado / hipótesis:** `[OBS]` La ventaja de velocidad pasiva de `ira` (`+12%`) incentiva a quedarse en Ira todo el tiempo al recorrer pasillos, restando peso a elegir Calma, Miedo o Alegría.
3. **Cambio propuesto:** mantener `MAX_RUN = 3.8` como velocidad base consistente para las 4 emociones; reducir el bono pasivo de Ira a un sutil **`1.06×`** (o eliminarlo si se aprueba `GP-03`, reservando la velocidad explosiva de Ira exclusivamente al dash) para evitar una "emoción por defecto" superior.
4. **Sensación deseada:** ritmo base cómodo y predecible al cambiar de emoción en mitad de un salto, sin tirones bruscos de velocidad horizontal al cambiar entre `1–4`.
5. **Riesgos de interacción:** comprobar que ningún salto largo de L1–L2 dependa del `+12%` de Ira (con salto base de `~5` tiles y `3.8 px/tick` el alcance se mantiene holgado).
6. **Parámetros ajustables:** `MAX_RUN` (`3.8`), `IRA_SPEED_MUL` (`1.06`, rango `1.00–1.08`).
7. **Prueba de aceptación:** cronometrar una carrera de 20 tiles (`560 px`) en cada emoción y comprobar que cambiar de Ira a Miedo/Alegría en pleno salto no causa pérdida ni salto abrupto de `vx`.

---

## 3. Salto variable

1. **Comportamiento actual encontrado:** `JUMP_VEL = -10.8`, `GRAVITY = 0.55` (altura máxima de salto completo `≈ 106 px ≈ 3.8 tiles`). Al soltar la tecla de salto con `vy < 0` y `noCut <= 0`, `07_player.js:319` ejecuta `p.vy *= 0.45` **en cada frame**. Además `07_player.js:279` suma `-(upgrades.doubleJump)*0.5` al salto normal.
2. **Problema real observado / hipótesis:** `[OBS-03]` La mejora de Alegría altera el salto normal. `[OBS-04]` Aplicar `*= 0.45` cada frame corta el salto como un muro invisible en 2 ticks en lugar de un arco suave.
3. **Cambio propuesto:**
   - Desacoplar `upgrades.doubleJump` del salto normal (solo afecta al doble salto de Alegría).
   - Aplicar el corte de salto **una sola vez** al detectar la liberación del botón (o aplicar `JUMP_RELEASE_GRAV_MUL = 2.0` mientras `vy < 0` y botón suelto), conservando `noCut > 0` para resortes y olas minerales.
   - Añadir ligera reducción de gravedad cerca del ápice (`|vy| < 1.5`: `g * 0.82`) para mayor control en el punto alto del salto (principio *Celeste*).
4. **Sensación deseada:** distinguir con naturalidad un salto corto de ~1.8 tiles (toque breve) de un salto completo de ~3.8 tiles (mantener), con un ápice expresivo y legible.
5. **Riesgos de interacción:** la gravedad reducida en ápice aumenta ligeramente el tiempo en aire (`~2–3 ticks`); verificar que los techos bajos de los 30 mapas siguen siendo cómodos.
6. **Parámetros ajustables:** `JUMP_VEL` (`-10.8`), `JUMP_CUT_ONCE` (`0.52`), `APEX_VY_THRESHOLD` (`1.5`), `APEX_GRAV_MUL` (`0.82`).
7. **Prueba de aceptación:** medir altura con toque de 3 ticks (~1.7–2.1 tiles) vs pulsación sostenida (~3.8–4.0 tiles), y comprobar que la curva de `vy` es monótona sin saltos bruscos ni influencia de `upgrades.doubleJump`.

---

## 4. Coyote time

1. **Comportamiento actual encontrado:** `COYOTE_FRAMES = 6` (`100 ms`), ampliable hasta `+5` frames (`11 f` = `183 ms`) con `assistJump = 100`. Se carga mientras `p.grounded === true` y decrementa al quedar en el aire (`07_player.js:265-267`).
2. **Problema real observado / hipótesis:** `[OBS-06]` Al salir de plataformas `H` durante `fearReleaseTimer`, el ground sensor desincronizado puede resetear mal `grounded`. Por lo demás, `6` frames es un valor excelente y validado (estándar *Celeste*).
3. **Cambio propuesto:** mantener `COYOTE_FRAMES = 6` (+ hasta 5 por `assistJump`), asegurar que el ground sensor pase `p.fearReleaseTimer`, y limpiar explícitamente `coyote = 0` al iniciar un salto, resorte o dash para evitar dobles disparos.
4. **Sensación deseada:** gracia justa al saltar justo al borde de una plataforma, sin sentirse flotante.
5. **Riesgos de interacción:** si `coyote` no se anula al salir de un resorte (`J`), permitiría un salto normal extra en el aire.
6. **Parámetros ajustables:** `COYOTE_FRAMES` (`6`, rango `5–7`), `ASSIST_COYOTE_MAX` (`5`).
7. **Prueba de aceptación:** caminar fuera de un borde, esperar 5 ticks en caída y pulsar Espacio → el salto ejecuta normalmente; esperar 7 ticks (con `assistJump = 0`) → no ejecuta salto normal.

---

## 5. Jump buffer

1. **Comportamiento actual encontrado:** `JUMP_BUFFER_FRAMES = 8` (`133 ms`), ampliable hasta `+4` frames con `assistJump = 100` (`07_player.js:261-264`).
2. **Problema real observado / hipótesis:** `8` frames está bien calibrado, pero en el orden actual (`07_player.js:264`), `p.jumpBuffer--` ocurre en el mismo frame en que se carga, reduciendo el buffer efectivo a `7` ticks, y el doble salto de Alegría puede consumir `jumpBuffer` por accidente si se pulsó justo antes de aterrizar mientras aún estaba en aire.
3. **Cambio propuesto:** decrementar `jumpBuffer` **al final** del bloque de salto (o usar 8 ticks efectivos reales) y priorizar: `coyote` > `wallSliding` > `doubleJump` (verificando además si el suelo está a `< 6 px` para evitar desperdiciar el doble salto en el último frame antes de aterrizar).
4. **Sensación deseada:** saltos encadenados (*bunny hops* limpios) que siempre responden al pulsar justo antes de tocar el suelo.
5. **Riesgos de interacción:** en Alegría, la protección de proximidad al suelo (`< 6 px` con `vy > 0`) debe solo posponer el doble salto 1–2 frames para que salga salto normal al aterrizar, nunca tragarse el input si no hay suelo debajo.
6. **Parámetros ajustables:** `JUMP_BUFFER_FRAMES` (`8`, rango `6–9`), `LAND_BUFFER_GUARD_PX` (`6`).
7. **Prueba de aceptación:** pulsar Espacio 6 ticks antes de aterrizar en L1 → Nara salta exactamente en el frame del aterrizaje sin pérdida de input.

---

## 6. Control en el aire

1. **Comportamiento actual encontrado:** usa la misma `MOVE_ACCEL = 0.7` que en suelo y `FRICTION_AIR = 0.94`. No hay distinción entre control aéreo normal y control aéreo tras wall-jump (salvo el bloqueo total `WALL_JUMP_LOCK = 8` ticks).
2. **Problema real observado / hipótesis:** `[HIP-01]` La alta aceleración aérea da buen control de ajuste, pero la fricción `0.94` al soltar puede hacer que ajustar la caída sobre una plataforma de 1 tile exija correcciones en zigzag.
3. **Cambio propuesto:** usar `MOVE_ACCEL_AIR = 0.58` (ligeramente menor que suelo para dar peso orgánico) con `AIR_DECEL = 0.90` al soltar dirección, manteniendo 100% capacidad de inversión de dirección en el aire y suavizando la salida de `wallJumpLock` (`6–7 ticks`).
4. **Sensación deseada:** control aéreo confiable y limpio que permita corregir la trayectoria en el último instante sin sentirse "sobre rieles".
5. **Riesgos de interacción:** reducir demasiado `MOVE_ACCEL_AIR` perjudicaría los saltos cortos entre plataformas estrechas de `L19` y `L22`; por eso la diferencia respecto al suelo es moderada (`0.75` vs `0.58`).
6. **Parámetros ajustables:** `MOVE_ACCEL_AIR` (`0.58`, rango `0.50–0.70`), `FRICTION_AIR` (`0.90`, rango `0.88–0.94`).
7. **Prueba de aceptación:** ejecutar salto vertical y desplazarse 2 tiles lateralmente para aterrizar en una repisa estrecha; repetir en caída desde altura de 5 tiles.

---

## 7. Caída y velocidad terminal

1. **Comportamiento actual encontrado:** `GRAVITY = 0.55`, `MAX_FALL = 11`. En `calma` con `vy > 0`: `g = 0.18 - slowFall*0.02`, `maxFall = 1.7 + slowFall*0.3` (`[OBS-02]` signo invertido). Aterrizar con `vy > 8` dispara `landHard` y sacudida de `3 px`.
2. **Problema real observado / hipótesis:** `[OBS-02]` Bug real en mejora `slowFall`. Además, en caída normal `GRAVITY` al subir y bajar es idéntica (`0.55`), lo que puede hacer la caída un poco flotante respecto al salto.
3. **Cambio propuesto:**
   - Corregir `slowFall`: `maxFallCalma = Math.max(0.95, CFG.SLOW_FALL_CALMA - slowFall * 0.22)` y `gCalma = Math.max(0.10, 0.18 - slowFall * 0.02)`.
   - Aplicar gravedad de caída ligeramente mayor que la de subida (`FALL_GRAV_MUL = 1.15`, `GRAVITY_FALL ≈ 0.63`) cuando no está en Calma ni en wall-slide, manteniendo `MAX_FALL = 10.5` para que caídas largas sigan siendo legibles.
4. **Sensación deseada:** caída con peso y claridad en modo normal, y contraste instantáneo y relajado al activar Calma.
5. **Riesgos de interacción:** aumentar demasiado `FALL_GRAV_MUL` acorta el alcance horizontal de saltos largos; `1.12–1.15` conserva >95% del alcance original mientras da mejor tacto.
6. **Parámetros ajustables:** `GRAVITY` (`0.55`), `FALL_GRAV_MUL` (`1.12`), `MAX_FALL` (`10.5`), `SLOW_FALL_CALMA` (`1.7`, mejora `-0.22/nivel`).
7. **Prueba de aceptación:** probar caída de 8 tiles en normal vs Calma (nivel 0 y nivel 3): en Calma nivel 3 la velocidad terminal debe ser menor que en nivel 0; comprobar que los saltos horizontales de `L1`, `L2` y `L19` mantienen margen sobrado.

---

## 8. Dash (Ira): dirección, duración, recuperación y cancelaciones

1. **Comportamiento actual encontrado:** solo en emoción `ira`. `DASH_SPEED = 9.8` (+ `0.8 * dashRange`), `DASH_DURATION = 10` (+ `3 * dashRange`), `DASH_COOLDOWN = 26` (- `4 * cooldown`). Direcciones: horizontal (`facing`) o vertical puro (`W` arriba / `S` abajo). Sin límite de dashes en aire más allá del cooldown. Al chocar contra `#` anula `vx = 0, dashTimer = 0`. Al tocar agua `W` (no hacia arriba), cancela el dash y dispara la ola mineral (`vy = JUMP_VEL * 1.5`).
2. **Problema real observado / hipótesis:**
   - En aire permite encadenar múltiples dashes verticales si el nivel tiene altura (puede romper verticalidad prevista con `cooldown` al máximo).
   - No hay *dash buffer* (si pulsas Shift 2 frames antes de que acabe el cooldown, se pierde el input).
   - Al terminar el dash en el aire, conserva `vx = ±9.8` durante un frame o cae a `MAX_RUN` abruptamente en el siguiente input.
   - Al golpear un enemigo o jefe en dash, no hay breve protección contra daño mutuo de contacto en el frame de salida.
3. **Cambio propuesto:**
   - Mantener **4 direcciones cardinales** (izquierda, derecha, arriba, abajo; sin diagonal salvo aprobación en `GP-02` para no complicar teclado WASD/flechas ni trivializar saltos).
   - Limitar a **1 dash en aire** (`airDashUsed`), recargable al aterrizar, deslizarse por pared, pisar resorte (`J`) o entrar en corriente/vapor.
   - Añadir **dash buffer de 4 frames**.
   - Al finalizar el dash naturalmente, conservar **inercia controlada** (`vx = dashDir * MAX_RUN * 1.15`, `vy = dashVertical < 0 ? -3.5 : 0`) para encadenar con salto/movimiento.
   - **Cancelaciones permitidas:** (a) salto en suelo durante los últimos 3 frames del dash (impulso limpio sin *super-speed* descontrolado), (b) ola mineral sobre agua `W`, (c) cambio de emoción tras superar al menos los primeros 4 frames de compromiso del dash (evita cancelar accidentalmente el golpe ofensivo en el frame 1).
   - **Protección ofensiva:** durante `dashTimer > 0` (+ `4` frames de gracia tras destruir un enemigo/golpear jefe), Nara no recibe daño de contacto del objetivo golpeado (pero sí de proyectiles/pinchos/cargas de jefe no vulnerables).
4. **Sensación deseada:** embestida corta, potente, con impacto táctil (hit-stop 50 ms al romper barrera o golpear), que exige compromiso y no puede spammearse infinitamente en el aire.
5. **Riesgos de interacción:** el límite de 1 dash aéreo debe recargarse correctamente en `W` (con Calma) y en `J` para no penalizar secuencias largas; probar que el dash vertical + salto siga alcanzando repisas altas diseñadas.
6. **Parámetros ajustables:** `DASH_SPEED` (`9.8`), `DASH_DURATION` (`10`), `DASH_COOLDOWN` (`26`), `DASH_BUFFER_FRAMES` (`4`), `DASH_END_VX_MUL` (`1.15`), `DASH_HIT_GRACE` (`4`).
7. **Prueba de aceptación:** hacer dash horizontal contra `B` (rompe + 50 ms hit-stop), dash contra enemigo (muere sin daño mutuo), dash aéreo (no permite 2.º dash hasta tocar suelo/resorte/pared), dash sobre `W` (genera ola mineral).

---

## 9. Salto de pared (*wall-slide* y *wall-jump*)

1. **Comportamiento actual encontrado:** `07_player.js:269-288`. Detecta pared a `±2 px` cuando `!grounded && vy > 0 && !crouching`, limita caída a `WALL_SLIDE_SPEED = 2.2`, y al saltar lanza `vx = -wallDir * 6.8`, `vy = -10.2` con `WALL_JUMP_LOCK = 8`.
2. **Problema real observado / hipótesis:** `[OBS]` El deslizamiento se activa automáticamente al caer pegado a cualquier muro incluso sin pulsar dirección hacia la pared, lo que a veces frena caídas voluntarias cerca de esquinas. Además, falta un breve *wall-coyote* (`4 frames`) al despegarse de la pared para pulsar salto.
3. **Cambio propuesto:**
   - **Conservar el salto de pared** (es valioso para exploración y rescate en fosos).
   - Activar `wallSliding` únicamente cuando el jugador pulsa hacia la pared (o durante los primeros 3 frames de contacto lateral si viene de un salto hacia ella), permitiendo caer limpio al soltar la dirección.
   - Añadir *wall-coyote* de `4 frames` y recargar `airDashUsed` (opcionalmente NO recargar doble salto de Alegría para evitar escalada infinita en una sola pared).
4. **Sensación deseada:** agarre deliberado cuando lo buscas, cero pegajosidad accidental al caer junto a una cornisa.
5. **Riesgos de interacción:** exigir pulsar hacia la pared puede sorprender si el jugador solo salta hacia una pared y suelta dirección; el *wall-coyote* de 4 frames cubre esa ventana perfectamente.
6. **Parámetros ajustables:** `WALL_SLIDE_SPEED` (`2.0`), `WALL_JUMP_X` (`6.5`), `WALL_JUMP_Y` (`-10.2`), `WALL_JUMP_LOCK` (`7`), `WALL_COYOTE_FRAMES` (`4`).
7. **Prueba de aceptación:** caer pegado a un muro sin pulsar dirección (cae a velocidad normal); pulsar hacia el muro (se desliza a `2.0 px/tick` con partículas); pulsar Espacio justo al soltar dirección (ejecuta wall-jump limpio).

---

## 10. Agacharse y atravesar espacios bajos

1. **Comportamiento actual encontrado:** `STAND_H = 26`, `CROUCH_H = 16` (`10 px` más baja). Solo entra si `grounded && |vx| < 0.5`; bloquea todo movimiento (`[OBS-05]`); verifica techo al levantarse (`07_player.js:203`). `Controls.p1.crouch` (`Ctrl`) no se consulta.
2. **Problema real observado / hipótesis:** hoy agacharse es meramente estético porque no permite avanzar por pasajes de 1 tile (`28 px` menos margen) ni agacharse en carrera.
3. **Cambio propuesto:**
   - **Conservar agacharse** y habilitarlo tanto con `down` (`S`) como con `crouch` (`Ctrl`), en cualquier velocidad terrestre (desacelerando suavemente hacia `MAX_RUN_CROUCH = 1.6`).
   - Permitir **avanzar agachado** a `MAX_RUN_CROUCH = 1.6 px/tick` para atravesar conductos de 1 tile y esquivar proyectiles altos de enemigos/jefes.
   - Mantener el chequeo estricto de techo antes de volver a `STAND_H = 26` y bloquear el salto normal mientras haya techo bloqueando la cabeza.
4. **Sensación deseada:** herramienta táctica real para agacharse bajo disparos y deslizarse por pasajes bajos secretos.
5. **Riesgos de interacción:** en `07_player.js:348`, `S + Shift` en Ira dispara dash hacia abajo; en tierra, agachado con `S`, pulsar Shift debe priorizar dash horizontal (ya que no se puede hacer dash hacia abajo atravesando el suelo).
6. **Parámetros ajustables:** `CROUCH_H` (`16`), `MAX_RUN_CROUCH` (`1.6`, rango `1.4–1.9`).
7. **Prueba de aceptación:** correr y pulsar `S` → Nara se agacha y sigue avanzando lento; atravesar un túnel de 1 tile de alto y soltar `S` dentro → permanece agachada hasta salir del techo.

---

## 11. Rebotes, resortes (`J`), corrientes (`^`) y vapor (`V`)

1. **Comportamiento actual encontrado:**
   - Resorte `J`: `vy = SPRING_VY (-13.5)`, `noCut = 34`, recarga `usedDoubleJump = false`.
   - Corriente `^`: con Alegría, fija `vy = min(vy, WIND_BOOST = -7)`.
   - Vapor `V`: calentada con Ira (`dashTimer > 0 || |vx| > 2`, dura `240 f = 4 s`), activada con Calma (`steamColumns` 5 tiles arriba), eleva a `STEAM_BOOST = -6.2` con tope de `6 tiles` desde `springOriginY`.
2. **Problema real observado / hipótesis:**
   - `[OBS-09]` El temporizador de válvulas y vapor corre 2 veces por frame en co-op local.
   - Calentar una válvula `V` solo pasando caminando rápido en Ira (`|vx| > 2`) trivializa el gesto; el manual y la fantasía dicen **Ira + Dash** (o impacto intencional).
   - No hay *cooldown* de re-disparo en `J` si `vy` oscila cerca de `-0.5`, pudiendo sumar múltiples `Game.stats.springs` en un mismo rebote.
3. **Cambio propuesto:**
   - Añadir un enfriamiento de `6 ticks` por resorte para evitar doble conteo; conservar `noCut = 34` y recargar tanto `usedDoubleJump` como `airDashUsed`.
   - Exigir **dash de Ira** para calentar `V` (con señal clara de brasa y duración de `300 ticks = 5 s` para dar margen cómodo al cambio a Calma), y mover el tick de `valveState`/`steamColumns` a `fixedUpdate()` (comprobando si *cualquier* jugador activo tiene Calma).
   - En corrientes `^` (Alegría), aplicar aceleración ascendente suave hasta `WIND_BOOST = -6.8` en lugar de salto brusco de `vy`, para una flotación más orgánica (principio *Ori*).
4. **Sensación deseada:** impulsos verticales predecibles, expresivos y encadenables con el resto del movimiento.
5. **Riesgos de interacción:** exigir dash en `V` (en vez de solo caminar) requiere asegurar que los jugadores entienden la regla (el cartel de `L15` ya dice *"Calienta V con IRA+Dash"*).
6. **Parámetros ajustables:** `SPRING_VY` (`-13.5`), `SPRING_NO_CUT` (`34`), `VALVE_HEAT_FRAMES` (`300`), `WIND_BOOST` (`-6.8`), `STEAM_BOOST` (`-6.2`).
7. **Prueba de aceptación:** pisar `J` suma exactamente `+1` a `stats.springs`, alcanza ~5.5–6 tiles sin mantener Espacio y recarga doble salto + dash aéreo; calentar `V` con Ira+Dash y cambiar a Calma levanta vapor estable tanto en 1P como en co-op local.

---

## 12. Reaparición y recuperación después de daño

1. **Comportamiento actual encontrado:**
   - Daño normal (`1 HP`): `invuln = 40` (`0.67 s`), `hurtTimer = 20`, hit-stop `4 f` (`67 ms`), viñeta roja `20 f`, knockback (`vx = ±3.2, vy = -2.4`, roto contra enemigos por `[OBS-08]`).
   - Muerte (`hp <= 0` o caída al abismo o `X` actual): `deathTimer = 24` (`400 ms`) → `respawnPlayer()` en último checkpoint con vida llena, `invuln = 30`, emoción y fragmentos preservados. Además `killPlayer()` programa `showGameOver()` a los `1200 ms` (pero como `deathTimer` revive a los `400 ms`, `p.dead` ya es `false` a los `1200 ms` — **en práctica, Game Over nunca aparece en single-player**, lo cual cumple "respawn rápido sin pantallas molestas", pero deja código muerto/confuso!).
2. **Problema real observado / hipótesis:** `[OBS-07]` Pinchos letales instantáneos; `[OBS-08]` retroceso siempre a izquierda; invulnerabilidad `40 f` ligeramente corta si se cae sobre un grupo de enemigos; pantalla `Game Over` actualmente inalcanzable por el conflicto `400 ms vs 1200 ms`.
3. **Cambio propuesto:**
   - Corregir `damagePlayer(p, dmg, fromX)` para recibir la coordenada real de origen y corregir `p.facing < 0 ? 1 : -1`.
   - Subir invulnerabilidad tras daño a **`60 ticks` (`1.0 s`)** con parpadeo claro y *hit-stop* de `4 ticks` (`67 ms`).
   - **Pinchos (`X`) y caídas al abismo:** restan **1 HP** y reubican en el último punto firme seguro (registrado automáticamente cada vez que Nara está en suelo sólido lejos de peligros) en `~250 ms` con `invuln = 45`; solo al llegar a `0 HP` muere y reaparece en el último **checkpoint** en `400 ms` con vida llena.
   - Aclarar el flujo de muerte (decisión `GP-04`): **respawn directo en checkpoint en 400 ms sin pantalla de Game Over** (principio *Celeste*, manteniendo el ritmo), reservando Game Over solo si el autor desea un modo de vidas limitadas.
4. **Sensación deseada:** recibir daño duele y te empuja con claridad, pero nunca encadena golpes injustos ni te castiga con pantallas lentas de derrota.
5. **Riesgos de interacción:** el registro de "último punto firme seguro" nunca debe guardarse sobre cristal frágil (`Y`), plataforma de Miedo (`H`), agua (`W`) ni a menos de 1 tile de pinchos (`X`).
6. **Parámetros ajustables:** `INVULN_HIT_FRAMES` (`60`), `INVULN_RESPAWN_FRAMES` (`45`), `DEATH_RESPAWN_FRAMES` (`24`), `HAZARD_RECOVERY_FRAMES` (`15`), `KNOCKBACK_VX` (`3.4`), `KNOCKBACK_VY` (`-2.6`).
7. **Prueba de aceptación:** recibir golpe desde izquierda/derecha (empuja en dirección opuesta + 60 f invulnerabilidad); tocar `X` con 3 HP (baja a 2 HP y reubica en suelo seguro); agotar HP (reaparece en último checkpoint en 400 ms conservando fragmentos).
