# ARTE UNIFICADO DE ENEMIGOS Y BOSSES

**Módulos:** `js/36_enemy_sprites.js`, `js/38_boss_animations.js`, `js/44_boss_and_npc_rework.js`, `js/14_render.js`.

## 1. Los 4 Bosses (estándar visual + retratos `96×96`)
- **Eco Menor (`L3`):** bucle `idle`, `attack`, `hurt`, `death` en `assets/bosses/eco-menor/` + retrato `assets/portraits/boss_menor.png`.
- **Guardián del Silencio (`L6`):** animaciones PNG reales `assets/bosses/guardian/` + retrato `assets/portraits/boss_guardian.png`.
- **Espejo Roto (`L9`):** sprite pixel-art `96 × 96` dedicado `assets/bosses/espejo/espejo_roto.png` con levitación, inclinación de ataque y flash `source-atop` + retrato `assets/portraits/boss_espejo.png`.
- **La Voz Original (`L12`):** animaciones PNG reales `assets/bosses/la-voz-original/` + retrato `assets/portraits/boss_final.png`.
- Se mantienen intactos HP, hitboxes, fases, telegrafías y patrones de combate (`js/10_boss.js`).

## 2. Los 10 Enemigos comunes
Las 8 especies originales (`brasita`, `gotita`, `voltio`, `petalo`, `ferrus`, `hueso`, `ratico`, `farolin`) y las 2 variantes adicionales (`centella`, `centinela`) mantienen lectura inmediata de peligro sobre los nuevos tiles biselados y el fondo índigo-pizarra armonizado, con contornos oscuros `#141824` y telegrafías legibles sin halos borrosos.
