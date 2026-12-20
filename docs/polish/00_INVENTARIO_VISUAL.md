# 00 — INVENTARIO VISUAL ACTIVO (PRE-PULIDO)

| Elemento | Archivo activo actual | Render real verificado | Acción planificada |
|---|---|---|---|
| **Logo principal** | `assets/ui/logo.png` (`1408×768`) | Menú principal (`#mainMenu`) | **Conservar intacto** |
| **Nara (protagonista)** | `js/05c3_nara_png.js` + `assets/char/*.png` | PNG 48×48 con `idle` estático y recolor RGB | **Rehacer** con motor pixel-art multicapa de 16 animaciones y anclajes por frame (`js/43_nara_rework.js`) |
| **Cosméticos de Nara** | `js/05c3_nara_png.js` + `js/23_customize.js` | Recolor + gorros básicos a Y fija | **Rehacer** con 6 capas modulares y anclajes exactos por pose/orientación |
| **4 Bosses** | `js/38_boss_animations.js` + `js/35_boss_sprites.js` | 3 GIFs externos desiguales + 1 procedural distinto | **Rehacer** los 4 jefes en un único lenguaje pixel-art analógico-liminal (`js/44_boss_and_npc_rework.js`) |
| **10 Enemigos** | `js/05c4_enemy_png.js` + `js/14_render.js` | 8 PNGs con halo + 2 pixel-art nativos (`centella`, `centinela`) | **Pulir** armonización de contornos, sombras y telemetría visual |
| **NPC del Andén** | `js/32_brother_npc.js` + `assets/char/brother/` | Mismo sprite PNG tintado para las 4 almas | **Rehacer** con sprites pixel-art propios para las 7 figuras (Proyección de Tomás, Don Aurelio, Lira, El Maquinista, Mateo, Doña Carmen, Beto) |
| **Marcadores triangulares / diamantes** | `js/38_lore_fragments.js:600-622`, `js/20_screens.js:1081`, `js/15_level_manager.js` | Diamantes grandes en mundo + triángulos SVG y `◆◇◈` en mapa | **Reemplazar** por familia pixel-art de notas/papeles (`js/42_pixel_art_pack.js`) |
| **Iconos de Tienda e Inventario** | `js/29_shop.js`, `js/33_inventory.js` | Canvas 32×32 en tienda vs símbolos Unicode (`⚗◊♡`) en inventario | **Unificar** con librería compartida de iconos pixel-art 16×16→32×32 |
| **Escenarios y fondos** | `js/08_tiles.js`, `js/09_world_art.js` | Tiles 28×28 + parallax urbano nocturno | **Conservar y enriquecer** con bancas de refugio, tablones analógicos y criaturas ambientales pacíficas |
