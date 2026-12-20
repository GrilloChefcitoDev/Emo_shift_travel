# UNIFICACIÓN VISUAL DE UI, MENÚS, HUD, MAPA Y CINEMÁTICAS

**Archivos actualizados:** `css/styles.css`, `js/16_cinematics.js`, `js/32_brother_npc.js`, `js/41_narrative_choices.js`.

## 1. Tonalidad maestra unificada (`:root` en `css/styles.css`)
Todos los menús, overlays y el HUD adoptan exactamente la tonalidad de Nara v2:
- Fondos de vacío y paneles: `#0d141d` → `#131d29` → `#182534` → `#223347`.
- Bordes y marcos biselados: `#3d5164` / `#647c92` + acento principal de latón antiguo `#e6c273`.
- Acento protagonista (Nara Ira / selección activa): coral terracota `#d8765c` con texto oscuro de alto contraste `#0d141d`.
- Tipografía principal: marfil pergamino `#f5ebd6` y secundario `#d8c8a8` sobre fuente pixel-art `Silkscreen`.
- Botones `.btn` y `.btn-v19` con biselado pixel-art superior/inferior y filete lateral dorado (cero sombras neón ni estilos vectoriales ajenos).

## 2. Integración de retratos en Diálogos, Cinemáticas y Diario
- **`#subBar` (diálogo en gameplay):** rejilla de 2 columnas con retrato pixel-art `60 × 60` (desde `assets/portraits/*.png`), nombre del hablante en latón y texto legible en pergamino.
- **`#cinemaText` (cinemáticas):** rejilla con retrato expresivo `68 × 68` de Nara/Tomás/NPC/Jefe y fondos cinematográficos armonizados al tono índigo-pizarra del mundo.
- **Diario del Andén (`#journalScreen`):** tarjetas de las `7` almas con su retrato `52 × 52` pixel-art enmarcado.
- **Mapa de campaña y Menú de Pausa:** mantienen las notas pixel-art (cero triángulos SVG) y la estructura ordenada en 2 bloques con la nueva paleta maestra.
