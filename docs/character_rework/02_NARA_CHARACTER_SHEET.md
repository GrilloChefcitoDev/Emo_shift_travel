# FICHA DE PERSONAJE — NARA (PROTAGONISTA DE EMO-SHIFT TRAVEL)

**Referencia visual de concepto:** `docs/character_rework/nara_concept_sheet.png` (generada en Fase 1 como guía de silueta, proporciones y materiales).

## 1. Identidad visual y personalidad
- **Edad aparente / silueta:** Niña de ~11–12 años, proporciones estilizadas indie (`cabeza : cuerpo ≈ 1 : 2.15`), mirada atenta y postura decidida sin perder calidez juvenil.
- **Rasgos identificadores inmediatos (legibles incluso en silueta):**
  1. Cabello en capas con flequillo curvo y melena trasera dinámica en mechones escalonados (reacciona a la emoción y al movimiento).
  2. Bufanda tejida al cuello con punta flotante articulada.
  3. Abrigo de tránsito estructurado con solapa biselada, botones de latón y puños remangados.
  4. Bolso lateral de cuero a la cintura (donde lleva la cinta de Tomás y las notas del Andén).
  5. Botas acordonadas con suela clara biselada que anclan visualmente sus pasos al suelo.

## 2. Proporciones exactas dentro de la celda `64 × 64`
| Región anatómica | Rango Y (celda 64 px, reposo) | Altura (px) | Notas de volumen 2D-Voxel |
|---|---|---|---|
| Coronilla / volumen superior de cabello | `12 – 17` | `5` | Plano superior con brillo de bisel |
| Cabeza y rostro | `15 – 28` | `13` | Mejilla facetada, ojos `3×4` con catchlight blanco, ceja y boca |
| Cuello y bufanda | `28 – 32` | `4` | Envoltura tejida en 2 planos + cola trasera independiente |
| Torso y abrigo | `31 – 44` | `13` | Hombros biselados, solapa frontal, botones de latón, cinturón |
| Cadera / bolso lateral | `42 – 47` | `5` | Bolsa de casete/notas en cuero con broche de latón |
| Piernas (muslo + pantorrilla) | `44 – 53` | `9` | Articulación real en rodilla durante caminata, carrera y salto |
| Botas y suela | `52 – 58` | `6` | Suela clara de `1–2 px` apoyada exactamente en `footY = 58` |

## 3. Mapa de anclajes anatómicos (`root` en `(32, 58)`)
Cada frame del atlas exporta coordenadas `(x, y, rot)` exactas para los 10 anclajes:
1. `root` — `(32, 58)` pivote maestro de suelo (inmóvil).
2. `feet` — `(32, 58)` contacto de apoyo y polvo de pisada.
3. `pelvis` — `(32, 44)` centro de masa.
4. `waist` — `(29, 43)` cinturón y estuche de casete / bolso lateral.
5. `torso` — `(32, 37)` centro del pecho (escudo, aura sutil, destello de impacto).
6. `back` — `(25, 36)` espalda (mochila de viaje, faldón trasero, cola de bufanda).
7. `neck` — `(32, 29)` envoltura de bufanda y auriculares al cuello.
8. `head` — `(32, 16)` coronilla (gorra, gorro de lana, flor, corona, aureola).
9. `handBack` — `(26, 40)` mano trasera.
10. `handFront` — `(37, 40)` mano delantera (casete/walkman, poción curativa, farol, nota de memoria, escudo).

## 4. Expresiones faciales de producción (`7` variantes)
- `neutral`: mirada serena y curiosa (idle, caminar).
- `blink`: parpadeo natural automático cada ~3.5 s en reposo/diálogo.
- `determined`: cejas inclinadas, mirada enfocada (correr, dash, salto, frenar, combate).
- `worried`: cejas alzadas hacia el centro (emoción Miedo, diálogos sensibles).
- `joy`: ojos en arco cálido y sonrisa (emoción Alegría, victoria, descanso en banca).
- `hurt`: ojos cerrados en mueca de impacto (recibir daño).
- `talk`: boca articulada en apertura sutil sincronizada con la cadencia de texto/diálogo.
