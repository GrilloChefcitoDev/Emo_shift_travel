# HOJA DE PERSONAJE — NARA (REDISEÑO PIXEL ART MULTICAPA)

**Módulo de implementación:** `js/43_nara_rework.js` (conectado transparentemente a `drawNara()` en gameplay, vista previa de Personalización, cinemáticas y retratos).

---

## 1. Proporciones, silueta e identidad
- **Rejilla lógica:** `32 × 36` píxeles (escala visual `1.25×` → `40 × 45 px` sobre hitbox físico intacto de `18 × 26 px`, anclado estrictamente a `footY = y + h`).
- **Silueta reconocible:** cabeza expresiva de proporción indie clásica (`11 × 10 px`) con flequillo asimétrico y melena en capas que responde a la emoción activa; cuello con bufanda en movimiento y correa diagonal de su reproductor de casete analógico en la cadera; chaqueta de estación con cuello alto; botas oscuras con suela de goma.
- **Rostro y expresiones:** ojos de 2 px con parpadeo periódico en `idle`, ceño concentrado en `dash`/`ira`, mirada serena en `calma`, ojos abiertos en `miedo`/`hurt`, expresión cálida en `alegria`/`victory` y boca articulada en `talk`.

---

## 2. Las 16 animaciones dedicadas (sin reutilización forzada)
| Estado | Frames | Descripción visual |
|---|---|---|
| `idle` | 4 | Respiración suave (1 px torso), parpadeo periódico y vaivén de bufanda |
| `walk` | 6 | Paso relajado con balanceo alterno de brazos y cola de bufanda |
| `run` | 8 | Inclinación hacia adelante, zancada amplia, cabello y bufanda al viento |
| `brake` | 2 | Talón adelantado frenando, inclinación atrás, flequillo hacia adelante |
| `turn` | 2 | Giro compacto de torso y bufanda cruzando |
| `jump` / `ascend` | 3 | Impulso elástico con rodilla delantera recogida |
| `djump` | 3 | Impulso alegre con brazos abiertos y estela de Alegría |
| `fall` | 3 | Abrigo y cabello elevándose suavemente hacia arriba |
| `land` | 2 | Compresión breve de rodillas (2 px) y rebote de bufanda |
| `dash` | 4 | Estocada horizontal baja aerodinámica con destello emocional |
| `crouch` | 3 | Postura agachada estable (`headAnchor` baja 6 px, sin flotación de gorros) |
| `hurt` | 2 | Retroceso inclinado, expresión de impacto y destello limpio |
| `recover` | 2 | Recomposición equilibrada tras golpe |
| `interact` | 3 | Mano extendida tocando notas, faroles o máquinas |
| `talk` | 4 | Gesto atento de conversación con asentimiento y boca articulada |
| `victory` / `emote` | 4 | Celebración/reacción emocional con brillo de la emoción activa |

---

## 3. Arquitectura modular de 6 capas y anclajes por frame
Cada pose calcula sus anclajes exactos en coordenadas locales del sprite (`headX/headY`, `neckX/neckY`, `torsoX/torsoY`, `tailX/tailY`, volteados limpiamente al mirar al Oeste):
1. **Capa 0 (Fondo):** Melena trasera + cola flotante de bufanda + ribete trasero del atuendo.
2. **Capa 1 (Cuerpo base):** Piernas, botas, brazo trasero, cuello y cabeza con expresión viva.
3. **Capa 2 (Atuendo modular — 8 siluetas reales):** `standard`, `longcoat`, `shortjacket`, `vest`, `hoodie`, `berry`, `station`, `starnight` — cada uno modifica largos, cuellos, botones y detalles (no solo un tinte plano).
4. **Capa 3 (Cabello frontal):** Flequillo y mechones teñidos con la rampa de 3 tonos de la emoción activa.
5. **Capa 4 (Bufanda frontal — 7 estilos):** `default`, `red`, `blue`, `green`, `gold`, `purple`, `winter` con textura pixelada y cola animada.
6. **Capa 5 (Accesorio de cabeza — 6 estilos anclados a `headX/headY`):** `none`, `cap`, `beanie`, `flower`, `crown`, `halo` (más detalle analógico de auriculares en cuello). Nunca flotan ni atraviesan el rostro en ninguna pose.
