# EMO-SHIFT TRAVEL — Inventario de Arte, Optimización de Build y Licencias (Prompt 10)

**Etapa:** Prompt 10 — Dirección de arte, depuración de recursos en `./build` e inventario legal  
**Fecha:** 2026-12-19  
**Política aplicada:** `DP-05` Opción B (conservadora y no destructiva): todos los archivos fuente de la raíz y `EmoShiftTravel_v13.28.zip` permanecen intactos; [scripts/sync-build.mjs](file:///c:/Users/jeiro/Documents/Carpincho%20Emo%20shift/Emo_shift_travel/scripts/sync-build.mjs) excluye únicamente de `./build` los recursos verificados como no cargados en runtime.

---

## 1. Inventario completo de `assets/` (`441` archivos · `38.55 MB`)

| Carpeta | Archivos | Tamaño | Cargado en runtime | Estado en `./build` | Módulo(s) consumidor(es) |
|---|---:|---:|---|---|---|
| `assets/musica/` | 9 MP3 | 28.35 MB | **Sí** | **Incluido** | `js/02_audio.js` (`menu, ira, calma, miedo, alegria, secreto, boss, finalboss, ending`) |
| `assets/bosses/` | 156 | 219.2 KB | **Sí** | **Incluido** | `js/38_boss_animations.js` |
| `assets/enemies/` | 100 PNG | 60.7 KB | **Sí** | **Incluido** | `js/05c4_enemy_png.js` |
| `assets/char/` | 46 PNG | 47.8 KB | **Sí** | **Incluido** | `js/05c3_nara_png.js`, `js/32_brother_npc.js` |
| `assets/ui/` | 9 | 1.32 MB | **Sí** | **Incluido** | `index.html` (`logo.png`), `js/15_level_manager.js` (`hearts/heart-*.svg`) |
| `assets/logos/` | 5 PNG | 1.70 MB | **Sí** | **Incluido** | `index.html`, `site.webmanifest` |
| `assets/fonts/` | 4 | 66.1 KB | **Sí** | **Incluido** | `css/styles.css` (`Silkscreen-Regular/Bold.ttf` + `OFL-Silkscreen.txt`) |
| `assets/music/` | 2 MP3 | 4.30 MB | **No (duplicado)** | **Excluido de `./build`** | Duplicado exacto de `assets/musica/calma.mp3` y `menu.mp3`. |
| `assets/promo/` | 3 PNG | 2.18 MB | **No** | **Excluido de `./build`** | Keyart de prensa / marketing. |
| `assets/screenshots/` | 21 PNG | 646.8 KB | **No** | **Excluido de `./build`** | Capturas de desarrollo anteriores. |
| `assets/palettes/` | 9 PNG | 463.7 KB | **No** | **Excluido de `./build`** | Referencias de paleta para desarrollo. |
| `assets/icons/` | 19 SVG | 91.5 KB | **No** | **Excluido de `./build`** | Iconografía de reserva no enlazada. |
| `assets/characters/` | 6 PNG | 13.7 KB | **No** | **Excluido de `./build`** | Hojas fuente ya troceadas en `assets/char/` y `assets/bosses/`. |
| `assets/sprites/` | 23 PNG | 11.1 KB | **No** | **Excluido de `./build`** | Objetos duplicados (el juego usa `05_world_data.js` RLE). |
| `assets/objects/` | 29 PNG | 6.8 KB | **No** | **Excluido de `./build`** | Objetos sueltos (sustituidos por `05_world_data.js` RLE). |

**Ahorro en publicación (`./build`):** ~**`7.7 MB`** menos descargados en GitHub Pages (`112` archivos no-runtime + `3` scripts no cargados excluidos sin generar un solo HTTP 404).

---

## 2. Identidad artística por región (verificada en `js/09_world_art.js` y `js/04_palettes.js`)
- **Tramo I (Andén y Vías):** tonos pizarra cálidos con acentos terracota y faroles ámbar (`WORLD_SCENE_PALETTE[1]`).
- **Tramo II (Marea y Control):** azules minerales y verdosos húmedos con reflejos en agua `W` (`WORLD_SCENE_PALETTE[2]`).
- **Tramo III (Archivo y Espejos):** índigos y lavandas apagados con contraste alto para plataformas `H` (`WORLD_SCENE_PALETTE[3]`).
- **Tramo IV (Vientos y Cumbre):** ocres y verdes bosque sobrios con partículas de viento ascendente `^` (`WORLD_SCENE_PALETTE[4]`).
- **Tramo V / Secretos:** nocturno profundo de estación con foco en siluetas y claridad figura/fondo (`WORLD_SCENE_PALETTE[5]`).

---

## 3. Lista de verificación legal y de licencias antes de distribución comercial
1. **Tipografía `Silkscreen`:** licencia `OFL-Silkscreen.txt` incluida en `assets/fonts/` (conforme).
2. **Recursos externos de `itch.io`:** completar en `CREDITS` / `README.md` la tabla de autoría y licencia (CC0 / CC-BY / comercial) para cualquier sprite o pista derivada de terceros antes de publicación pública en plataformas externas.
3. **Marca `Clarity` (`index.html` L48–49 y L240–241):** conservada sin borrar activos del autor (`assets/logos/`); si se desea retirarla o acreditarla junto a **Grillo Studio**, basta editar esas dos líneas en `index.html` y ejecutar `npm run build:web`.
