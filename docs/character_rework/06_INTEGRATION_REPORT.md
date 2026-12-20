# REPORTE DE INTEGRACIÓN TÉCNICA — NARA v2 Y SISTEMA DE OBJETOS

## 1. Archivos nuevos creados
- `tools/build_nara_v2.mjs` — Pipeline reproducible de extracción, cuantización, alineación por escala uniforme, detección de anclajes anatómicos y generación de atlas/PNGs (solo desarrollo, excluido de `./build`).
- `tools/nara_preview.html` — Visor técnico interactivo de animaciones, combinaciones, giro ⇄ y depuración de anclajes/hitbox (solo desarrollo, excluido de `./build`).
- `js/43a_nara_atlas.js` — Datos generados de las `27` celdas `64 × 64`, `19` animaciones y `10` anclajes por frame (`window.NARA_V2_ATLAS`).
- `assets/char/nara_v2/nara_master_sheet.png`, `nara_portrait.png`, `nara_atlas.json`
- `assets/char/nara_v2/accessories/{cap,beanie,flower,crown,halo,backpack}.png` (`6` PNG)
- `assets/char/nara_v2/objects/{cassette,potion,shield,lantern,note}.png` (`5` PNG)
- `assets/char/nara_v2/icons/{cap,beanie,flower,crown,halo,backpack,cassette,potion,shield,lantern,note}.png` (`11` PNG)

## 2. Archivos del juego modificados (mínimos y focalizados)
- `index.html`: carga `<script src="js/43a_nara_atlas.js"></script>` justo antes de `js/43_nara_rework.js`.
- `js/43_nara_rework.js`: reconstrucción completa del renderizador multicapa de Nara v2 con origen raíz único, anclajes por frame, 8 atuendos estructurados, 7 bufandas, 4 emociones y objetos en mano.
- `js/05_sprites.js` y `js/06_game_state.js`: añade categoría `back` (`none`, `backpack`) a `WARDROBE`, `DEFAULT_LOOK`, `P2_LOOK` y validación compatible de guardado.
- `js/14_render.js`: elimina los viejos triángulos planos de `drawNaraHairOverlay`, los bloques violetas de `drawTomasMemory`, los cuadrados sueltos de `p.scarf` y el `ctx.filter` borroso en `hitFlash`; conecta la estela al anclaje real `neck` de Nara v2.
- `js/23_customize.js`: añade categoría `ESPALDA`, 6 poses de prueba (`REPOSO`, `CORRER`, `SALTAR`, `AGACHAR`, `DASH`, `HABLAR`), botón `GIRAR ⇄`, selector de objeto en mano (`CASETE`, `ESCUDO`, `FAROL`) e iconos PNG en los botones de cosméticos.
- `js/29_shop.js`: muestra los iconos PNG reales `32 × 32` de Nara v2 en Tienda e Inventario y activa el frasco `potion` en mano de Nara al curarse.
- `js/16_cinematics.js`: ajusta la escala cinematográfica de Nara v2 (`2.15×`) al suelo exacto junto a Proyección de Tomás.

## 3. Archivos y sistemas NO modificados (regla de alcance cumplida)
- Hitbox (`18 × 26` / `18 × 16`), físicas, controles, colisiones, niveles, jefes, audio, narrativa y guardados previos intactos.
- Recursos originales en `assets/char/` y ZIPs históricos `EmoShiftTravel_v13.28.zip` / `v13.29.zip` conservados intactos.
- Build de producción `./build` y paquete itch.io `dist/emo-shift-travel-itchio.zip` (`436` archivos, `31.20 MB`, `index.html` en raíz exacta) regenerados desde la raíz.
