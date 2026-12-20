# EMO-SHIFT TRAVEL — Cinemáticas de Intros y Outros de los 4 Jefes

**Módulos:** [`js/34_boss_intro_cinematics.js`](file:///c:/Users/jeiro/Documents/Carpincho%20Emo%20shift/Emo_shift_travel/js/34_boss_intro_cinematics.js), [`js/46_cinematic_director.js`](file:///c:/Users/jeiro/Documents/Carpincho%20Emo%20shift/Emo_shift_travel/js/46_cinematic_director.js), [`js/10_boss.js`](file:///c:/Users/jeiro/Documents/Carpincho%20Emo%20shift/Emo_shift_travel/js/10_boss.js)

---

## 1. Intros diferenciadas y versión corta en reintentos

Cada encuentro de jefe congela al 100 % la IA y el daño (`Game.state = 'bossIntro'`, verificado `Boss.stateTimer` constante), limpia toasts y banners previos, y utiliza el sprite v2 `128 × 128` + retrato `96 × 96` (`UnifiedPortraits`):

| Nivel | Jefe | Gramática de revelación (0–36 ticks) | Actuación en diálogo | Reintento (`bossIntroSeen[lk] === true`) |
|---|---|---|---|---|
| `L3` | **Eco Menor** (`menor`, 12 HP) | Descenso acústico oscilante sobre andén nocturno con tren de fondo | Alterna `prepare` → `attack` en línea 3; Nara en `lookup`/`talk` | **Retry Stinger** (`86` ticks / `1.45 s` sobre arena real, saltable) |
| `L6` | **Guardián del Silencio** (`guardian`, 16 HP) | Caída pesada desde lo alto con impacto sonoro `bossPhase` | Postura imponente en columnas con lámpara colgante | **Retry Stinger** (`86` ticks) |
| `L9` | **Espejo Roto** (`espejo`, 12 HP) | Materialización horizontal con opacidad creciente sobre galería de espejos *(canon corregido: sin accidente/coma)* | Destello prismático y réplica de Nara rechazando la culpa infundada | **Retry Stinger** (`86` ticks) |
| `L12` | **La Voz Original** (`final`, 24 HP) | Apertura de 4 cortinas verticales de color emocional (Ira/Calma/Miedo/Alegría) | Presencia soberana frente a la casetera central | **Retry Stinger** (`86` ticks) |

---

## 2. Outros cinematográficos de los 4 jefes (`Game.state = 'bossOutro'`)

Disparados automáticamente por `js/10_boss.js` tras concluir la breve disolución en vivo (`Boss.defeatTimer === 0`), respetando pausa por pérdida de foco:
- Congela combate/IA, limpia toasts, atenúa volumen musical al `35 %` para que el momento respire y dispara `SFX memoryThread` + `SFX rebuild`.
- Paneo suave de `Game.camera.x` hacia el punto de descanso del jefe y retorno exacto a `savedCamX` al terminar.
- Dibuja el Frame 5 (`defeat`) v2 del jefe disolviéndose con partículas propias + barras letterbox con filete del color del jefe + mensaje de consecuencia en el mundo:
  - `L3`: **ECO MENOR DISUELTO** → *"CAMINO ABIERTO HACIA LA ESTACIÓN MAREA"*
  - `L6`: **GUARDIÁN EN REPOSO** → *"NUEVOS ANDENES ABIERTOS · AVANZA HACIA LA PUERTA"*
  - `L9`: **ESPEJO DESPEJADO** → *"RUTA LIBRE HACIA LA CUMBRE Y LOS SECRETOS"*
  - `L12`: **LA VOZ ORIGINAL SILENCIADA** → *"CRUZA LA PUERTA PARA TOMAR TU DECISIÓN"*

**Evidencia visual:** [`qa_04_boss_intro_L9_espejo.png`](file:///c:/Users/jeiro/Documents/Carpincho%20Emo%20shift/Emo_shift_travel/docs/cinematics/screenshots/qa_04_boss_intro_L9_espejo.png) · [`qa_05_boss_outro_L12.png`](file:///c:/Users/jeiro/Documents/Carpincho%20Emo%20shift/Emo_shift_travel/docs/cinematics/screenshots/qa_05_boss_outro_L12.png)
