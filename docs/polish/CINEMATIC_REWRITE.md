# REESCRITURA DE CINEMÁTICAS Y PUESTA EN ESCENA

**Módulos:** `js/16_cinematics.js`, `js/30_memory_cinematics.js`, `js/34_boss_intro_cinematics.js`, `js/41_narrative_choices.js`.

## 1. Inventario y clasificación de escenas
| Escena / Grupo | Clasificación | Cambios aplicados |
|---|---|---|
| **Advertencia de contenido** (`showContentWarning`) | **Creada desde cero** | Aviso breve y respetuoso al iniciar partida nueva, con controles de `Suavizar escenas intensas` y `Omitir escenas ya vistas`. |
| **Prólogo `STORY_INTRO` (15 viñetas)** | **Reescrita** | Contraste explícito entre `TOMÁS · HOSPITAL` y `PROYECCIÓN DE TOMÁS` (memoria afectiva con lagunas, sin omnisciencia); variantes `softText` cuando `softenIntenseScenes` está activo. |
| **Interludios del Hospital (`L3`, `L6`, `L9`)** | **Conservada y afinada** | Muestran al Tomás real junto a la camilla por separado del Andén Cero. |
| **Cinemáticas de niveles e intros (`L1`–`L24`, `S1`–`S6`)** | **Reescrita visual y textualmente** | Marco letterbox analógico con contador `ANDÉN CERO · CINTA MM:SS`, sprites de `NaraRework` y `NPCRework` a escala armónica (`2.5×` / `2.45×`), unificación a `PROYECCIÓN DE TOMÁS`. |
| **Intros de los 4 Jefes (`BOSS_INTROS`)** | **Conservada (canon alineado)** | Presentación con escenas diferenciadas para `menor`, `guardian`, `espejo` y `final`. |
| **Finales A, B y C (`showFinalCinematic`)** | **Reescrita** | Refuerzan el límite sano, el derecho a no perdonar a la fuerza y la despedida serena de la Proyección al despertar junto al Tomás real. |

## 2. Garantías técnicas de reproducción
- Registro persistente en `Game.seenCinematics[sceneId]` (`SAVE_VERSION = 11`).
- Velocidad de texto configurable (`Lento / Normal / Rápido`).
- Salto seguro con `[ESC]` en cualquier momento: limpia estado, restaura control y ejecuta callback sin bloquear input ni duplicar música.
