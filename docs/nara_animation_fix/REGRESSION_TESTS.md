# Pruebas de Regresión — Nara v3.3 y Vista Previa

## Pruebas automatizadas ejecutadas
| Prueba | Herramienta / Comando | Resultado |
|---|---|---|
| Validación de metadatos de animación y hojas de entidades | `node tools/art_qa/validate_animations.mjs` | **PASS** — `v3.3 | 576x256 | 19 animations | 36 frames | 11 entity sheets | 0 errors` |
| Auditoría pixel-art de assets | `node tools/art_qa/validate_assets.mjs` | **PASS** — `57/58 PASS, 0 FAIL` (1 WARN esperado en `assets/ui/logo.png`) |
| Captura antes/después de «VISTA PREVIA» (`idle`, `walk`, `run`, `dash` con mochila) | Chrome Headless CDP (`capture_preview_after_and_qa.mjs`) | **PASS** — 0 errores de consola, 0 404, barra QA oculta en UI normal (`qaHiddenInNormalUI: true`) |
| Máquina de estados en gameplay real (`L1` + agua/Calma) | `AnimationSystem.stepPlayer(Player)` en Chrome CDP | **PASS** — `walk → walk`, `run → run`, `dash → dash`, `crouch → crouch`, `waterFloating → float` (nunca `walk`) |
| Integridad de cinemática inicial `L1` | Captura `after_gameplay_l1_run.png` inspeccionada visualmente | **PASS** — Nara con mochila + casete y Recuerdo de Tomás nítidos, 0 desapariciones |
| Sincronización de `./build` y paquete itch.io | `node scripts/sync-build.mjs`, `--check-only`, `npm run package:itch` | **PASS** (verificado en el cierre del ciclo) |

## Pruebas manuales pendientes (requieren validación humana en navegador real)
- Sensación de juego continua con teclado/mando en `L1` (transiciones `idle ↔ walk ↔ run ↔ dash ↔ jump ↔ land`).
- Prueba manual de agua + habilidad `CALMA` en `L4` con observador humano (FPS percibidos y fluidez de `float`).
- Prueba manual de los controles QA con `Ctrl+Shift+D` en la pantalla Personalizar.
