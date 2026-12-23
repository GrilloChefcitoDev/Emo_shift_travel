# Máquina de Estados de Animación — `js/47_animation_system.js`

## Jerarquía de prioridades (mutuamente excluyente)
| Prioridad | Estado | Condición física | Loop | Reloj / Playback |
| :-: | :--- | :--- | :---: | :--- |
| 100 | `hurt` | `p.hurtTimer > 0` | No | `p.animTime` (reinicia al entrar) |
| 90 | `dash` | `p.dashTimer > 0` | No | Normalizado `dashElapsed / dashTotal` (`dash_0 → dash_1 → dash_2`) |
| 85 | `talk` | `Game.state === 'dialogue'` | Sí | `p.animTime` |
| 80 | `interact` | `p.interacting` | Sí | `p.animTime` |
| 75 | `crouch` | `p.crouching` | Sí (en mov.) | `0` quieto (`crouch_0`), `p.crouchFrame` si `\|vx\| > 0.25` |
| 70 | `lookup` | `p.lookingUp` | Sí | `p.animTime` |
| 65 | `float` / `swim` | `p.waterFloating` / `p.inWater && !p.grounded` | Sí | `p.animTime` (nunca se mezcla con `walk`) |
| 62–56 | `wall`, `djump`, `jump`, `ascend`, `fall` | `!p.grounded` por `vy` real | Según estado | `p.animTime` |
| 50 | `land` | `p.squash > 0.14` | No | `p.animTime` |
| 45–35 | `brake`, `turn`, `run`, `walk` | Velocidad y giro en suelo | Sí (`run`/`walk`) | `p.runCycle` + evento de polvo en frames de contacto `0` y `3` |
| 10 | `idle` | Reposo en suelo | Sí | `p.animTime` |

## Separación Gameplay vs Cinemática
- Gameplay: `AnimationSystem.stepPlayer(p)` (60 Hz) → `drawNaraGameplay(...)`.
- Cinemática: `AnimationSystem.drawCinematicActor(ctx, actorId, ...)` → `drawNaraCinematic(...)` / `NPCRework.drawNPC(...)` sin alterar `Player.state` ni `Player.animTime`.
- Jefes: `BOSS_ANIMATIONS` y `bossVisualMotion()` consumen `AnimationSystem.simNowMs()` (60 Hz fijos).
