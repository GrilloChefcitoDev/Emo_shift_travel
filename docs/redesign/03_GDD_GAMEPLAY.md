# 03 — GDD de Gameplay: Rediseño Conceptual de Mecánicas

**Proyecto:** EMO-SHIFT TRAVEL  
**Etapa:** Prompt 03 — Rediseño conceptual de mecánicas y experiencia de juego  
**Tipo:** Diseño de sistemas (cero cambios de código en esta etapa)  
**Base auditada:** `js/01_config.js`, `js/03_controls.js`, `js/05_levels.js`, `js/07_player.js`, `js/08_tiles.js`, `js/10_boss.js`, `js/18_input.js`, `js/19_game_loop.js`, `js/40_game_feel.js`.

---

## 1. Principios rectores del nuevo gameplay

El rediseño no busca añadir árboles de habilidades ni complejidad artificial. Busca que el conjunto existente —movimiento 2D preciso + 4 emociones + entorno interactivo + encuentros legibles— funcione con **precisión, coherencia y justicia de indie premium**.

Toda acción ejecutada por el jugador debe responder con claridad a cinco preguntas:
1. **Qué hizo el jugador:** respuesta inmediata en el siguiente tick (`≤ 16.67 ms`) con postura, sonido y partícula propios.
2. **Por qué funcionó o falló:** causa física o emocional inequívoca (sin muertes misteriosas, sin botones que no responden en silencio, sin bugs ocultos de estado).
3. **Qué cambió en el entorno:** confirmación visual y sonora de barrera rota, válvula calentada, vapor activo, plataforma revelada, compuerta abierta o enemigo afectado.
4. **Qué oportunidad de juego se abrió:** combos limpios entre emociones (ej. Ira+Calma en vapor/ola, Miedo→Alegría en salto aéreo, Calma sobre agua → salto a repisa) y ventanas claras de castigo en enemigos/jefes.
5. **Qué riesgo existe al repetir la acción:** enfriamientos claros, compromiso de trayectoria (dash y embestida), fragilidad de cristales (`Y`) y límites de altura en vapor/resortes.

---

## 2. Hallazgos confirmados en código vs hipótesis por validar

Para evitar mezclar hechos con suposiciones, se separan rigurosamente:

### 2.1 Observaciones confirmadas en el código actual (hechos verificables)
- **[OBS-01] Doble salto de Alegría no se resetea al aterrizar (`07_player.js:289`):** `p.usedDoubleJump` solo se reinicia en `resetPlayer()`, `respawnPlayer()`, `switchEmotion('alegria')` y al pisar resorte `J` (`08_tiles.js:196`). Al aterrizar en suelo estando en Alegría, Nara pierde el doble salto hasta cambiar de emoción y volver.
- **[OBS-02] Mejora `slowFall` invertida (`07_player.js:405`):** `CFG.SLOW_FALL_CALMA + (Game.upgrades.slowFall||0)*0.3` **aumenta** la velocidad terminal de caída de `1.7` a `2.6` px/frame en lugar de reducirla.
- **[OBS-03] Mejora `doubleJump` altera el salto normal (`07_player.js:279`):** modifica `CFG.JUMP_VEL` (`-10.8` hasta `-12.3`), alterando toda la geometría de saltos base.
- **[OBS-04] Corte de salto variable demasiado brusco (`07_player.js:319`):** `p.vy *= CFG.JUMP_CUT` (`0.45`) se aplica **cada frame** mientras `vy < 0` y no se mantiene Espacio, frenando el ascenso casi en seco en 2–3 frames en vez de suavizar el arco.
- **[OBS-05] Agacharse bloquea todo desplazamiento y `Controls.p1.crouch` no se lee (`07_player.js:193-258`):** `CFG.MAX_RUN_CROUCH` (`1.4`) es código muerto porque `if(moveDir !== 0 && !p.crouching)` impide moverse agachado; además solo se puede entrar a crouch cuando `|vx| < 0.5`.
- **[OBS-06] Sensor de suelo omite `fearReleaseTimer` (`07_player.js:465`):** `moveY` pasa `p.fearReleaseTimer` a `isSolidAt`, pero el sensor de suelo de respaldo no lo pasa, provocando inconsistencia de `grounded` durante los 400 ms de desvanecimiento de `H`.
- **[OBS-07] Pinchos (`X`) matan de un golpe ignorando HP, dificultad y escudo (`07_player.js:612`):** llaman a `damagePlayer(p, 99)` pese a que el manual indica que reducen vida.
- **[OBS-08] Retroceso de daño roto contra enemigos normales (`40_game_feel.js:89` + `07_player.js:986`):** `fromX` solo se toma de `Boss` (nulo ante enemigos) y el fallback compara `p.facing === 'left'` cuando `p.facing` es numérico (`1`/`-1`), empujando siempre a la izquierda.
- **[OBS-09] Enemigos y jefes se actualizan al doble de velocidad en cooperativo local (`07_player.js:697, 745` + `19_game_loop.js:121-122`):** `Game.echoes` y `updateBoss()` corren dentro de `updatePlayer()`, ejecutándose 2 veces por tick cuando P2 está activo. Lo mismo ocurre con `Game.valveState` / `steamColumns` (`07_player.js:589`).
- **[OBS-10] Jefes esponjosos sin contrajuego emocional y bug `Game.score` (`10_boss.js:564, 631, 659`):** al cambiar de fase se rellena el 100% de `Boss.maxHp` (`Eco Menor` = 24 golpes, `Guardián` = 42, `La Voz Original` = 80); el rayo fase 3 de Eco Menor carece de aviso vertical; `Game.score += 50` produce `NaN`.
- **[OBS-11] Desajuste de desbloqueo emocional con niveles reales (`07_player.js:1251` vs `05_levels.js`):** `L2` (W1) enseña doble salto con Alegría bloqueada hasta W4; `L8` (W3) tiene 6 tiles de viento `^`; `S1` (42 tiles `H`) y `S3` (7 tiles `H`) se desbloquean tras `L6` (W2) cuando Miedo aún no está desbloqueado.
- **[OBS-12] Tile `Z` (interruptor de emoción) sin uso real:** implementado en `08_tiles.js:223`, pero con **0 apariciones** en los 30 mapas.
- **[OBS-13] Teclas fijas fuera de `Controls` (`18_input.js:181-200`):** `Tab`/`I` (inventario), `P` (poción) y `E` (diálogo/lore/QTE) no respetan remapeo.

### 2.2 Hipótesis de experiencia por validar en prototipo/playtest (Prompt 04)
- **[HIP-01]** Separar aceleración en suelo vs aire (`MOVE_ACCEL_AIR < MOVE_ACCEL_GROUND`) mejorará la sensación de control sin quitar precisión en plataformas estrechas.
- **[HIP-02]** Permitir un *dash buffer* breve (`4–5 frames`) y retención parcial de impulso horizontal al terminar el dash hará que encadenar dash → salto se sienta fluido sin romper distancias de salto actuales.
- **[HIP-03]** Dar a los enemigos un aviso breve (*telegraph*) antes de embestir/reactivar y permitir rebotar/esquivar con claridad reducirá los golpes percibidos como "injustos".
- **[HIP-04]** Reducir el total de golpes por jefe a una barra continua por fases (ej. `12 / 18 / 12 / 24` HP totales en lugar de rellenar `maxHp` cada fase) más 1–2 puntos de contrajuego emocional hará los combates tensos, memorables y de duración ideal (`60–120 s`).

---

## 3. Tabla maestra: Actual → Problema → Propuesta → Prueba de aceptación

| Área | Estado actual | Problema (OBS / HIP) | Propuesta de rediseño | Prueba de aceptación |
|---|---|---|---|---|
| **Input y remapeo** | `Controls` maneja movimiento/salto/dash/emociones; `E`/`I`/`Tab`/`P` van fijos en `18_input.js`; `crouch` (`Ctrl`) no se lee. | `[OBS-05]`, `[OBS-13]` Teclas inconsistentes; no se puede remappear todo; `Ctrl` muerto. | Enrutar `interact`, `inventory`, `potion` y `crouch` vía `Controls` con compatibilidad hacia atrás; añadir *dash buffer* de 4 frames. | Remappear `interact` y probar tienda, NPC, cartel y lore; recargar y confirmar persistencia. |
| **Salto variable y doble salto** | `JUMP_CUT` multiplica `vy * 0.45` cada frame; `usedDoubleJump` nunca resetea en suelo; mejora `doubleJump` altera salto normal. | `[OBS-01]`, `[OBS-03]`, `[OBS-04]` Salto cortado seco; doble salto roto tras aterrizar; geometría alterada por mejoras. | Aplicar `JUMP_CUT` **una sola vez** al soltar salto (`vy *= 0.52` o gravedad aumentada en corte); resetear `usedDoubleJump = false` al aterrizar y al agarrarse a pared; desacoplar mejora `doubleJump` del salto normal. | Saltar corto vs largo; hacer doble salto en Alegría, aterrizar y repetir doble salto 5 veces sin cambiar de emoción. |
| **Caída lenta (Calma)** | `maxFall = 1.7 + slowFall * 0.3`. | `[OBS-02]` Mejorar Caída Lenta hace caer más rápido. | Invertir signo: `maxFall = Math.max(0.95, 1.7 - slowFall * 0.22)` y suavizar entrada sin freno brusco. | Comparar velocidad terminal con `slowFall` nivel 0 vs nivel 3 (`v3 < v0`). |
| **Agacharse** | Solo entra si `|vx| < 0.5`; bloquea todo movimiento (`MAX_RUN_CROUCH` inactivo). | `[OBS-05]` Se siente rígido y no sirve para cruzar huecos bajos. | Permitir agacharse en suelo a cualquier velocidad (frenando suavemente a `MAX_RUN_CROUCH`) y deslizarse/caminar agachado; mantener chequeo de techo al levantarse. | Agacharse corriendo, avanzar por un espacio de 1 tile de altura (`28 px`) y soltar bajo techo (debe seguir agachado hasta salir). |
| **Dash de Ira** | Horizontal o vertical (`W`/`S`), 10 frames, `CD=26`, se corta en seco contra pared; sin buffer ni costo por spam. | `[OBS-10]`, `[HIP-02]` Spam barato en combate; choque seco contra muros; vulnerable durante dash frente a cargas. | Mantener 4 direcciones limpias (sin diagonal por ahora salvo aprobación), añadir *dash buffer* 4 f, breve recuperación tras dash (sin encadenar infinito en aire: máx. 1 dash aéreo por aterrizaje/resorte) e i-frames de contacto ofensivo contra enemigos comunes durante la ventana activa de impacto. | Dash en aire solo 1 vez hasta tocar suelo/pared/resorte; romper `B` con hit-stop 50 ms; dañar enemigo sin recibir daño mutuo. |
| **Miedo (`H`) y sinergias** | Fade 400 ms (`24 f`) en `moveX/Y`, pero omitido en ground sensor; combo `Miedo→Alegría` (+30%) y `Ola Ira+Agua` (`1.5×`). | `[OBS-06]` Parpadeo de `grounded` durante fade; falta feedback visual claro del combo Miedo→Alegría. | Pasar `p.fearReleaseTimer` al ground sensor; conservar y pulir ambas sinergias (`Miedo→Alegría` y `Ira+Calma` en válvula/ola) con señal audiovisual clara. | Soltar Miedo estando parado sobre `H`: `grounded` se mantiene estable los 24 frames exactos y luego cae limpio. |
| **Pinchos (`X`) y daño** | `X` hace daño `99` (muerte instantánea incluso en Fácil o con Escudo); knockback contra enemigos empuja siempre a la izquierda. | `[OBS-07]`, `[OBS-08]` Injusticia punitiva y dirección de retroceso errónea. | `X` inflige **1 daño** + reubicación rápida al último punto firme seguro (estilo *Hollow Knight* / *Ori*) o muerte solo si `hp <= 0`; pasar `fromX` real del enemigo/proyectil y corregir `p.facing < 0`. | Tocar `X` con 3 HP: baja a 2 HP, invulnerabilidad activa y vuelve a suelo seguro; tocar enemigo por izquierda empuja a izquierda y viceversa. |
| **Simulación de mundo en co-op** | `Game.echoes`, `updateBoss()` y `valveState` corren dentro de `updatePlayer()`. | `[OBS-09]` Velocidad 2× de enemigos, jefes y vapor en co-op local. | Extraer `updateEnemies()`, `updateWorldValves()` y `updateBoss()` a `fixedUpdate()` en `19_game_loop.js` (1 sola ejecución por tick). | Comparar posición de un enemigo tras 120 ticks en single-player vs local co-op: deben ser idénticas. |
| **Enemigos y combate** | Patrulla senoidal pura, 1 HP, daño por contacto sin aviso, reactividad emocional parcial. | `[HIP-03]` Combate plano y golpes por contacto sorpresivos. | Añadir estados mínimos legibles (patrulla → alerta/aviso breve → acción/reposo) en especies activas, respetar reactividad emocional de `Bestiary` y asegurar que la mayoría de enemigos puedan **evitarse o derrotarse**. | Verificar que cada especie muestra señal previa clara y responde a su emoción de resonancia/contraataque. |
| **Jefes (4 encuentros)** | Vida rellenada en cada fase (24–80 golpes totales); solo Ira+Dash sirve; rayo de Eco Menor sin aviso; `Game.score` es `NaN`. | `[OBS-10]`, `[HIP-04]` Peleas excesivamente largas y monotemáticas; rayo injusto. | Barra única de HP dividida en umbrales de fase (`12/16/10/24` aprox.), avisos claros (incluyendo haz vertical para el rayo), contrajuego opcional con las otras 3 emociones y eliminación de `Game.score` `NaN`. | Completar las fases de los 4 jefes verificando telegraphs ≥ 300 ms, ventanas de castigo ≥ 45 f y cero `NaN` en estado. |
| **Desbloqueo emocional** | Bloqueado por `world` (`1..4`), notificación rota (`after > before` siempre falso) y conflicto con `L2`, `L8`, `S1`, `S3`. | `[OBS-11]`, `[CRT-02]` Bloqueos incoherentes con mapas y secretos. | Unificar modelo de disponibilidad (decisión pendiente `GP-01` con recomendación) y corregir la notificación de desbloqueo si es progresivo. | Ningún nivel o secreto accesible exige una emoción bloqueada en ese punto de la campaña. |

---

## 4. Integración con los entregables del Prompt 03

Este documento marca el marco general. Los detalles técnicos se desglosan en:
- [03_ESPECIFICACION_MOVIMIENTO.md](03_ESPECIFICACION_MOVIMIENTO.md) — los 12 subsistemas de control y físicas con parámetros y pruebas.
- [03_MATRIZ_EMOCIONES.md](03_MATRIZ_EMOCIONES.md) — diseño profundo de Ira, Calma, Miedo y Alegría, sinergias y balance.
- [03_DISENO_INTERACCIONES_Y_COMBATE.md](03_DISENO_INTERACCIONES_Y_COMBATE.md) — taxonomía del escenario, enemigos y estándar de los 4 jefes.
- [03_CURVA_DIFICULTAD_Y_APRENDIZAJE.md](03_CURVA_DIFICULTAD_Y_APRENDIZAJE.md) — curva de aprendizaje de 6 fases y matriz reproducible de pruebas.
- [03_DECISIONES_DE_GAMEPLAY_PENDIENTES.md](03_DECISIONES_DE_GAMEPLAY_PENDIENTES.md) — decisiones abiertas para aprobación antes del Prompt 04.
