# ARQUITECTURA TÉCNICA — EMO-SHIFT TRAVEL

## 1. Stack y decisión técnica
- **Tecnología:** HTML5, CSS3, JavaScript modular sin transpilación ni dependencias externas en runtime (`Canvas 2D` a `960 × 540`, `imageSmoothingEnabled = false`).
- **Por qué se conservó HTML5 Canvas 2D sin bundlers pesados:**
  - Carga instantánea y tamaño ligero para **itch.io** y **Vercel**.
  - Cero riesgo de ruptura de `51` módulos existentes, spritesheets PNG, audio WebAudio/HTML5 y guardado `localStorage`.
  - Totalmente reproducible mediante Node.js estándar (`scripts/sync-build.mjs` y `scripts/package-itch.mjs`).

---

## 2. Orden de carga de módulos (`index.html`)
1. **Configuración, audio y controles:** `01_config.js` → `02_audio.js` → `03_controls.js` → `04_palettes.js`
2. **Datos visuales y sprites:** `05_nara_data.js` → `05_world_data.js` → `05c2_sprite_engine.js` → `05c3_nara_png.js` → `05c4_enemy_png.js` → `05c5_shadow_brother.js` → `05c_asset_sprites.js` → `05_sprites.js`
3. **Niveles y estado persistente (`SAVE_VERSION = 10`):** `05_levels.js` → `06_game_state.js`
4. **Simulación, física, mundo y render:** `07_player.js` → `08_tiles.js` → `09_world_art.js` → `10_boss.js` → `11_particles.js` → `12_camera.js` → `13_ui_helpers.js` → `14_render.js` → `15_level_manager.js`
5. **Cinemáticas, entrada y bucle fijo (`60 Hz`):** `16_cinematics.js` → `18_input.js` → `19_game_loop.js`
6. **Pantallas y UI:** `20_screens.js` → `21_options.js` → `22_controls_remap.js` → `23_customize.js` → `24_achievements.js` → `25_upgrades.js` → `26_multiplayer.js` → `37_online_multiplayer.js` → `27_ui_wireup.js`
7. **Sistemas narrativos, bestiario, lore y pulido:** `29_shop.js` → `30_memory_cinematics.js` → `32_brother_npc.js` → `33_inventory.js` → `34_boss_intro_cinematics.js` → `35_boss_sprites.js` → `38_boss_animations.js` → `36_enemy_sprites.js` → `37_bestiary.js` → `38_lore_fragments.js` → `40_game_feel.js` → **`41_narrative_choices.js`** → `28_boot.js`

---

## 3. Simulación fija y estabilidad
- `js/19_game_loop.js` acumula delta acotado (`<= 100 ms`) y ejecuta pasos fijos de `1/60 s`, manteniendo física idéntica a 60 Hz, 120 Hz o 144 Hz.
- Enemigos (`updateEnemies`), proyectiles (`Game.enemyProjectiles`), jefes (`updateBoss`) y válvulas se actualizan **una sola vez por tick** fuera del bucle `P1/P2`, evitando doble simulación en Co-op local.
- En `blur` / `visibilitychange`, `28_boot.js` limpia teclas activas para impedir movimiento atascado.

---

## 4. Guardado versionado (`SAVE_VERSION = 10` en `js/06_game_state.js`)
- Clave principal: `emoShift_v9_save`.
- **Migración sin pérdida:** acepta blobs desde `v1` hasta `v10` y fallback a claves legacy `emoShift_v3_*`.
- **Campos persistidos en v10:** `settings` (incluye `textSpeed`), `unlockedLevels`, `completedLevels`, `keepsakesFound`, `accessory`, `unlockedAccessories`, `upgrades`, `inventory`, `memoryPoints`, `achievements`, `unlockedMemories`, `brotherTalked`, `bossIntroSeen`, `bestTimes`, `stats` (incluye `endingsSeen`), `bestiaryData`, `loreFragmentsData`, **`decisions`**, **`dialogueLog`**, **`soulsMet`**, **`hospitalInterludesSeen`**.
