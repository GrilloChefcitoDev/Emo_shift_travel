# 07 — Compatibilidad de Animaciones (17/17 PASS)

| # | Animación | Anclajes `back`/`head`/`handFront` | Correa intercalada + movimiento secundario | Estado |
|---|---|---|---|---|
| 1 | `idle` | Verificado (`idle_0..3`) | Estable (`0` vibración) | **PASS** |
| 2 | `walk` | Verificado (`walk_0..5`) | Oscilación sutil ±0.5 px | **PASS** |
| 3 | `run` | Verificado (`run_0..5`) | Oscilación ±0.7 px + `rot 0.04` | **PASS** |
| 4 | `brake` | Verificado (`brake`) | Sigue inclinación trasera | **PASS** |
| 5 | `turn` | Verificado (`turn`) | Flip único raíz | **PASS** |
| 6 | `jump` | Verificado (`jump_start`, `ascend`) | Inercia `+1 px` | **PASS** |
| 7 | `ascend` | Verificado (`ascend`) | Inercia `+1 px` | **PASS** |
| 8 | `fall` | Verificado (`fall`) | Ligero alivio `-1 px` | **PASS** |
| 9 | `land` | Verificado (`land`) | Asentamiento amortiguado `+1 px` | **PASS** |
| 10 | `dash` | Verificado (`dash_0..2`) | Pegada al torso (`dx -1, rot 0.08`) | **PASS** |
| 11 | `crouch` | Verificado (`crouch_0..1`) | Sigue curvatura sin cruzar cabeza | **PASS** |
| 12 | `interact` | Verificado (`interact`, `idle_1`) | Anclaje estable | **PASS** |
| 13 | `talk` | Verificado (`talk_0..1`) | Casete en mano + mochila estable | **PASS** |
| 14 | `hurt` | Verificado (`hurt`) | Sigue inclinación | **PASS** |
| 15 | `recover` | Verificado (`recover`, `idle_0`) | Recuperación limpia | **PASS** |
| 16 | `float` / agua | Mapeado a `idle` + ondas Calma | Sin mezclar con `walk` | **PASS** |
| 17 | Cinemáticas | `drawNaraCinematic` → `NaraRework.draw` | Verificado en intro `L1` | **PASS** |

- Documentación detallada y capturas comparativas completas: `docs/equipment_rework/` (`00_AUDIT.md` a `PROJECT_STATUS.md`, `screenshots/before/before_equipment_audit.png`, `screenshots/after/after_equipment_audit.png`, `screenshots/after/after_12_mandatory_preview_views.png`, `screenshots/after/after_13_gameplay_same_combo.png`).
- Prueba manual en vivo por el autor (jugando con teclado/mando): **NOT TESTED** (pendiente de validación humana).
