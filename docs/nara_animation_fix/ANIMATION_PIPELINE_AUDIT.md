# Auditoría del Pipeline de Animación de Nara

## 1. Fuente única de verdad y carga de scripts
- Raíz del repositorio (`index.html`, `js/`, `css/`, `assets/`).
- `js/43a_nara_atlas.js` (`window.NARA_V2_ATLAS` v3.3) define la hoja `576×256` (`9×4 = 36` celdas de `64×64`, raíz única `(32, 58)`, `drawScale = 0.85`).
- `js/43_nara_rework.js` expone contrato explícito sin sobrescrituras silenciosas: `drawNaraGameplay`, `drawNaraCinematic`, `getNaraAnimationFrame`, `window.drawNara = drawNaraGameplay`, con cache-busting `?v=3.3`.
- `js/47_animation_system.js` gobierna la máquina de estados con prioridades estrictas (`hurt > dash > talk > interact > crouch > lookup > float/swim > air > land > brake/turn > run > walk > idle`).
- `js/23_customize.js` («VISTA PREVIA») ahora comparte el mismo renderer (`drawNaraGameplay`) y paso fijo determinista de `60 Hz`.

## 2. Clasificación de estados tras la intervención
- **Intactos (sin alterar píxeles):** `idle_0..3`, `jump_start`, `ascend`, `fall`, `land`, `brake`, `turn`, `wall`, `crouch_0..1`, `hurt`, `recover`, `interact`, `talk_0..1`, `lookup`, `victory_0..1`.
- **Corregidos quirúrgicamente:** `walk_0..5`, `run_0..5`, `dash_0..2`, anclaje `back` (mochila) en todo el atlas, y renderer de «VISTA PREVIA».
