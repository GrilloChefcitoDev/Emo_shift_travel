# SISTEMA UNIFICADO DE ANCLAJES, ORIGEN RAÍZ Y CAPAS — NARA v2

**Implementación:** `js/43_nara_rework.js` + `js/43a_nara_atlas.js` (`assets/char/nara_v2/nara_atlas.json`)  
**Herramienta interna de verificación:** `tools/nara_preview.html` (excluida de `./build` y del ZIP de itch.io).

## 1. Separación estricta Física vs. Visual
| Concepto | Valor / Regla | Responsable |
|---|---|---|
| Caja de colisión (de pie) | `18 × 26 px` (`Player.w`, `Player.h`) | `js/07_player.js` (intocable) |
| Caja de colisión (agachada) | `18 × 16 px` (`CFG.CROUCH_H = 16`) | `js/07_player.js` (intocable) |
| Origen raíz visual (`root`) | `(32, 58)` en celda `64 × 64` | `NaraRework.draw()` |
| Proyección al mundo | `cx = round(x + hitW * scale / 2)`, `footY = round(y + hitH * scale)` | `NaraRework.draw()` |
| Simetría Este / Oeste | `if (facing < 0) ctx.scale(-1, 1)` sobre `root` | 100 % simétrico en todas las piezas |

## 2. Transformación raíz única (solución definitiva al problema de objetos flotantes)
Antes, los accesorios se dibujaban **fuera** del bloque `ctx.save()...ctx.restore()` de `NARA_PNG`, usando `hitH = 26` fijo incluso al agacharse y sin seguir `squash/stretch/tilt`.  
Ahora, **todas las capas se dibujan dentro de UNA ÚNICA transformación raíz** anclada en `(cx, footY)` en coordenadas exactas de la celda `64 × 64`:
```
ctx.translate(cx, footY)
  → tilt / squash / stretch (si aplica)
  → mirror X si facing < 0
  → scale(drawScale * scale)
  → translate(-root.x, -root.y)
```
Resultado: al correr, saltar, aterrizar, agacharse, girar o recibir daño, **todo accesorio u objeto permanece físicamente unido a su articulación con 0 px de deriva**.

## 3. Los 10 anclajes exportados por frame (`nara_atlas.json`)
Detectados automáticamente píxel a píxel sobre cada uno de los `27` frames horneados:
- `root`, `feet` — base fija de suelo `(32, 58)`.
- `pelvis`, `waist` — centro de cadera y estuche lateral.
- `torso` — pecho (detalles de atuendo y pulso).
- `back` — espalda con rotación (mochila de viaje).
- `neck` — cuello/bufanda (estela de emoción y capucha de buzo).
- `head` — coronilla con rotación por pose (gorra, gorro de lana, flor, corona, aureola).
- `handBack`, `handFront` — manos realistas (casete, poción, escudo, farol, nota).

## 4. Orden de capas (`Layer Stack`)
1. **Capa 0 (`behind_body`):** Accesorios de espalda (`backpack`) en `anchors.back`.
2. **Capa 1 (`body_outfit`):** Frame `64 × 64` de Nara con tinte 4-tonos de emoción, bufanda y geometría estructural del atuendo equipado.
3. **Capa 2 (`hit_flash`):** Destello nítido pixel-art `source-atop` (sustituye al viejo `ctx.filter` borroso).
4. **Capa 3 (`in_hand`):** Objeto sostenido (`cassette`, `potion`, `shield`, `lantern`, `note`) en `anchors.handFront`.
5. **Capa 4 (`over_head`):** Accesorio de cabeza (`cap`, `beanie`, `flower`, `crown`, `halo`) en `anchors.head` con rotación `head.rot`.
6. **Capa Debug (opcional):** Línea de suelo, hitbox y cruces de anclajes en `tools/nara_preview.html`.
