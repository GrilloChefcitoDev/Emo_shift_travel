# EMO-SHIFT TRAVEL — Actualización del Canon Narrativo, Cinemáticas y Terminología (Prompt 07)

**Etapa:** Prompt 07 — Coherencia narrativa, adaptación de cinemáticas al canon oficial y unificación terminológica  
**Fecha:** 2026-12-19  
**Referencia vinculante:** [02_BIBLIA_NARRATIVA_Y_CANON.md](file:///c:/Users/jeiro/Documents/Carpincho%20Emo%20shift/Emo_shift_travel/docs/redesign/02_BIBLIA_NARRATIVA_Y_CANON.md) y [GUION_HISTORIA_COMPLETA.md](file:///c:/Users/jeiro/Documents/Carpincho%20Emo%20shift/Emo_shift_travel/docs/GUION_HISTORIA_COMPLETA.md).

---

## 1. Cambios implementados

### 1.1 Prólogo y 3 Finales en [js/16_cinematics.js](file:///c:/Users/jeiro/Documents/Carpincho%20Emo%20shift/Emo_shift_travel/js/16_cinematics.js)
- **Prólogo (`STORY_INTRO`, 15 beats) y `STORY_ANIMS`:** reescritos íntegramente al canon confirmado:
  - Tomás está vivo y recibe atención profesional tras una crisis; Nara espera noticias en la sala de espera del hospital con mandarinas llevadas por su madre y la cinta vieja de su hermano.
  - Eliminada por completo la trama antigua de *"Nara en coma tras un accidente"*, la jerga estridente (*"parce", "mi reina", "vaina", "carajo"*) y la representación explícita de violencia doméstica.
  - El **Recuerdo de Tomás** aclara explícitamente desde el inicio que nace de las memorias de Nara, no sustituye al hermano real ni conoce su presente.
  - Todas las claves de `STORY_ANIMS` quedaron emparejadas 1:1 con los nuevos 15 beats.
- **Finales A, B y C (`showFinalCinematic` y `victoryMsg`):**
  - **Final A · Reencuentro:** Nara regresa a la sala de espera y llama a Tomás acompañada por tía Clara; primer paso realista sin prometer una cura instantánea.
  - **Final B · El Andén Olvidado:** hallazgo de cinta adicional con tía Clara y aceptación de la distancia sin apresurar conversaciones.
  - **Final C · Resonancia:** Nara, mamá y Tomás abren una nueva etapa con apoyo compartido (referencia fiel a las mandarinas y al acompañamiento profesional).
- **Retiro del QTE del prólogo (`DP-01` Opción A):** `#storyQte` permanece oculto durante la introducción y se eliminó la cadena obsoleta `+15 PTS DE MEMORIA`. `triggerStoryQTE()` se conserva como no-op seguro para compatibilidad con `18_input.js`.

### 1.2 Recuerdos post-nivel en [js/30_memory_cinematics.js](file:///c:/Users/jeiro/Documents/Carpincho%20Emo%20shift/Emo_shift_travel/js/30_memory_cinematics.js)
- Reescritas las 18+ entradas de `MEMORIES_BY_LEVEL` que contradecían el canon o el tono (`L1, L2, L4, L5, L6, L7, L8, L10, L11, L12, L14, L15, L17, L18, L19, L20, L21, S1, S2, S3, S4, S5, S6`), incluyendo la corrección de:
  - `L14`, `L19`, `L20`, `L21` (eliminadas las referencias a Nara en cama de hospital y "la noche del accidente").
  - `L2`, `L4`, `L5` (tratamiento respetuoso de la infancia, las puertas cerradas y la figura de Mamá sin espectáculo).
  - Unificación total al español cercano y sobrio (*tú*, sin *voseo* ni *parcera*) y corrección del error tipográfico `reclambaba` en `L7`.

### 1.3 Unificación terminológica `CALMA` y reactividad del Bestiario
- [js/36_enemy_sprites.js](file:///c:/Users/jeiro/Documents/Carpincho%20Emo%20shift/Emo_shift_travel/js/36_enemy_sprites.js): sustituidas las 12 referencias visibles de `TRISTEZA` por `CALMA` en `ENEMY_LORE` (`gotita`, `petalo`, `farolin`).
- [js/37_bestiary.js](file:///c:/Users/jeiro/Documents/Carpincho%20Emo%20shift/Emo_shift_travel/js/37_bestiary.js): actualizadas las 3 comparaciones de color a `CALMA` (con respaldo seguro) y corregido el fallo de normalización de mayúsculas/acentos en `applyEmotionalReactivity()` (`'ira'/'calma'/'miedo'/'alegria'` vs `'IRA'/'CALMA'/'MIEDO'/'ALEGRÍA'`), logrando que la reactividad emocional y el registro de reacciones del Bestiario funcionen realmente.
- [js/38_lore_fragments.js](file:///c:/Users/jeiro/Documents/Carpincho%20Emo%20shift/Emo_shift_travel/js/38_lore_fragments.js): sustituidos los 4 `emotionHint: 'tristeza'` por `'calma'`.

---

## 2. Protocolo de verificación manual de cierre (P04–P05 + P07)
Al probar manualmente en navegador real con teclado y audio activos:
1. Iniciar nueva partida → confirmar que el prólogo en el hospital se lee limpio (sin barra QTE, sin menciones a coma/accidente) y que todos los beats muestran su viñeta correcta.
2. Recorrer `L1 → L4 → L7 → L10` verificando sensación de salto corto/largo, frenado, 1 dash aéreo y nombre `CALMA` en HUD, inventario y Bestiario.
3. Probar una sesión breve de cooperativo local (2 personas) y abrir el mapa de campaña en móvil (`360 × 640`).
