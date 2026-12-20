# DIRECCIÓN ARTÍSTICA PIXEL ART — EMO-SHIFT TRAVEL

## 1. Estándar técnico de pixel art
- **Resolución lógica del canvas:** `960 × 540` px (relación 16:9).
- **Tamaño de tile base:** `28 × 28` px (`CFG.TILE = 28`).
- **Suavizado desactivado:** `ctx.imageSmoothingEnabled = false` y CSS `image-rendering: pixelated` en el juego, vistas previas, retratos, menú animado y cinemáticas.
- **Anclaje y pivotes consistentes:**
  - Nara usa sprites PNG reales (`48 × 48` px, 4 direcciones × estados `idle`, `walk`, `run`, `jump`, `fall`, `dash`, `crouch`, `hurt`, `victory`) anclados a la línea de pies (`footY = y + h`).
  - Los gorros de personalización (`drawAnchoredHat` en `js/05c3_nara_png.js`) se anclan exactamente a la coronilla (`footY - 26*s`, bajando a `19*s` al agacharse) para evitar flotación.
  - Los atuendos y bufandas recoloran los píxeles de los sprites reales de Nara mediante caché offscreen pixel-a-pixel (`getEmotionImage`), conservando silueta y proporción originales.

---

## 2. Legibilidad sobre fondos complejos
- **Halo sutil de silueta en enemigos (`js/14_render.js`):** cada enemigo cuenta con un contraste detrás del cuerpo y anillos de anticipación (`telegraph`) antes de atacar, evitando que enemigos oscuros como `ratico` se pierdan sobre edificios nocturnos.
- **Iluminación de faroles (`js/09_world_art.js`):** luz circular concéntrica escalonada pixel-art (eliminando el antiguo cuadrado semitransparente de `96 × 96` px).
- **Carteles guía compactos (`drawGuidePanels`):** ancho acotado (`<= 296 px`) y radio discreto (`< 76 px`), nunca tapan a los NPC ni al escenario.
- **Nichos despejados para NPC (`applyP08LevelPolish` en `js/05_levels.js`):** alrededor de cada baldosa `'Q'` se despejan pilares `#` contiguos para que las almas del Andén queden visibles y accesibles sin quedar encerradas.

---

## 3. Paletas por emoción y por región
| Contexto | Color base | Acento | Función visual |
|---|---|---|---|
| **Ira (Brasa)** | `#e0684a` | `#ff9d6e` | Dash ofensivo, barreras `BB`, válvulas calientes |
| **Calma (Marea)** | `#6fb3a9` | `#9fe0d6` | Flotación en agua, caída suave, vapor ascendente |
| **Miedo (Voltaje)** | `#9c8ac4` | `#d2c2f2` | Plataformas ocultas `H`, detección aérea |
| **Alegría (Brisa)** | `#c9b86e` | `#f4e196` | Doble salto, corrientes, rebotes y resortes |
| **Acto 1 — Estaciones de Brasa** | `#171a24` | `#d97757` | Ladrillo nocturno, vías, trenes cálidos |
| **Acto 2 — Mareas y Depósitos** | `#0f1d27` | `#6fb3a9` | Agua profunda, tuberías, vapor |
| **Acto 3 — Red Nocturna y Espejos** | `#161224` | `#9c8ac4` | Cables de voltaje, cristales reflectantes |
| **Acto 4 — Cumbres y Jardines** | `#16201a` | `#c9b86e` | Vegetación entre rieles, corrientes de aire |
| **Acto 5 — Umbral y Raíces** | `#1b141c` | `#e2b659` | Reliquias, faroles dorados, frontera final |

---

## 4. Identidad visual de las 4 almas del Andén
- **Eco de Tomás:** aura aguamarina (`#7ec4cf`), sprite real del hermano (`assets/char/brother/`).
- **Don Aurelio:** aura ámbar relojero (`#e2b659`) + detalle dorado y etiqueta `E · DON AURELIO`.
- **Lira:** aura violeta (`#c792ea`) + insignia prismática y etiqueta `E · LIRA`.
- **El Maquinista:** aura cobre cálido (`#d97757`) + emblema de señal y etiqueta `E · EL MAQUINISTA`.

---

## 5. Integración del logo y UI
- Se conservó intacto el logo oficial del autor (`assets/ui/logo.png`, `1408 × 768`), eliminando logos duplicados de terceros (`.clarity-branding` y marca de agua en cinemáticas).
- El menú principal cuenta con un fondo canvas pixel-art animado (`#menuBgCanvas`, `480 × 270` escalado sin suavizado) con cielo estrellado, viaducto, tren iluminado en movimiento y faroles del Andén.
