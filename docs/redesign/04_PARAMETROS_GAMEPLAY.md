# EMO-SHIFT TRAVEL — Parámetros Definitivos de Gameplay (Prompt 04)

**Base de simulación:** Paso fijo `FRAME_DT_MS = 1000 / 60` (`16.67 ms/tick`, `60 Hz`, `MAX_STEPS_PER_FRAME = 5`).  
**Referencia espacial:** Canvas lógico `960 × 540 px`, tile `CFG.TILE = 28 px`, caja de Nara de pie `18 × 26 px` (`STAND_H = 26`), agachada `18 × 14 px` (`CROUCH_H = 14`).  
**Fuente en código:** [js/01_config.js](file:///c:/Users/jeiro/Documents/Carpincho%20Emo%20shift/Emo_shift_travel/js/01_config.js), [js/07_player.js](file:///c:/Users/jeiro/Documents/Carpincho%20Emo%20shift/Emo_shift_travel/js/07_player.js), [js/10_boss.js](file:///c:/Users/jeiro/Documents/Carpincho%20Emo%20shift/Emo_shift_travel/js/10_boss.js), [js/25_upgrades.js](file:///c:/Users/jeiro/Documents/Carpincho%20Emo%20shift/Emo_shift_travel/js/25_upgrades.js).

---

## 1. Movimiento horizontal y agachado

| Parámetro (`CFG.*`) | Valor definitivo | Unidad | Propósito | Rango seguro de ajuste |
|---|---:|---|---|---|
| `MAX_RUN` | `3.8` | px/tick (`228 px/s`) | Velocidad base horizontal | `3.5 – 4.2` |
| `IRA_SPEED_MUL` | `1.06` | multiplicador | Ligero impulso táctico bajo Ira (`4.03 px/tick`) | `1.04 – 1.10` |
| `MAX_RUN_CROUCH` | `1.6` | px/tick (`96 px/s`) | Velocidad de desplazamiento agachado (`GP-01`) | `1.3 – 2.0` |
| `MOVE_ACCEL` | `0.72` | px/tick² | Aceleración en suelo | `0.60 – 0.90` |
| `TURN_ACCEL_GROUND` | `1.15` | px/tick² | Aceleración al invertir dirección en suelo | `0.95 – 1.40` |
| `DECEL_GROUND` | `0.85` | px/tick² | Frenado lineal en suelo (parada en ≤ 5 ticks) | `0.70 – 1.10` |
| `MOVE_ACCEL_AIR` | `0.56` | px/tick² | Control horizontal en el aire | `0.45 – 0.70` |
| `FRICTION_GROUND` | `0.78` | factor/tick | Amortiguación cuando `|vx| > maxSpeed` (p. ej. tras dash) | `0.72 – 0.85` |
| `FRICTION_AIR` | `0.90` | factor/tick | Conservación moderada de inercia aérea sin input | `0.86 – 0.94` |

---

## 2. Salto, gravedad, coyote time, búfer y salto de pared

| Parámetro (`CFG.*`) | Valor definitivo | Unidad | Propósito | Rango seguro de ajuste |
|---|---:|---|---|---|
| `GRAVITY` | `0.55` | px/tick² | Gravedad base de ascenso | `0.50 – 0.60` |
| `APEX_VY_THRESHOLD` | `1.5` | px/tick | Ventana `|vy| < 1.5` alrededor del punto más alto | `1.0 – 2.0` |
| `APEX_GRAV_MUL` | `0.82` | multiplicador | Suavizado de gravedad en el ápice (mejor lectura y ajuste aéreo) | `0.75 – 0.90` |
| `FALL_GRAV_MUL` | `1.12` | multiplicador | Caída más definida sin sentirse pesada | `1.05 – 1.25` |
| `MAX_FALL` | `11.5` | px/tick | Velocidad terminal normal | `10.5 – 13.0` |
| `JUMP_VEL` | `-10.8` | px/tick | Impulso de salto normal (~101 px / 3.6 tiles) | `-10.4 – -11.4` |
| `JUMP_CUT` | `0.52` | multiplicador (1×) | Recorte único al soltar Espacio (~48 px en toque corto) | `0.45 – 0.60` |
| `DOUBLE_JUMP_VEL` | `-9.6` | px/tick | Impulso del doble salto de Alegría (`-0.6 × lvl` mejora) | `-9.0 – -10.2` |
| `COYOTE_FRAMES` | `6` | ticks (`100 ms`) | Ventana exacta tras abandonar borde (evaluada antes de decrementar) | `5 – 8` |
| `JUMP_BUFFER_FRAMES` | `8` | ticks (`133 ms`) | Memoria efectiva de pulsación antes de aterrizar | `6 – 10` |
| `LAND_BUFFER_GUARD_PX` | `6` | px | Margen para priorizar salto en suelo sobre doble salto al aterrizar | `4 – 8` |
| `WALL_SLIDE_SPEED` | `2.1` | px/tick | Velocidad máxima de deslizamiento en pared | `1.6 – 2.6` |
| `WALL_JUMP_X` | `6.2` | px/tick | Impulso horizontal de salto de pared | `5.5 – 7.0` |
| `WALL_JUMP_Y` | `-9.8` | px/tick | Impulso vertical de salto de pared | `-9.2 – -10.5` |
| `WALL_JUMP_LOCK` | `10` | ticks (`167 ms`) | Bloqueo breve contra giro inmediato hacia la misma pared | `8 – 12` |
| `WALL_COYOTE_FRAMES` | `4` | ticks (`67 ms`) | Tolerancia al despegarse de pared antes de pulsar salto | `3 – 6` |

---

## 3. Dash y habilidades emocionales

| Parámetro (`CFG.*`) | Valor definitivo | Unidad | Propósito | Rango seguro de ajuste |
|---|---:|---|---|---|
| `DASH_SPEED` | `9.8` | px/tick | Velocidad del dash de Ira (`+0.8 × lvl` `dashRange`) | `9.0 – 10.6` |
| `DASH_DURATION` | `10` | ticks (`167 ms`) | Duración base del dash (`+3 × lvl` `dashRange`) | `9 – 12` |
| `DASH_COOLDOWN` | `26` | ticks (`433 ms`) | Enfriamiento base (`-4 × lvl` `cooldown`, mínimo `10`) | `22 – 30` |
| `DASH_BUFFER_FRAMES` | `4` | ticks (`67 ms`) | Búfer de entrada para encadenar dash sin pérdida de pulsación | `3 – 6` |
| `DASH_END_VX_MUL` | `1.15` | multiplicador | Inercia horizontal al finalizar dash (`4.37 px/tick`) | `1.05 – 1.25` |
| `DASH_COMMIT_FRAMES` | `4` | ticks (`67 ms`) | Impide cancelar los primeros 4 ticks del dash por cambio de emoción | `3 – 5` |
| `DASH_HIT_GRACE` | `4` | ticks (`67 ms`) | Gracia sin daño de contacto tras derrotar enemigo con dash | `3 – 6` |
| `SLOW_FALL_CALMA` | `1.7` | px/tick | Caída lenta base de Calma (`max(0.95, 1.7 - 0.22 × lvl)`) | `1.4 – 2.0` |
| `FEAR_RELEASE` (`p.fearReleaseTimer`) | `24` | ticks (`400 ms`) | Persistencia sólida de plataformas `H` tras salir de Miedo (sincronizada con sensor de suelo) | `18 – 30` |
| `COMBO_WINDOW` (`p._comboWindow`) | `8` | ticks (`133 ms`) | Ventana Miedo → Alegría para doble salto potenciado (`×1.30`) | `6 – 12` |
| `WIND_BOOST` | `-5.2` | px/tick | Elevación en corrientes `^` bajo Alegría | `-4.5 – -6.0` |
| `VALVE_HEAT_FRAMES` | `300` | ticks (`5.0 s`) | Duración de válvula `V` caliente tras activarla con Ira | `240 – 360` |
| `STEAM_BOOST` | `-6.2` | px/tick | Elevación en columnas de vapor (hasta 6 tiles) | `-5.5 – -7.0` |

---

## 4. Interacciones de escenario, combate, peligros y jefes

| Parámetro | Valor definitivo | Unidad | Propósito | Rango seguro de ajuste |
|---|---:|---|---|---|
| `SPRING_VEL` | `-14.2` | px/tick | Impulso de resorte `J` (~6 tiles) | `-13.5 – -15.0` |
| `SPRING_NO_CUT` | `34` | ticks (`567 ms`) | Evita que soltar Espacio recorte el impulso del resorte | `28 – 40` |
| `SPRING_COOLDOWN` | `6` | ticks (`100 ms`) | Evita doble disparo y doble conteo en estadísticas por resorte | `5 – 10` |
| `BRITTLE_FEAR_BONUS` | `15` | ticks (`250 ms`) | Tiempo extra de estabilidad de cristal frágil `Y` bajo Miedo | `10 – 24` |
| `BRITTLE_REGEN_FRAMES` | `240` | ticks (`4.0 s`) | Tiempo de regeneración de cristal frágil `Y` tras romperse | `180 – 300` |
| `INVULN_HIT_FRAMES` | `60` | ticks (`1.0 s`) | Invulnerabilidad tras recibir daño de enemigo o proyectil | `45 – 75` |
| `HAZARD_RECOVERY_FRAMES` | `15` | ticks (`250 ms`) | Pausa breve antes de reubicar a `safeX/safeY` tras pinchos/abismo (`GP-04`) | `12 – 20` |
| `DEATH_RESPAWN_FRAMES` | `24` | ticks (`400 ms`) | Reaparición rápida en checkpoint al llegar a 0 HP | `20 – 36` |
| `HITSTOP_MAX` (`40_game_feel.js`) | `4` | ticks (`67 ms`) | Tope máximo de hit-stop (`< 80 ms` según criterio de calidad) | `2 – 4` |
| `DIFFICULTY.hard.enemySpeed` | `1.25` | multiplicador | Velocidad de enemigos en modo difícil (reducido de `1.35`) | `1.15 – 1.30` |
| `Boss.maxHp` (`menor / guardian / espejo / final`) | `12 / 16 / 12 / 24` | HP | Barra continua de vida por fase (`GP-06`) | ±2 HP por jefe |
| `Boss.lightningTells.timer` | `30` | ticks (`500 ms`) | Aviso vertical previo antes de descarga eléctrica en fase 3 | `24 – 36` |
| `FRAGMENT_100_BONUS` | `+15` | ★ Estrellas Corazón | Bono opcional por recoger 100 % de fragmentos (`GP-05`) | `10 – 25` |
| `getUpgradeCost(id, lvl)` | `base × (lvl + 1)` | ★ Estrellas Corazón | Fórmula única para menú de mejoras y tienda (`DEC-03`) | Según tabla `UPGRADE_DEFS` |
