# EMO-SHIFT TRAVEL — Reporte de Pruebas de Gameplay (Prompt 04)

**Fecha de ejecución:** 2026-12-19  
**Entorno verificado:** Windows 11 · Node.js `v26.14.0` · Google Chrome `159.0.8154.58` (headless CDP, viewport `1280 × 720`, canvas lógico `960 × 540`)  
**Versiones probadas:**
1. **Raíz** (`http://127.0.0.1:<port>/index.html`) — fuente de verdad.
2. **Build publicado** (`http://127.0.0.1:<port>/build/index.html`) — generado por `node scripts/sync-build.mjs`.

---

## 1. Comandos exactos ejecutados

| # | Comando | Propósito | Resultado |
|---|---|---|---|
| 1 | `node scripts/sync-build.mjs --check-only` | Verificar sintaxis de los 47 módulos cargados por `index.html` + `server.js`. | **PASS** — `48/48` archivos sin errores de sintaxis. |
| 2 | `node scripts/sync-build.mjs` | Regenerar `./build` desde raíz y comprobar paridad SHA-256. | **PASS** — `index.html sha256=e1007f89ef38`, paridad verificada. |
| 3 | `node <scratch>/test_p04_matrix.js` | Ejecutar matriz `TST-01..TST-14` en Chrome CDP contra raíz (`/index.html`). | **PASS** — `14/14` casos aprobados, `0` errores de consola, `0` excepciones, `0` HTTP ≥ 400. |
| 4 | `node <scratch>/test_p04_matrix.js --build` | Ejecutar matriz `TST-01..TST-14` en Chrome CDP contra `./build/index.html`. | **PASS** — `14/14` casos aprobados, `0` errores de consola, `0` excepciones, `0` HTTP ≥ 400. |
| 5 | `node <scratch>/audit_bfs_and_lore.js` | Port en Node de `dev/validate_levels_v9.py`: validación BFS de los 30 mapas en raíz y `./build`. | **PASS** — `30/30` mapas alcanzables (`errors=0`, `ability-gated-doors=0`) en ambas copias. |

---

## 2. Resultados de la matriz de pruebas (`TST-01` a `TST-14`)

| Caso | Qué verifica | Resultado (Raíz) | Resultado (`./build`) | Evidencia medida |
|---|---|---|---|---|
| **TST-01** | Saltos cortos vs largos, jump buffer y no-sangrado de mejora `doubleJump` | **PASS** | **PASS** | `shortH=48px`, `fullH=101px`, `fullHUpg=101px`, `buffered=true` |
| **TST-02** | Frenado terrestre limpio y coyote time exacto (6f OK / 7f bloqueado) | **PASS** | **PASS** | `stopTicks=5`, `coyote6=true`, `coyote7Blocked=true` |
| **TST-03** | Cambio de las 4 emociones y nombre unificado `CALMA` | **PASS** | **PASS** | `name=CALMA · MAREA` (sin texto `TRISTEZA`) |
| **TST-04** | Dash cardinal, búfer y límite de 1 dash aéreo | **PASS** | **PASS** | `ground=true`, `air1=true`, `air2Blocked=true` |
| **TST-05** | Dash rompe barrera `B` y derrota enemigo (incluso en el último frame del dash) sin daño mutuo | **PASS** | **PASS** | `barrier=true`, `enemyKill=true` |
| **TST-06** | Mejora `slowFall` de Calma corregida y combo válvula `V` + vapor | **PASS** | **PASS** | `vySlow0=1.70`, `vySlow3=1.04`, `valveSteam=true` |
| **TST-07** | Persistencia 400 ms en plataformas ocultas `H` (sensor sincronizado) y regeneración de cristal `Y` | **PASS** | **PASS** | `fearStable=true`, `brittleRegen=true` |
| **TST-08** | Doble salto de Alegría recarga consistentemente al aterrizar (3 ciclos seguidos) | **PASS** | **PASS** | `djRepeats=3`, `usedDoubleJump=false` al aterrizar |
| **TST-09** | Resorte `J` (1 solo conteo + recarga de capacidades aéreas) y caminar agachado | **PASS** | **PASS** | `springOk=true`, `crouchMoved=true` (`|vx| <= 1.6`) |
| **TST-10** | Knockback direccional (izq./der.), pinchos 1 HP + reubicación rápida y jefes con barra continua + aviso de rayo 30f | **PASS** | **PASS** | `pushL=true`, `pushR=true`, `spike=true/true`, `boss=true`, `lt=true` |
| **TST-11** | Persistencia de Bestiario (`ratico`), Lore (`L1_note_01`) y `endingsSeen`, `resetAllProgress()` limpio, precio unificado y `clearAllInput()` | **PASS** | **PASS** | `shopCost=100`, `persisted=true`, `reset=true`, `blur=true` |
| **TST-12** | Cooperativo local con velocidad `1×` de enemigos (sin bug `2×`) y notificación + desbloqueo inmediato de nueva emoción al cambiar de capítulo | **PASS** | **PASS** | `dSingle=1.8750`, `dCoop=1.8750`, `toast=NUEVA EMOCIÓN`, `calmaUnlocked=true` |
| **TST-13** | Pausa/reanudación, inventario, reasignación real de `inventory` en `Controls` y puerta `D` abierta con 0 fragmentos (`GP-05`) | **PASS** | **PASS** | `pause=true/true`, `remap=true`, `inv=true/true`, `door=true` |
| **TST-14** | Paridad del acumulador de paso fijo a `30 / 60 / 120 Hz` y carga sin errores de los 30/30 niveles | **PASS** | **PASS** | `ticks(30/60/120)=60/60/60`, `loaded=30/30` |

**Consola y red (en ambas ejecuciones):**
- `pageErrors: []`
- `consoleErrors: []`
- `http404s: []`

---

## 3. Hallazgos detectados y corregidos durante las pruebas

Durante la primera ejecución de la matriz (`8/12` → `12/14` → `14/14`), las pruebas automatizadas sacaron a la luz **tres defectos reales en el código** que se corrigieron de inmediato antes de cerrar la etapa:

1. **Coyote time efectivo de 5 frames en vez de 6 (`js/07_player.js`):** `p.coyote--` se ejecutaba antes del bloque `if (p.coyote > 0)`, consumiendo 1 frame antes de poder saltar. Al mover el decremento después de la evaluación de salto, `COYOTE_FRAMES = 6` ahora concede exactamente 6 ticks (100 ms) y bloquea en el tick 7.
2. **Último tick del dash y hitbox puntual contra enemigos (`js/07_player.js`):** `p.dashTimer--` en `updatePlayer()` reducía el contador de `1 → 0` antes de ejecutarse `updateEnemies()`, y la colisión trataba a Nara como un punto `0 × 0` en lugar de un AABB (riesgo de atravesar `ratico` `28×18` a alta velocidad). Se añadió `p._dashingThisTick` y colisión AABB asimétrica (caja ofensiva generosa `+4/+2 px` en dash de Ira; caja defensiva justa `-5/-6 px` en contacto normal).
3. **Desfase visual del candado emocional al completar capítulo (`js/07_player.js`):** `getMaxChapterReached()` solo inspeccionaba `completedLevels` y `currentLevel`, por lo que al completar `L3` y desbloquear `L4` (capítulo 2) se mostraba el toast `NUEVA EMOCIÓN: CALMA` pero `isEmotionUnlocked('calma')` seguía devolviendo `false` hasta entrar físicamente en `L4`. Ahora incluye niveles de campaña no secretos en `Game.unlockedLevels`.

---

## 4. Limitaciones y pruebas manuales recomendadas

Las pruebas automatizadas en Chrome headless cubren simulación determinista, física, estados, guardado, carga de 30 niveles y ausencia de errores de red/consola, pero **no sustituyen la validación perceptiva humana** en estos cuatro aspectos:

1. **Sensación táctil (game feel) de salto/dash/frenado:** abrir [index.html](file:///c:/Users/jeiro/Documents/Carpincho%20Emo%20shift/Emo_shift_travel/index.html), recorrer `L1 → L4 → L7 → L10` con teclado real y verificar que:
   - El salto corto (toque breve de Espacio) se siente controlable en las plataformas estrechas de `L1` y `L22`.
   - El giro rápido (`TURN_ACCEL_GROUND`) y el frenado (`DECEL_GROUND`) no producen sensación de deslizamiento excesivo.
   - El límite de 1 dash aéreo en `L2` y `L11` se percibe justo y legible.
2. **Audio y mezcla real con gesto de usuario:** comprobar en navegador con altavoces que no hay saturación al encadenar `dash`, `enemyDeath`, `steam` y `spring`, y que la música cambia de forma fluida al cambiar entre `1/2/3/4`.
3. **Controles táctiles en móvil real:** verificar en pantalla táctil real (iOS/Android) que los botones virtuales de movimiento, salto, dash, emociones e inventario responden bien sin bloqueos de foco.
4. **Cooperativo local con dos personas simultáneas:** probar en `L1` y `L4` con `Jugador 1` (WASD/Espacio/Shift) y `Jugador 2` (Flechas/Enter/Numpad) en el mismo teclado para confirmar ausencia de ghosting y claridad visual con `updateEnemies()`/`updateWorldValves()` a velocidad `1×`.
