# Matriz de Pruebas — Reparación Urgente de Nara (v3.1)

Ejecutada en Chrome Headless vía CDP sobre la raíz del repositorio (`scratch/test_nara_repair_matrix.mjs` y `scratch/test_combined_nara_and_cinematics_qa.mjs`).

| Categoría | Caso probado | Resolución / Entorno | Resultado | Evidencia |
| :--- | :--- | :--- | :---: | :--- |
| Carga / Assets | `nara_master_sheet.png?v=3.1` (`576×256`), 36 celdas no vacías | Chrome CDP | **PASÓ** | `qa_all_36_frames_restored.png` |
| API / Globales | `drawNara === drawNaraGameplay`, `drawNaraCinematic`, `getNaraAnimationFrame` | Chrome CDP | **PASÓ** | `1_READY` |
| Locomoción (9.1) | `idle` → `walk` (`walk_0..5`) → `run` (`run_0..5`) → `brake` → `turn` | 1280×720 | **PASÓ** | `4_LOCOMOTION_AND_EDGE_MATRIX` |
| Dash (9.1) | `run` → `dash` (`dash_0`, `dash_1`, `dash_2` exclusivos) → `hurt` interrupción | 1280×720 | **PASÓ** | `dashStatesDuringDash: ["dash"]` |
| Restauradas (9.2) | 21 estados (`idle`, `jump`, `ascend`, `fall`, `land`, `crouch`, `hurt`, `recover`, `interact`, `talk`, `lookup`, `victory`, `wall`, `float`, `swim`, etc.) | 960×540 / 1280×720 | **PASÓ** | `minOpaque: 483 px` en los 21 estados |
| Agua + Calma (9.2) | Flotar y caminar sobre agua en `L4` sin parpadeo `fall` ni bucle `hitStop` | 1280×720 | **PASÓ** | `04_l4_water_calma_no_regression.png` |
| Desaparición (9.3) | Fallback ante `globalAlpha = 0`, `frame = NaN`, `pose` desconocida y `'neutral'` | Chrome CDP | **PASÓ** | `cinFallback: { cinOk: true, cinOpaque: 480 }` |
| Desaparición (9.3) | Reset de `Game.exitAnim = null` al recargar nivel / volver a jugar | Chrome CDP | **PASÓ** | `exitAnimCleared: true` |
| Cinemáticas (9.2/9.3) | Prólogo 12 escenas (sin solape texto/botones), diálogo `talk`, recuerdo `L4`, boss intro `L3` | 960×540 y 1280×720 | **PASÓ** | Capturas `01..05` en `screenshots/` |
| Co-op local (9.4) | Render simultáneo P1 + P2 sin errores | 1280×720 | **PASÓ** | `CONSOLE_ERRORS: 0`, `FAILED_REQS: 0` |
| Frecuencias (9.4) | Paso fijo simulado a 30 / 60 / 120 Hz | Simulación 1s | **PASÓ** | `{"30":60,"60":60,"120":60}` |
| Playtest humano | Sensación táctil en teclado/mando en sesiones largas y 2 jugadores humanos | Navegador del autor | **PENDIENTE** | Requiere prueba manual del autor |
