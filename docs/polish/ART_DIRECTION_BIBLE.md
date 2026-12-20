# BIBLIA DE DIRECCIÓN ARTÍSTICA — ESTÉTICA RETROFUTURISTA ANALÓGICO-LIMINAL

## 1. Principio rector
**Todo el juego pertenece a una sola cultura visual pixel art retrofuturista, analógica y liminal.**  
El Menú Principal, el HUD, el Mapa de Campaña, los escenarios, las tiendas, el inventario, las notas de memoria, Nara, los NPC, los 10 enemigos, los 4 jefes y las cinemáticas comparten:
- **Contorno unificado:** tinta pizarra oscura (`#111520` / `#141824`), nunca negro puro plano sin matiz ni bordes borrosos.
- **Dirección de luz constante:** luz clave cálida superior-izquierda (`ámbar/crema #f0d79a`) y sombra fría inferior-derecha (`azul pizarra #1c2838`).
- **Escala pixel art estricta:** resolución lógica `960 × 540`, tiles `28 × 28 px`, sprites de personaje en rejilla `32 × 36` (Nara) y `28 × 36` (NPC), iconos de UI en `16 × 16` escalados a `32 × 32` (`imageSmoothingEnabled = false`).
- **Lenguaje material compartido:** latón envejecido (`#c9a45c`), acero azulado de estación (`#2b3b4c`), papel crema de archivo (`#efe2c4`), cinta magnética oscura (`#1d222b`), vidrio templado y faroles cálidos.

---

## 2. Paleta maestra y armonización regional
| Rol | Hex base | Luz | Sombra | Uso transversal |
|---|---|---|---|---|
| **Pizarra del Andén** | `#16202b` | `#263647` | `#0c1118` | Marcos de UI, paneles, vigas, arquitectura base |
| **Latón Analógico** | `#c9a45c` | `#f0d79a` | `#7d6130` | Bordes activos, relojes, tornillos, insignias, señalética |
| **Papel de Memoria** | `#e8dac0` | `#fbf3e4` | `#b5a284` | Notas del mapa, texto legible, cartas y archivos |
| **Ira (Brasa)** | `#d9644a` | `#f4977a` | `#7d3024` | Emoción 1, dash ofensivo, barreras, sellos de ruptura |
| **Calma (Marea)** | `#5fa89f` | `#9be0d6` | `#2e5c57` | Emoción 2, agua, vapor, refugios serenos |
| **Miedo (Voltaje)** | `#8f7ec4` | `#c8baf2` | `#4a3e73` | Emoción 3, plataformas fantasma, archivos nocturnos |
| **Alegría (Brisa)** | `#ccb664` | `#f5e59d` | `#7a6830` | Emoción 4, doble salto, jardines altos y cometas |

### Armonización entre regiones
Cada Acto conserva su atmósfera (Brasa, Marea, Voltaje, Brisa, Umbral), pero **todas las regiones** incorporan los mismos postes de señalética analógica, bancas de estación con ribete de latón, paneles de destino con tipografía `Silkscreen` y notas de papel pixel art, evitando cualquier choque entre "menú futurista" y "escenario antiguo".

---

## 3. Reglas de iconografía, tipografía y UI
- **Tipografía única:** `Silkscreen` (`Regular` y `Bold`) con alto contraste (`>= 4.5:1`).
- **Cero iconos Unicode genéricos ni figuras geométricas planas:**
  - En el Mapa y en el Mundo: **familia de 4 sprites pixel-art de notas/papeles** (`note_common`, `note_folded`, `note_torn`, `note_sealed`).
  - En Tiendas e Inventario: **iconos pixel-art 16×16 → 32×32** desde `js/42_pixel_art_pack.js` (frasco de tinta/poción, escudo prismático, corazón de latón, casete de mejora, prendas en miniatura).
- **Correcto vs Incorrecto:**
  - **Correcto:** silueta clara, contorno `#141824`, sombreado en 3 valores, pivote estable al suelo (`footY`), accesorios anclados al hueso virtual de cada pose.
  - **Incorrecto:** triángulos o diamantes geométricos planos, sprites externos de otro estilo sin contorno común, iconos Unicode (`⚗`, `◊`, `◆`), accesorios flotando a una altura fija.
