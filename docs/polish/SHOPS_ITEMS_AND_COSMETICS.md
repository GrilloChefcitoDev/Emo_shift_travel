# TIENDAS, INVENTARIO, OBJETOS Y COSMÉTICOS UNIFICADOS

**Módulos:** `js/42_pixel_art_pack.js`, `js/29_shop.js`, `js/33_inventory.js`, `js/23_customize.js`, `js/43_nara_rework.js`.

## 1. Unificación visual
- **Tiendas (`js/29_shop.js`):** `drawShopPixelIcon()` utiliza exclusivamente los iconos pixel-art `16 × 16 → 32 × 32` de `PixelArtPack` enmarcados en pizarra `#101822` con ribete superior de latón `#c9a45c` (casetes para mejoras, frasco/escudo/corazón para suministros, abrigo/bufanda/gorro en miniatura para prendas).
- **Inventario (`js/33_inventory.js`):** consume exactamente el mismo `drawShopPixelIcon()` para consumibles y `PixelArtPack.iconDataURL('relic')` para las reliquias clave (`L22`, `L23`, `L24`), eliminando los símbolos geométricos `◆`/`◇`.
- **Cosméticos (`js/23_customize.js` + `js/43_nara_rework.js`):** vista previa viva sobre la nueva Nara multicapa con toggles de `REPOSO / CORRER / SALTAR / DASH` y las 4 emociones. Los 8 atuendos modifican la silueta real y los 6 accesorios de cabeza se anclan al hueso virtual `headAnchor` en cada frame, sin flotación ni clipping.
- **Persistencia:** todos los desbloqueos, estrellas corazón y objetos comprados se conservan sin pérdida al migrar a `SAVE_VERSION = 11`.
