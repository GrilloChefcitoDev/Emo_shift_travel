# Reporte de Limpieza Pixel Art — EMO-SHIFT TRAVEL

**Herramienta:** `node tools/art_qa/validate_assets.mjs` (decodificador PNG puro sin dependencias externas).  
**Referencia maestra:** Nara v3.1 (`assets/char/nara_v2/nara_master_sheet.png`, `576 × 256`, `64 × 64` por celda, contorno `#141824`, `drawScale = 0.85`).

## Resumen de auditoría
- **Total de assets activos analizados:** `58` (`assets/char/nara_v2/`, `assets/char/npcs_v2/`, `assets/bosses_v2/`, `assets/portraits/`, `assets/ui/`).
- **PASS:** `57 / 57` assets pixel-art (100 % libres de píxeles aislados accidentales, halos semitransparentes y residuos magenta).
- **WARN justificado:** `1` (`assets/ui/logo.png`, `1408 × 768` — logotipo editorial antialiasado del estudio Grillo Studio, preservado intencionalmente sin degradar).
- **FAIL:** `0` (se detectaron y limpiaron 2 píxeles de borde magenta en `assets/bosses_v2/menor_sheet.png` mediante `tools/art_qa/clean_magenta_fringe.mjs`).

## Identidades regionales unificadas (`js/09_world_art.js`)
- **W1 (Andén Cero):** mampostería biselada + placas remachadas de latón.
- **W2 (Estación Marea):** piedra húmeda + filtraciones aguamarina y pernos de tubería.
- **W3 (Archivos y Espejos):** piedra de archivo + vetas conductivas lavanda-plata con brillo vertical.
- **W4 (Alturas y Jardines):** bloques soleados + moldura cálida de terraza y brotes de musgo.
- **W5 (Raíces del Prisma):** piedra índigo-obsidiana + vetas kintsugi doradas y micro-cristales de las 4 emociones.
