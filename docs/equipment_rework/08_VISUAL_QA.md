# 08 — QA Visual y Matriz de Pruebas

## Capturas comparativas y obligatorias verificadas
- **Antes:** `docs/equipment_rework/screenshots/before/before_equipment_audit.png`
- **Después (comparativa 1:1 de 12 paneles):** `docs/equipment_rework/screenshots/after/after_equipment_audit.png`
- **Vistas 1–12 obligatorias (idle 3/4, walk lateral, facing izquierda, walk passing, run, dash, jump/fall, land, mochila+bufanda morada, mochila+gorro, combo completo+farol, sin mochila+gorra):** `docs/equipment_rework/screenshots/after/after_12_mandatory_preview_views.png`
- **Vista 13 (gameplay real en `L1` con el mismo conjunto equipado y guardado):** `docs/equipment_rework/screenshots/after/after_13_gameplay_same_combo.png`

## Resultados automatizados
- Persistencia (`saveGame()` → `loadGameSave()`): **PASS** (`okPersist: true`, restaura `outfit/scarf/hat/back`).
- Consola y recursos: **`0` errores de consola, `0` 404**.
- `node tools/art_qa/validate_animations.mjs`: **PASS** (`0` errores).
- `node tools/art_qa/validate_assets.mjs`: **PASS** (`57/58 PASS, 0 FAIL`, 1 WARN esperado en `assets/ui/logo.png`).
