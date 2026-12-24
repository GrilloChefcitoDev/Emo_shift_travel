# Changelog — Rework de Mochila e Implementos (v3.4)

## Archivos creados / actualizados
- `tools/rebuild_nara_equipment.mjs` — generador reproducible pixel-art de mochila 3/4, gorro de lana, casete, farol e iconos 32×32.
- `assets/char/nara_v2/accessories/backpack.png` (`12×17`) + `icons/backpack.png` (`32×32`).
- `assets/char/nara_v2/accessories/beanie.png` (`18×12`) + `icons/beanie.png` (`32×32`).
- `assets/char/nara_v2/objects/cassette.png` (`9×7`) + `icons/cassette.png` (`32×32`).
- `assets/char/nara_v2/objects/lantern.png` (`10×13`) + `icons/lantern.png` (`32×32`).
- `js/43_nara_rework.js` — perfiles centralizados `EQUIPMENT_PROFILES`, capa intercalada `over_torso` (`_drawBackpackStrap`), movimiento secundario con peso (`_getBackpackMotion`), cache-busting `?v=3.4`.
- `docs/equipment_rework/*` — documentación completa y capturas antes/después.
- `./build` y `dist/emo-shift-travel-itchio.zip` — regenerados desde la raíz.
