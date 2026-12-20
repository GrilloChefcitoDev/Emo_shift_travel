# EMO-SHIFT TRAVEL — Secuencias de Fragmentos y Recuerdos Completos

**Módulos:** [`js/07_player.js`](file:///c:/Users/jeiro/Documents/Carpincho%20Emo%20shift/Emo_shift_travel/js/07_player.js), [`js/46_cinematic_director.js`](file:///c:/Users/jeiro/Documents/Carpincho%20Emo%20shift/Emo_shift_travel/js/46_cinematic_director.js), [`js/30_memory_cinematics.js`](file:///c:/Users/jeiro/Documents/Carpincho%20Emo%20shift/Emo_shift_travel/js/30_memory_cinematics.js), [`js/41_narrative_choices.js`](file:///c:/Users/jeiro/Documents/Carpincho%20Emo%20shift/Emo_shift_travel/js/41_narrative_choices.js)

---

## 1. Microescena no intrusiva de recogida de fragmento (`'F'`)

- **Duración:** `96` ticks (`1.6 s`; `126` ticks para el último fragmento que abre la puerta).
- **No bloquea el gameplay:** `Game.state` permanece en `'playing'`.
- **Coreografía visual:** atenuación ambiental sutil (13 % durante 32 ticks), anillo pixel-art en el punto del objeto, 6 cintas de memoria viajando en arco hacia Nara/contador HUD, cinta superior compacta con ícono de mini-casete (`FRAGMENTO X/Y · MEMORIA ENLAZADA`) y sonido `fragment` + `rebuild`.
- **Guardado transaccional:** llama a `saveGame()` inmediatamente en el mismo tick de recogida.

---

## 2. Reconstrucción de recuerdo completo (`showMemoryCinematic`)

- **Guardado transaccional al inicio:** si `awardsMemory === true`, `Game.unlockedMemories[levelKey] = true` y `saveGame()` se ejecutan **al abrir la escena** (evitando cualquier pérdida si se cierra la pestaña antes de terminar).
- **Apertura de ensamblaje (0–78 ticks):** 6 fragmentos luminosos convergen en espiral antes de desplegar la escena completa.
- **Actuación unificada:** Nara (`NaraRework`) + Recuerdo de Tomás (`NPCRework` con poses `point` / `talk` / `listen` / `idle`, eliminando `drawShadowBrother`) + retrato `96 × 96` dentro del panel inferior + respeto a `Game.settings.textSpeed` y pausa por pérdida de foco.
- **Canon corregido:** textos de `L1`, `L14`, `L19` y `L20` actualizados al canon de Tomás hospitalizado.
- **Rejugabilidad desde Diario:** `showJournalScreen()` incluye la sección **ARCHIVO DE RECUERDOS (REPETIBLES)** con botones `▶ Lx · TÍTULO` para volver a ver cualquier recuerdo desbloqueado.

**Evidencia visual:** [`qa_03_fragment_microscene.png`](file:///c:/Users/jeiro/Documents/Carpincho%20Emo%20shift/Emo_shift_travel/docs/cinematics/screenshots/qa_03_fragment_microscene.png) · [`qa_06_memory_reconstruction_L1.png`](file:///c:/Users/jeiro/Documents/Carpincho%20Emo%20shift/Emo_shift_travel/docs/cinematics/screenshots/qa_06_memory_reconstruction_L1.png)
