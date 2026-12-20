# EMO-SHIFT TRAVEL — Rediseño Visual de Tomás / Recuerdo de Tomás

**Estado:** COMPLETADO Y VERIFICADO EN RUNTIME  
**Estándar de referencia:** Nara v2 (pixel art Terraria × Voxel 2D, celdas `64 × 64`, `root = (32, 58)`, `drawScale = 0.85`, contorno oscuro `#141824`, sombreado por planos con luz cálida superior-izquierda).

---

## 1. Respeto estricto al canon narrativo

- **Tomás real** está vivo y hospitalizado recibiendo atención profesional tras una crisis que puso su vida en peligro; Nara espera noticias de él.
- La figura que acompaña a Nara en El Andén Cero es el **Recuerdo de Tomás** (`PROYECCIÓN DE TOMÁS`), una representación subjetiva cálida nacida de los recuerdos compartidos y el cariño que Nara conserva por su hermano.
- **No es omnisciente**, no viaja desde el hospital ni actúa como fantasma de terror. Visualmente conserva calidez humana reconocible, acompañada únicamente de una respiración sutil de opacidad (`0.93 ± 0.05`) y dos motas pixel-art cálidas (`#f7e5a8` / `#96cfc8`) sin halos borrosos.

---

## 2. Ficha técnica del rediseño

| Parámetro | Especificación v2 |
|---|---|
| Hoja de sprites en producción | [`assets/char/npcs_v2/tomas.png`](file:///c:/Users/jeiro/Documents/Carpincho%20Emo%20shift/Emo_shift_travel/assets/char/npcs_v2/tomas.png) (`512 × 64 px`, 8 celdas `64 × 64 px`) |
| Altura en pie / proporción | `50 px` en celda (`42.5 px` en pantalla a `0.85×`) frente a Nara v2 (`46 px` → `39 px` en pantalla): hermano mayor con idéntica densidad de píxel |
| Pivote / raíz | `(32, 58)` alineado al suelo real (`footCenterX`, `footY`) |
| Silueta y vestuario | Cabello castaño despeinado en capas, audífonos retro de espuma cálida al cuello (vínculo con la cinta), sobrecamisa utilitaria oliva-carbón sobre henley crema, pantalón cargo oscuro y tenis café claros |
| Retratos 96 × 96 (4 expresiones) | `npc_tomas.png` (neutral cálido), `npc_tomas_alegre.png` (sonrisa abierta), `npc_tomas_preocupado.png` (ceño compasivo), `npc_tomas_nostalgico.png` (sonrisa serena/nostálgica) |

---

## 3. Animaciones implementadas (8 poses)

| Índice | Clave `pose` | Uso real en el juego |
|---:|---|---|
| 0–1 | `idle` | Respiración sutil en niveles con tile `'Q'` (`L1`, `L4`, `L10`, `L20`, `L24`) y cinemáticas |
| 2 | `talk` | Alterna `2 ↔ 0` durante diálogos activos de Tomás (`js/32_brother_npc.js` y `js/16_cinematics.js`) |
| 3 | `listen` | Postura atenta cuando Nara está hablando en diálogo o cinemática |
| 4–5 | `walk` | Ciclo de caminata de 2 zancadas disponible en `NPCRework._resolveTomasFrame('walk', t)` |
| 6 | `point` | Gesto de guía/bienvenida cuando Nara se acerca por primera vez en el andén |
| 7 | `worry` | Expresión corporal protectora en líneas de preocupación o temas difíciles |

---

## 4. Integración y pruebas visuales

- **Módulos actualizados:**
  - [`js/44_boss_and_npc_rework.js`](file:///c:/Users/jeiro/Documents/Carpincho%20Emo%20shift/Emo_shift_travel/js/44_boss_and_npc_rework.js): carga de 8 poses, precarga de 4 retratos y selector automático `UnifiedPortraits.detectTomasExpression()`.
  - [`js/32_brother_npc.js`](file:///c:/Users/jeiro/Documents/Carpincho%20Emo%20shift/Emo_shift_travel/js/32_brother_npc.js): inyecta `pose` dinámica (`point`, `talk`, `worry`, `listen`, `idle`) a `NPCRework.drawNPC()`.
  - [`js/16_cinematics.js`](file:///c:/Users/jeiro/Documents/Carpincho%20Emo%20shift/Emo_shift_travel/js/16_cinematics.js): inyecta `pose` dinámica en cinemáticas del Andén Cero.
- **Evidencia visual verificada:**
  - Hoja QA completa: [`qa_tomas_and_4bosses_sheet.png`](file:///c:/Users/jeiro/Documents/Carpincho%20Emo%20shift/Emo_shift_travel/docs/character_boss_rework/screenshots/qa_tomas_and_4bosses_sheet.png)
  - Antes (`L1`): [`before_L1_tomas.png`](file:///c:/Users/jeiro/Documents/Carpincho%20Emo%20shift/Emo_shift_travel/docs/character_boss_rework/screenshots/before/before_L1_tomas.png)
  - Después (`L1` junto a Nara): [`after_L1_tomas.png`](file:///c:/Users/jeiro/Documents/Carpincho%20Emo%20shift/Emo_shift_travel/docs/character_boss_rework/screenshots/after/after_L1_tomas.png)
  - Después (`L1` en diálogo con retrato nostálgico automático): [`after_L1_tomas_dialogue.png`](file:///c:/Users/jeiro/Documents/Carpincho%20Emo%20shift/Emo_shift_travel/docs/character_boss_rework/screenshots/after/after_L1_tomas_dialogue.png)
