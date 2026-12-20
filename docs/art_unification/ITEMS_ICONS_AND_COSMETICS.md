# OBJETOS, ICONOS Y COSMÉTICOS — FAMILIA VISUAL UNIFICADA

**Recursos activos verificados:**
- **Accesorios equipables (`6` PNG en `assets/char/nara_v2/accessories/`):** `cap`, `beanie`, `flower`, `crown`, `halo` (anclaje `head`, capa `over_head`) y `backpack` (anclaje `back`, capa `behind_body`).
- **Objetos en mano (`5` PNG en `assets/char/nara_v2/objects/`):** `cassette`, `potion`, `shield`, `lantern`, `note` (anclaje `handFront`, capa `in_hand`).
- **Iconos de Tienda / Inventario / Guardarropa (`11` PNG `32×32` en `assets/char/nara_v2/icons/`):** idénticos en silueta, volumen y paleta a los objetos equipados por Nara en el mundo.
- **Notas y papeles del mapa y mundo (`js/42_pixel_art_pack.js`):** 4 variantes pixel-art (`common`, `folded`, `torn`, `sealed`) que sustituyen definitivamente los antiguos triángulos SVG y diamantes.

## Reglas de centrado y limpieza verificadas
- Todos los iconos `32 × 32` tienen centrado óptico y margen equilibrado de `2 px` dentro del marco biselado de latón.
- Cero halos circulares `ctx.arc` sobre `halo`, `lantern`, `potion` y `shield`: sustituidos por destellos pixel-art de `1–2 px`.
- Los 8 atuendos combinan tinte 4-tonos con detalles estructurales de silueta (`hoodie` con capucha real, `station` con charreteras, `longcoat` con faldón, `berry` con vuelo y lazo, `vest` con mangas crema, `shortjacket` con ribete bomber, `starnight` astral).
