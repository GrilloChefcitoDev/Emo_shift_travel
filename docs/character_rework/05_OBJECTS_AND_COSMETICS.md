# OBJETOS, VESTUARIO Y COSMÉTICOS REDISEÑADOS DE NARA

**Recursos de producción generados:**
- Accesorios equipables (`assets/char/nara_v2/accessories/`): `cap.png`, `beanie.png`, `flower.png`, `crown.png`, `halo.png`, `backpack.png` (`6` PNG).
- Objetos de gameplay en mano (`assets/char/nara_v2/objects/`): `cassette.png`, `potion.png`, `shield.png`, `lantern.png`, `note.png` (`5` PNG).
- Iconos unificados `32 × 32` para Tienda / Inventario / Guardarropa (`assets/char/nara_v2/icons/`): `11` PNG idénticos al arte equipado en el mundo.
- Retrato pixel-art `96 × 96` (`assets/char/nara_v2/nara_portrait.png`).

## 1. Inventario de accesorios equipables y reglas de anclaje
| ID | Nombre en UI | Anclaje | Capa | Tamaño equipado | Offset fino | Compatibilidad |
|---|---|---|---|---|---|---|
| `cap` | Gorra del andén | `head` | `over_head` | `22 × 14 px` | `(+1, +3)` | Sigue `head.rot`; no tapa ojos |
| `beanie` | Gorro de lana | `head` | `over_head` | `20 × 15 px` | `(-1, +3)` | Abraza la coronilla y sigue inclinaciones |
| `flower` | Flor | `head` | `over_head` | `12 × 12 px` | `(-5, +4)` | Se ubica en mechón lateral/trasero, despejando el rostro |
| `crown` | Corona | `head` | `over_head` | `17 × 12 px` | `(0, +2)` | Centrada en la coronilla |
| `halo` | Aureola | `head` | `over_head` | `22 × 9 px` | `(0, -5)` | Flotación vertical suave con seno, sin clipping con capucha |
| `backpack` | Mochila de viaje | `back` | `behind_body` | `16 × 19 px` | `(+3, 0)` | Detrás del brazo/abrigo, abrazando la espalda |

## 2. Objetos sostenidos en mano (`handFront` · capa `in_hand`)
| ID | Uso en el juego real | Activación automática | Icono en Tienda/Inventario |
|---|---|---|---|
| `cassette` | Walkman / cinta de Tomás | Durante `talk` / cinemáticas + selector en Personalización | `icons/cassette.png` |
| `potion` | Frasco curativo aguamarina | Breve animación en mano (`55` frames) al usar poción (`useConsumable`) | `icons/potion.png` |
| `shield` | Escudo Aegis latón y cristal | Visible en mano de guardia mientras `Game.inventory.shield > 0` | `icons/shield.png` |
| `lantern` | Farol de estación | Previsualizable en Personalización / Dev Inspector y zonas oscuras | `icons/lantern.png` |
| `note` | Nota de memoria doblada | Durante `interact` al inspeccionar notas o carteles | `icons/note.png` |

## 3. Atuendos con silueta y detalles reales (`8` prendas) + Bufandas (`7` estilos)
Cada atuendo aplica una rampa 4-tonos con *hue shifting* **más** geometría/detalles estructurales en `NaraRework._drawOutfitSilhouetteDetails()`:
- `standard`: abrigo de tránsito pizarra-verde azulado maestro.
- `longcoat`: abrigo largo nocturno con faldón trasero alargado y botones de latón.
- `shortjacket`: chaqueta bomber corta terracota con ribete elástico crema.
- `vest`: chaleco vintage verde oliva con mangas crema remangadas.
- `hoodie`: buzo del andén con **capucha real plegada en la nuca** y cordones crema.
- `berry`: vestido baya carmesí con lazo en cintura y vuelo plisado.
- `station`: uniforme de estación con **charreteras doradas y doble fila de botones**.
- `starnight`: abrigo índigo astral con estrellas doradas y ribete iluminado.

## 4. Compatibilidad de guardado
- Se añadió la categoría `back` (`none` / `backpack`) a `WARDROBE`, `Game.accessory` y `Game.unlockedAccessories` con fallback seguro en `js/06_game_state.js`: los guardados antiguos `v1..v11` migran sin pérdida de progreso.
