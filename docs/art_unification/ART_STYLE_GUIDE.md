# BIBLIA DE ESTILO GLOBAL — EMO-SHIFT TRAVEL (ESTÁNDAR NARA v2)

## 1. Principio rector: Terraria Detail × 2D-Voxel Faceted Volume
Todo recurso visible en **EMO-SHIFT TRAVEL** debe obedecer las mismas reglas que la **Nara v2 aprobada**:
1. **Riqueza de pixel art 2D expresivo (espíritu Terraria):** rampas de 4 tonos con *hue shifting* (luces hacia ámbar/marfil cálido; sombras hacia índigo/pizarra frío), lectura clara de materiales (piedra, madera, latón, tela tejida, cuero, cristal, follaje) y siluetas con personalidad.
2. **Volumen facetado 2D-Voxel moderado:** luz principal constante desde **arriba-frente-izquierda** (`(-0.42, -0.82, +0.39)`). Las superficies superiores muestran bisel iluminado de `1–2 px`, las frontales conservan el tono medio rico, y las caras inferiores/laterales caen en sombra fría con oclusión de contacto.
3. **Cero brillos borrosos / cero degradados suaves / cero placeholders:** todo destello, aura o reflejo se dibuja con píxeles nítidos (`imageSmoothingEnabled = false`) y destellos en cruz o rombo de `1–3 px`.

## 2. Escala y densidad de píxel unificadas
| Elemento | Celda maestra | Escala en gameplay (`960×540`) | Altura visual aproximada |
|---|---:|---:|---:|
| Tile de mundo | `28 × 28 px` | `1.00×` | `28 px` |
| **Nara v2 (referencia)** | `64 × 64 px` (`root = 32,58`) | `0.85×` | `39 px` de pie / `26 px` agachada |
| **NPCs del Andén (7)** | `64 × 64 px` (`root = 32,58`) | `0.85×` | `36–46 px` según edad/estatura (Lira menor, Tomás/adultos más altos) |
| **Enemigos comunes (10)** | `32–48 px` | `1.00×` | `18–34 px` (silueta de peligro inmediata) |
| **Bosses (4)** | `64–96 px` | `1.00–1.20×` | `56–92 px` (presencia dominante en arena) |
| **Retratos de diálogo / Diario** | `96 × 96 px` | `64–96 px` CSS (`pixelated`) | Marco biselado con remaches de latón |
| **Iconos de Tienda / Inventario** | `32 × 32 px` | `32 × 32 px` (`pixelated`) | Centrado óptico con margen de `2 px` |

## 3. Paleta Maestra Global (extraída de Nara v2)
| Rol | Luz | Base | Sombra | Profundo / Contorno |
|---|---|---|---|---|
| **Contorno universal** | — | `#253142` (costura interna) | `#18202e` | `#141824` (silueta externa) |
| **Noche / Pizarra UI y fondo** | `#3a4f66` | `#223347` | `#162231` | `#0d141d` |
| **Latón / Marcos / Señalética** | `#f7e5a8` | `#e6c273` | `#b88e44` | `#694c22` |
| **Pergamino / Texto / Notas** | `#fffaf0` | `#f5ebd6` | `#d8c8a8` | `#8f7f66` |
| **Ira (Nara Coral / Brasa)** | `#f4a384` | `#d8765c` | `#9c463b` | `#522326` |
| **Calma (Abrigo / Marea)** | `#96cfc8` | `#5fa69e` | `#35686d` | `#1c3c45` |
| **Miedo (Umbral / Voltaje)** | `#cabbe3` | `#9683bd` | `#5e4f82` | `#33294d` |
| **Alegría (Brisa / Sol)** | `#e8e096` | `#b8b863` | `#747c3e` | `#3d4526` |

## 4. Paletas regionales (5 Mundos)
1. **Mundo 1 — Estación y Barrio:** ladrillo pizarra-cálido (`#5c4a46`), piedra gris-ámbar, césped musgo, faroles de latón.
2. **Mundo 2 — Canales y Vapor:** piedra pizarra húmeda (`#3c545b`), musgo jade, agua en 3 profundidades, tuberías de cobre.
3. **Mundo 3 — Archivos y Espejos:** cantería violácea-pizarra (`#4b455c`), marcos de latón, cristal reflectante y estanterías.
4. **Mundo 4 — Azoteas y Viento:** terracota cálida (`#665446`), piedra soleada, hierba dorada, cables y veletas.
5. **Mundo 5 — Umbral y Rutas Secretas:** basalto índigo (`#3a4156`), vetas doradas tipo *kintsugi*, musgo turquesa y polvo estelar.

## 5. Qué se evita en todo el proyecto
- Cero `ctx.arc` con alpha bajo como "aura" sobre pixel art (se usan destellos pixelados `1–2 px`).
- Cero `ctx.clearRect` sobre tiles sólidos (que agujereaba el terreno).
- Cero rectángulos planos de un solo color en arquitectura, puertas, pinchos o retratos.
- Cero mezcla de ilustraciones suaves/vectoriales con sprites pixel art.
