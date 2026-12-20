# FASE 0 — AUDITORÍA VISUAL Y TÉCNICA DE NARA Y SU SISTEMA DE OBJETOS

**Fecha:** 2026-12-20  
**Alcance:** Arte de Nara, animaciones, renderizado, sistema de anclajes/capas, cosméticos, objetos equipados/sostenidos y vistas en gameplay, personalización, inventario, tienda y cinemáticas.  
**Respaldo recuperable creado:** `C:\Users\jeiro\.gemini\antigravity\brain\3ecd71fa-1ac4-4d61-85f5-10c2ff89d2b2\scratch\backup_pre_nara_rework_v4\` (`80` archivos completos de `assets/char/*`, `js/*` relacionados, `index.html` y `css/styles.css`, sin tocar los recursos originales ni ZIP históricos).  
**Capturas "Antes" archivadas:** `docs/character_rework/screenshots/before/` (`02_L1_refugio_nara_notas.png`, `03_personalizar_nara_capas.png`, `05_cinematica_proyeccion_tomas.png`).

---

## 1. Métricas reales del motor actual (verificadas en código)
| Parámetro | Valor actual | Fuente |
|---|---|---|
| Resolución lógica del Canvas | `960 × 540` px | `js/01_config.js` (`CFG.VIEW_W`, `CFG.VIEW_H`) |
| Tamaño de tile del mundo | `28 × 28` px | `js/01_config.js` (`CFG.TILE = 28`) |
| Hitbox física de pie (INTOCABLE) | `18 × 26` px | `js/07_player.js`, `js/05c2_sprite_engine.js` (`NARA_HITBOX_W/H`) |
| Hitbox física agachada (INTOCABLE) | `18 × 16` px | `js/01_config.js` (`CFG.CROUCH_H = 16`) |
| Celda PNG actual de Nara | `48 × 48` px (personaje útil ~`16 × 28` px) | `assets/char/{idle,run,jump}_{east,west}_*.png` |
| Escala actual en gameplay | `1.15×` (~`32 px` altura visual útil) | `js/05c3_nara_png.js` (`drawScale = 1.15`, `baseline = 38`) |
| Escala en Personalización | `3.2×` sobre canvas de vista previa | `js/23_customize.js` (`updateCustomPreview`) |
| Escala en Cinemáticas | `2.5×` | `js/16_cinematics.js` (`drawCinemaPortrait`) |
| NPCs y Jefes vecinos | NPCs `48 × 48` (`footY=46`), Jefes `48 × 48` a `96 × 96` | `assets/char/npcs/`, `assets/bosses/` |

---

## 2. Problemas críticos diagnosticados con evidencia en código y capturas

### A. Nivel de detalle y volumen insuficientes en Nara
1. **Resolución útil minúscula:** Aunque los PNG de `assets/char/` miden `48 × 48`, Nara ocupa solo ~`16 × 28` píxeles reales dentro de la caja. El rostro mide ~`4 × 5` píxeles (ojos de 1 px, sin expresión legible) y el cuerpo se lee como una silueta blanda con poco volumen planar.
2. **Animaciones recicladas / incompletas:** Solo existían 3 sets reales (`idle` 4 frames, `run` 8, `jump` 8). Los demás estados eran copias forzadas:
   - `crouch` reciclaba `jump` frames 0..2.
   - `hurt` congelaba `jump` frame 7.
   - `dash` reciclaba `run` frame 4 con rotación simple.
   - `brake`, `turn`, `land`, `recover`, `talk`, `interact`, `victory`, `wall` no tenían frames propios.
3. **Overlays procedurales toscos en `js/14_render.js`:**
   - `drawNaraHairOverlay()` (L1753–1850) pintaba triángulos/barras `fillRect` gigantes sobre la cabeza al cambiar emoción.
   - `p.scarf` (L1964–1975) dibujaba cuadraditos `fillRect` sueltos detrás del cuello.
   - `drawTomasMemory()` (L1861–1917) pintaba 3 rectángulos violetas planos.

### B. Sistema de anclajes y capas roto (causa exacta de objetos desplazados/flotando)
1. **Transformación desincronizada (`js/43_nara_rework.js` L124–131):** `NARA_PNG._origTryDraw` aplicaba `squash`, `stretch`, `tilt`, `frameHOffsets` y `hitH = (state==='crouch' ? 16 : 26)` dentro de su `ctx.save()...ctx.restore()`, pero `drawAccessoryPNG()` dibujaba el gorro **DESPUÉS de `ctx.restore()`**, usando un `footY = y + 26 * scale` fijo (10 px desplazado al agacharse), sin rotación, sin squash/stretch y sin seguimiento por frame!
2. **Escala de píxel mezclada:** Los accesorios en `assets/char/accessories/` (`24 × 20`, `20 × 20`, `28 × 16`) se dibujaban escalados a `19 × 15` sobre un sprite cuya densidad de píxel era distinta → la gorra en `03_personalizar_nara_capas.png` se veía sobredimensionada, flotando hacia adelante y con píxeles de distinto grosor que Nara.
3. **Sin arquitectura de origen raíz + huesos + capas:** No existían puntos de anclaje declarados para `root`, `feet`, `pelvis`, `torso`, `neck`, `head`, `handBack`, `handFront`, `back` y `waist`, ni separación real de capas detrás/delante del cuerpo.

### C. Vestuario, cosméticos y objetos fuera de estilo o meros recolores
1. **Atuendos (`WARDROBE.outfit`, 8 ítems) eran solo recolor RGB heurístico** (`05c3_nara_png.js` L180): `longcoat`, `shortjacket`, `vest`, `hoodie`, `berry`, `station` y `starnight` tenían exactamente la misma silueta (sin capucha en el buzo, sin faldón en el abrigo largo, sin cuello/charreteras en el uniforme).
2. **Objetos de gameplay sin representación física sobre Nara:** La mochila/bolso de viaje, la cinta/walkman al interactuar o hablar, el escudo activo (`Game.inventory.shield > 0`), el frasco de poción al curarse y el farol de tránsito no existían como objetos acoplados al cuerpo/manos de Nara.
3. **Iconos de Tienda/Inventario genéricos (`js/29_shop.js`, `js/42_pixel_art_pack.js`):** Todos los gorros compartían un único icono genérico `cosmetic_hat`, todos los atuendos usaban `cosmetic_coat` y todas las bufandas `cosmetic_scarf` sin reflejar la prenda concreta.

---

## 3. Decisión técnica para la reconstrucción
- **Celda maestra unificada:** `64 × 64` px con línea de suelo fija (`footY = 58`, `rootX = 32`), altura de Nara de pie = `46 px` (`~2.5×` más detalle por región anatómica que el sprite anterior).
- **Escala en gameplay:** `drawScale = 0.85` → Nara mide **`39 px` de alto en pantalla** (`1.39×` tile de 28 px; agachada `24 px`, pasa holgada por túneles de 28 px), con *pixel snapping* entero (`Math.round`) y `imageSmoothingEnabled = false`.
- **Hitbox física intacta:** `18 × 26` (pie) y `18 × 16` (agachada) — **0 cambios en colisiones o físicas**.
- **Pipeline reproducible:** Compilador de spritesheets pixel-art facetado 2D-Voxel × Terraria (`tools/build_nara_v2.mjs`) que genera spritesheets PNG reales (`assets/char/nara_v2/*.png`) + metadatos de frames, capas y anclajes por frame (`assets/char/nara_v2/nara_atlas.json`) + visor de desarrollo interactivo (`tools/nara_preview.html`).
