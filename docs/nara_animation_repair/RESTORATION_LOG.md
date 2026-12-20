# Registro de Restauración de Animaciones de Nara

- **Respaldo previo creado antes de editar:** `C:\Users\jeiro\.gemini\antigravity\brain\3ecd71fa-1ac4-4d61-85f5-10c2ff89d2b2\scratch\backup_pre_nara_repair_v8` (37 archivos: 12 módulos JS y toda la carpeta `assets/char/nara_v2/`).
- **Fuentes de restauración utilizadas:** Pipeline original `tools/build_nara_v2.mjs` y hojas maestras originales de solo lectura (`nara_sprite_sheet_v2_1797752471082.jpg`, `nara_action_spritesheet_1797752445143.jpg`).

| Animación / Frames | Estado previo (dañado v3.0) | Acción realizada (v3.1) | Evidencia visual |
| :--- | :--- | :--- | :--- |
| `idle_0..3` | Conservados | Restaurados exactos en `(0..3, 0)` | `qa_all_36_frames_restored.png` |
| `jump_start`, `ascend`, `fall`, `land` | `fall_0` mezclado con `run_0` | Restaurados exactos desde hoja original (`(8,0)`, `(0..2,1)`) | `qa_all_36_frames_restored.png` |
| `brake`, `turn`, `wall` | `turn` = `run_5`, `wall` = `jump_start` | Restaurados exactos en `(5..7, 1)` | `qa_all_36_frames_restored.png` |
| `crouch_0`, `crouch_1` | Reemplazados por `jump_launch` y `ascend` | Restaurados exactos en `(8, 1)` y `(0, 2)` | `qa_all_36_frames_restored.png` |
| `hurt`, `recover` | Reemplazados por `fall_0` y `fall_1` | Restaurados exactos en `(1..2, 2)` | `qa_all_36_frames_restored.png` |
| `interact` | Reemplazado por `land` | Restaurado exacto en `(3, 2)` | `qa_all_36_frames_restored.png` |
| `talk_0`, `talk_1` | Reemplazados por `dash_0` y `dash_1` | Restaurados exactos en `(4..5, 2)` | `02_cinematic_nara_talking_restored.png` |
| `lookup` | Reemplazado por `brake` | Restaurado exacto en `(6, 2)` | `03_boss_intro_L3_nara_grounded.png` |
| `victory_0`, `victory_1` | `victory_0` dependía de alias | Restaurados exactos en `(7..8, 2)` | `qa_all_36_frames_restored.png` |
| `float`, `swim` | Conservados | Mapeo limpio a `idle` (con ondas Calma) y `fall` | `04_l4_water_calma_no_regression.png` |
