# EMO-SHIFT TRAVEL — Validación de Escenarios, Lore y Tiles Q (Prompt 08)

**Etapa:** Prompt 08 — Escenarios físicos, colocación de los 19 Fragmentos de Lore y anclaje de tiles `Q`  
**Fecha:** 2026-12-19

---

## 1. Mejoras aplicadas en [js/05_levels.js](file:///c:/Users/jeiro/Documents/Carpincho%20Emo%20shift/Emo_shift_travel/js/05_levels.js)
1. **Coherencia emocional de secretos `S1` y `S3` (`DP-02` Opción A):**
   - `S1` (Habitación 0) y `S3` (Andén Negativo) se desbloquean tras `L6` / 6 niveles (Capítulo 2, con Ira + Calma).
   - Sus plataformas `H` (antes exclusivas de Miedo) se convirtieron a cristales frágiles regenerables `Y` (`applyP08LevelPolish`), permitiendo completarlos desde el momento de su desbloqueo con Ira + Calma mientras conservan sinergia extra (`+15f` estabilidad) si se rejugan luego con Miedo.
2. **Anclaje de 11 tiles `'Q'` (Recuerdo de Tomás) sin alterar ninguna reliquia `'R'`:**
   - Garantizada la presencia sobre suelo sólido y seguro de `'Q'` en `L1, L4, L7, L10, L11, L13, L15, L16, L20, L24, S5` (activando los diálogos antes huérfanos de `L10` y `L13` y cubriendo los 5 Tramos + el secreto `S5`).
   - Todas las coordenadas `'R'` (reliquias) permanecieron intactas para preservar compatibilidad total con `keepsakesFound` de partidas guardadas.
3. **Carteles ambientales de enseñanza por emoción (`tutorialSigns`):**
   - Añadidos carteles contextuales en `L4` (`CALMA · MAREA`) y `L7` (`MIEDO · VISIÓN`), complementando `L2` (`RESORTE`) y `L15` (`CALDERA`).

---

## 2. Recolocación verificada de los 19 Fragmentos de Lore ([js/38_lore_fragments.js](file:///c:/Users/jeiro/Documents/Carpincho%20Emo%20shift/Emo_shift_travel/js/38_lore_fragments.js))
- Calibrados los 19 fragmentos a la cuadrícula real `CFG.TILE = 28 px` sobre celdas transitables (`.` con suelo `#` debajo y aire arriba, sin pinchos adyacentes ni colisión con piedra).
- **Antes:** `3` dentro de `#`, `15` flotando, `1` apoyado.
- **Después:** **`19/19` apoyados en suelo alcanzable (`insideSolid = 0`, `floating = 0`, `OOB = 0`)**.

---

## 3. Verificación
- **Validador BFS de los 30 mapas:** `30/30 OK` (`errors = 0`, `ability-gated-doors = 0`).
- **`S1` / `S3`:** `H = 0` en ambos (100% superables con Ira + Calma).
- **Tiles `'Q'`:** `11/11` presentes y emparejados con [js/32_brother_npc.js](file:///c:/Users/jeiro/Documents/Carpincho%20Emo%20shift/Emo_shift_travel/js/32_brother_npc.js).
