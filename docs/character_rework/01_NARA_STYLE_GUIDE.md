# GUÍA DE ESTILO DEFINITIVA DE NARA — TERRARIA × VOXEL 2D ANALÓGICO-LIMINAL

## 1. Dirección visual: Terraria Detail × 2D-Voxel Faceted Volume
El estilo de Nara combina dos lenguajes en un equilibrio propio para **EMO-SHIFT TRAVEL**:
1. **Riqueza de materiales y personalidad tipo Terraria:**
   - Rampas de color de **4 niveles con desplazamiento tonal (*hue shifting*)**: luces desplazadas hacia ámbar cálido, sombras desplazadas hacia índigo/pizarra frío.
   - Textura selectiva limpia en cabello (mechones definidos), tela tejida (bufanda y abrigo), cuero (botas y correa de bolso) y latón (botones, hebilla y detalles del casete).
   - Rostro expresivo y legible incluso a `1×` en gameplay (`960 × 540`): ojos con brillo especular blanco, pestaña superior definida, iris sombreado, cejas móviles y boca en gestos de diálogo/emoción.
2. **Lectura de volumen facetado 2D-Voxel (moderada, orgánica):**
   - Luz direccional constante desde **arriba-frente-izquierda** (`L = normalize(-0.42, -0.82, 0.39)`).
   - Cada volumen (cabeza, mechones, hombros, solapas, mangas, botas, gorros y objetos) diferencia claramente **plano superior (bisel iluminado)**, **plano frontal (tono medio rico)** y **plano lateral/inferior (sombra profunda + oclusión ambiental)**, logrando sensación tridimensional sin convertir a Nara en cubos rígidos.
3. **Contorno consciente de profundidad:**
   - Silueta exterior: carbón profundo `#141824` (o tinte oscuro del material en zonas muy iluminadas).
   - Costuras internas (brazo delantero sobre torso, pierna delantera sobre trasera, cuello sobre abrigo): línea de sombra intermedia para máxima legibilidad en movimiento.

## 2. Escala, resolución y reglas de píxel
| Regla | Especificación |
|---|---|
| Celda de spritesheet | `64 × 64` px uniformes (cero recortes, cero padding irregular) |
| Origen raíz (`root`) | `(32, 58)` en coordenadas de celda — centro horizontal exacto y línea de pies fija |
| Altura de Nara de pie | `46` px dentro de la celda (y=`12..58`) |
| Altura de Nara agachada | `31` px dentro de la celda (y=`27..58`) |
| Escala gameplay | `0.85×` (`39 px` visual de pie / `26 px` agachada vs tile `28 px` y hitbox `18 × 26`) |
| Escala personalización | `2.65×` (nitidez total de rostro, tela, capas y accesorios) |
| Escala cinemáticas | `2.05×` (proporción natural junto a Proyección de Tomás) |
| Filtrado | `imageSmoothingEnabled = false` + coordenadas redondeadas (`Math.round`) |
| Densidad de píxel de objetos | **Idéntica (`1:1`) a la de Nara** en `64 × 64` — cero mezcla de escalas |

## 3. Paletas maestras (con *hue shifting* por emoción)
| Material | Luz (top facet) | Base (front facet) | Sombra (side facet) | Profundo / línea |
|---|---|---|---|---|
| Piel (rostro/manos) | `#fce3c4` | `#f0c49a` | `#d2946d` | `#8f5742` |
| Cabello — **Ira** | `#e88b5a` | `#c75a3c` | `#8e362c` | `#4d1d22` |
| Cabello — **Calma** | `#8ec4cc` | `#5793a3` | `#356275` | `#1e3a4c` |
| Cabello — **Miedo** | `#b8a6d6` | `#8470a8` | `#564778` | `#2f2647` |
| Cabello — **Alegría** | `#c5d47a` | `#8da652` | `#5c7338` | `#334224` |
| Abrigo base (tránsito) | `#536f82` | `#385063` | `#253747` | `#16202c` |
| Túnica interior crema | `#f5ead4` | `#dfd0b4` | `#b8a68a` | `#7a6b58` |
| Latón / botones / casete | `#f7e2a0` | `#d8b25c` | `#9e7834` | `#5c411c` |
| Pantalón pizarra | `#474e5e` | `#313745` | `#212531` | `#141722` |
| Botas de cuero | `#8c563c` | `#663b2a` | `#45251d` | `#261414` |
| Suela de bota | `#b8afa0` | `#8c8376` | `#5e574e` | `#2e2a28` |

## 4. Qué se prohíbe explícitamente
- Cero recolores planos sobre una silueta fija: cada uno de los 8 atuendos cambia geometría/corte (capucha, faldón largo, chaleco con mangas remangadas, chaqueta bomber corta, vestido plisado, uniforme con charreteras, capa corta estrellada).
- Cero `fillRect` superpuestos desconectados (se reemplazan los viejos triángulos de `drawNaraHairOverlay` y cuadrados sueltos de `p.scarf`).
- Cero accesorios dibujados fuera del transform de `squash/stretch/tilt` y fuera de los anclajes por frame.
