# Mejora Aislada: Caminar, Correr y Dash (v3.1)

Alcance estrictamente limitado a locomoción terrestre (`walk`, `run`) y `dash`, sin modificar hitboxes (`18 × 26` / `18 × 16`), velocidades físicas, aceleración, fricción ni cooldowns.

## 1. Caminar (`walk_0..walk_5`)
- **Ubicación:** Fila 3 `(0..5, 3)` del spritesheet `576 × 256`, `fps: 9.5`, `loop: true`.
- **Corrección:** Se eliminó el defecto de "brazo trasero pegado" mediante alternancia contralateral real (`walk_0..2` brazo lejano adelante; `walk_3..4` brazo cercano balanceándose hacia adelante con contorno sellado `#141824`; `walk_5` transición de paso).
- **Cadencia:** `p.runCycle += Math.max(0.75, spd * 0.55)` a baja velocidad (`0.35 < |vx| ≤ 2.2`) y reinicio limpio a `0` al detenerse (`idle`).

## 2. Correr (`run_0..run_5`)
- **Ubicación:** `run_0..3` en `(4..7, 0)` y `run_4..5` en `(6..7, 3)`, `fps: 13`, `loop: true`.
- **Corrección:** Zancada atlética de 6 frames con bombeo contralateral de codo cercano hacia adelante en `run_3..4`, fase aérea en `run_1`/`run_4` y amortiguación en `run_2`/`run_5`.
- **Cadencia:** `p.runCycle += 0.55 + spd * 0.24` (`|vx| > 2.2`) para lectura nítida sin borroneo ni deslizamiento de pies.

## 3. Dash (`dash_0`, `dash_1`, `dash_2`)
- **Ubicación:** `dash_0` `(3, 1)`, `dash_1` `(4, 1)`, `dash_2` `(8, 3)`; secuencia `['dash_0','dash_1','dash_1','dash_2']`, `fps: 16`, `loop: false`.
- **Sincronización:** `drawPlayer()` usa `p.dashElapsed` durante `p.state === 'dash'` y `updatePlayer()` reinicia `p.animTime = 0` al entrar a `dash`, garantizando que el impulso arranque siempre en `dash_0`, sostenga la silueta inclinada en `dash_1`, cierre en `dash_2` y jamás mezcle frames de caminar, correr o caer.
