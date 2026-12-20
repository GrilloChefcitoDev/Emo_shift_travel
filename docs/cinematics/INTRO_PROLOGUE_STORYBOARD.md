# EMO-SHIFT TRAVEL — Storyboard Técnico de Intro y Prólogo

**Módulo:** [`js/16_cinematics.js`](file:///c:/Users/jeiro/Documents/Carpincho%20Emo%20shift/Emo_shift_travel/js/16_cinematics.js) (`STORY_INTRO`, `drawStoryVignette`, `drawStoryBrother`)  
**Duración estimada:** 22–38 s según ritmo de lectura (`Game.settings.textSpeed`), 100 % saltable con `ESC` o botón `SALTAR`.  
**Estado de gameplay:** Antes `'menu'` → durante `'story'` → al terminar/saltar registra `Game.seenCinematics.prologue_intro = true`, guarda y abre `showDifficultySelect()`.

| Beat | Capítulo / Plano | Composición visual y cámara | Personajes / Poses | Retrato | Audio | Propósito narrativo |
|---:|---|---|---|---|---|---|
| 0 | `SALA DE ESPERA · HOSPITAL` | Pasillo clínico sobrio, reloj en pared, puerta de espera, lluvia sutil, empuje lento `1.012×` | Nara (`idle`, emoción `miedo`) + madre al fondo | — | `menu.mp3` | Establecer el canon: **Tomás real está vivo y hospitalizado** |
| 1 | `RECUERDO · LA PARADA DEL BUS` | Luz cálida de tarde, ventana, mandarina y casete | Nara (`interact`) + Tomás (`interact`) | — | `menu.mp3` | Mostrar el cariño cotidiano antes de la crisis |
| 2 | `LA CASA EN SILENCIO` | Puerta cerrada, lámpara tenue, cero violencia gráfica | Nara (`idle`) + Tomás (`idle`) | — | `menu.mp3` | Explicar por qué Nara aprendió a guardar silencio |
| 3 | `PULSAR PLAY · LA CINTA` | Primer plano de la casetera y carretes girando | Primer plano de objeto | `nara_triste` | `SFX memoryThread` | La música como vínculo emocional propio |
| 4 | `TRANSICIÓN · EL ANDÉN CERO` | Faroles encendiéndose en secuencia y llegada del tren | Nara (`lookup`) | — | `SFX memoryThread` | Entrada visual y sonora al mundo interior |
| 5 | `RECUERDO DE TOMÁS` | Dos faroles cálidos, partículas doradas/cian | Nara (`lookup`) + Recuerdo de Tomás (`point`, `NPCRework`) | `npc_tomas_nostalgico` | `menu.mp3` | Presentación cálida del Recuerdo de Tomás |
| 6 | `MEMORIA SUBJETIVA` | Plano medio de diálogo | Nara (`talk`) + Recuerdo de Tomás (`listen`) | `nara_confundido` | `menu.mp3` | Nara pregunta por el hospital |
| 7 | `SIN PROMESAS MÁGICAS` | Hilo de memoria en pausa | Nara (`idle`) + Recuerdo de Tomás (`worry`) | `npc_tomas_preocupado` | `menu.mp3` | Aclarar sin omnisciencia que El Andén Cero no es una cura mágica |
| 8 | `IRA Y CALMA` | Díptico diagonal brasa / marea | Nara (`dash` / `float`) | `npc_tomas_alegre` | `menu.mp3` | Mostrar funciones de Ira y Calma |
| 9 | `MIEDO Y ALEGRÍA` | Díptico voltaje / brisa | Nara (`lookup` / `jump`) | `npc_tomas` | `menu.mp3` | Mostrar funciones de Miedo y Alegría |
| 10 | `REFUGIOS DEL UMBRAL` | Andén nocturno con Doña Carmen y Lira (`NPCRework`) | Nara (`walk`), Carmen, Lira | — | `menu.mp3` | Presentar refugios y almas perdidas |
| 11 | `PRIMER PASO EN EL ANDÉN` | Arco iluminado de Andén 0 + motas hacia la salida | Nara (`victory`) + Recuerdo de Tomás (`point`) | `nara_determinado` | `SFX menu` | Entrega orgánica al inicio del viaje |

**Evidencia verificada:** [`qa_01_prologue_hospital.png`](file:///c:/Users/jeiro/Documents/Carpincho%20Emo%20shift/Emo_shift_travel/docs/cinematics/screenshots/qa_01_prologue_hospital.png) · [`qa_02_prologue_tomas.png`](file:///c:/Users/jeiro/Documents/Carpincho%20Emo%20shift/Emo_shift_travel/docs/cinematics/screenshots/qa_02_prologue_tomas.png)
