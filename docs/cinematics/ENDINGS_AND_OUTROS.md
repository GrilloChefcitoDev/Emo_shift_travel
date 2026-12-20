# EMO-SHIFT TRAVEL — Outros, Finales (A, B, C) y Créditos

**Módulos:** [`js/16_cinematics.js`](file:///c:/Users/jeiro/Documents/Carpincho%20Emo%20shift/Emo_shift_travel/js/16_cinematics.js), [`js/41_narrative_choices.js`](file:///c:/Users/jeiro/Documents/Carpincho%20Emo%20shift/Emo_shift_travel/js/41_narrative_choices.js), [`js/20_screens.js`](file:///c:/Users/jeiro/Documents/Carpincho%20Emo%20shift/Emo_shift_travel/js/20_screens.js)

---

## 1. Tres finales fieles al canon (sin inventar ni eliminar finales)

Todos los finales se disparan al cruzar la puerta tras vencer a `L12 — La Voz Original` mediante `openFinalThresholdDecision()` y guardan `Game.stats.endingsSeen[A|B|C] = true` (desbloqueando el logro `finales` al ver los 3):

| Final | Condición real de acceso | Cierre visual y canon confirmado |
|---|---|---|
| **Final A — Regresar con voz propia** | Siempre disponible tras `L12` | Nara deja El Andén Cero hacia la sala de espera real del hospital, entra a ver al Tomás real cuando abren visitas y decide avanzar paso a paso sin promesas de cura mágica (`ending.mp3`) |
| **Final B — Permanecer en el umbral** | Siempre disponible tras `L12` | Nara reconoce que aún tiene preguntas y heridas abiertas; se da una pausa honesta en el andén mientras el hospital real sigue tranquilo afuera |
| **Final C — La Frecuencia Verdadera (Secreto)** | `canUnlockSecretEndingC()`: relaciones con almas perdidas + decisiones + al menos 1 nivel secreto o 2 rutas alternas o 4 reliquias (no exige 100 % de objetos) | Despedida serena del Maquinista y del Recuerdo de Tomás; Nara entra a la habitación de Tomás real con su cinta y límites claros, abriendo un diálogo honesto sin forzar el perdón |

## 2. Créditos (`showCreditsScreen`)

- **Escenografía pixel-art (`960 × 540`):** cielo nocturno estrellado, viaducto con tren iluminado cruzando despacio, y andén lateral con **Nara y Recuerdo de Tomás** observando juntos.
- **Autoría verificada:** Grillo Studio · Jhon Didier Urbano Hernandez (respetada íntegramente desde `index.html`).
- **Controles y foco:** botones `PAUSAR`/`REANUDAR`, velocidad `1×`/`2×`, `VOLVER AL MENÚ` / `ESC`; el auto-scroll se pausa automáticamente si `document.hidden === true` y `stopCreditsRoll()` libera timers/RAF sin bloquear inputs.

**Evidencia visual:** [`qa_08_ending_C_hospital.png`](file:///c:/Users/jeiro/Documents/Carpincho%20Emo%20shift/Emo_shift_travel/docs/cinematics/screenshots/qa_08_ending_C_hospital.png) · [`qa_09_credits.png`](file:///c:/Users/jeiro/Documents/Carpincho%20Emo%20shift/Emo_shift_travel/docs/cinematics/screenshots/qa_09_credits.png)
