# 00 — Auditoría de Mochila, Implementos y Sistema de Capas

## 1. Diagnóstico de la captura de referencia
- Evidencia previa capturada: `docs/equipment_rework/screenshots/before/before_equipment_audit.png`.
- **Mochila previa (`assets/char/nara_v2/accessories/backpack.png`, `16×19`):** dibujada en perspectiva frontal plana, sobresaliendo demasiado detrás de la espalda (`~10 px`), con un bulto beige suelto en el borde superior y sin correas visibles que explicaran su sujeción sobre los hombros de Nara.
- **Otros implementos auditados:**
  - `beanie.png`: forma borrosa y cónica, desplazada hacia atrás/arriba de la cabeza.
  - `cassette.png`: mancha vertical poco legible.
  - `lantern.png`: anclada demasiado baja (`offsetY: 2`, llegaba al nivel del tobillo/suelo).
  - `cap.png`, `flower.png`, `crown.png`, `halo.png`, `shield.png`: buen arte base, requerían ajuste fino de anclaje (`±1–2 px`) para asentarse sin flotar.
- **Renderer:** «VISTA PREVIA» (`js/23_customize.js`) y gameplay (`js/14_render.js`) ya comparten `drawNaraGameplay` (`js/43_nara_rework.js`), por lo que centralizar `NaraRework.EQUIPMENT_PROFILES` y la capa intercalada `over_torso` garantiza paridad 1:1 automática.
