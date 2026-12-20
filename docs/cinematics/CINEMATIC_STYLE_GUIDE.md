# EMO-SHIFT TRAVEL — Guía de Estilo Cinematográfico (Fase 1)

**Identidad:** Íntima, analógico-liminal, melancólica y cálida; pixel art detallado y volumétrico coherente con Nara v2 (`960 × 540`, `imageSmoothingEnabled = false`).

---

## 1. Tres escalas de ritmo (regla anti-interrupción)

1. **Microescena (0.8 – 2.6 s · no bloqueante):**
   - Recogida de fragmento `'F'`, llegada a región/estación, activación de objeto de memoria.
   - Nunca detiene el plataformeo ni roba controles.
2. **Escena breve (3 – 12 s · bloqueante breve y saltable):**
   - Intros de nivel, interludios del hospital (3 beats), outros de jefe (4.5–6.5 s), reintentos de jefe (`1.5 s` *Retry Stinger*).
3. **Cinemática mayor (12 – 45 s · dirigida por beats y saltable):**
   - Prólogo inicial (12 beats con apertura visual y transición de cinta al Andén Cero), primeras intros de los 4 jefes, reconstrucción de recuerdos completos, clímax QTE de `L12` y los 3 outros finales + créditos.

---

## 2. Lenguaje de cámara y composición

- **Regla de anclaje:** toda cámara cinematográfica opera sobre `Game.camera` o transformaciones de lienzo dedicadas y devuelve exactamente el encuadre jugable al terminar.
- **Movimientos permitidos:** paneo horizontal lento (revelación de escenario/jefe), empuje suave (`1.00× → 1.05×` en momentos íntimos sin recortar rostros), pausas de silencio de `0.4–0.8 s` antes de una revelación y micro-sacudida proporcional a `Game.settings.shakeAmount` (nunca combinada con zoom agresivo).
- **Respeto a accesibilidad:** si `Game.settings.reduceFx` está activo, se reducen partículas atmosféricas y amplitud de movimiento de cámara.

---

## 3. Actuación de personajes y puesta en escena

- **Nara (`NaraRework`):** cambia de pose por intención dramática (`idle`, `lookup`, `talk`, `interact`, `walk`, `run`, `victory`, `hurt`) y expresión de retrato (`8` expresiones).
- **Recuerdo de Tomás (`NPCRework`):** utiliza las 8 poses reales (`idle0/1`, `talk`, `listen`, `walk0/1`, `point`, `worry`) y sus 4 retratos expresivos (`neutral`, `alegre`, `preocupado`, `nostalgico`). Sus dos motas cálidas (`#f7e5a8`, `#96cfc8`) y ligera respiración de opacidad distinguen visualmente la proyección interior del Tomás real del hospital sin recurrir a estética de terror.
- **4 Jefes (`BossRework` v2):** cada jefe posee gramática propia en intro y outro usando sus 6 estados reales (`idle`, `prepare`, `attack`, `hurt`, `recover`, `defeat`).

---

## 4. Transiciones, audio y política de salto/foco

- **Transiciones motivadas:** cortinilla analógica con filete de latón `#c9a45c` (prólogo/recuerdos), pulso de cinta magnética (hospital ↔ Andén Cero), barrido de onda (jefes). Ningún fundido oculta errores de carga.
- **Pérdida de foco (`visibilitychange` / `blur`):** congela los temporizadores activos de `bossIntro`, `bossOutro`, `memoryCinematic`, `Boss.qte` y auto-scroll de créditos sin saltar automáticamente ni duplicar pistas de audio al volver.
- **Salto seguro (`ESC` / botón `SALTAR`):** siempre ejecuta los efectos finales obligatorios (guardado de escena vista, desbloqueos, restauración de cámara/HUD/input).
