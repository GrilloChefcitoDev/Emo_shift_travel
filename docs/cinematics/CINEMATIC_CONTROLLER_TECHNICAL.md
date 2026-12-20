# EMO-SHIFT TRAVEL — Arquitectura Técnica del Controlador Cinematográfico

**Módulo central:** [`js/46_cinematic_director.js`](file:///c:/Users/jeiro/Documents/Carpincho%20Emo%20shift/Emo_shift_travel/js/46_cinematic_director.js) (cargado antes de `js/28_boot.js`).

## 1. Principios técnicos

- **Paso fijo determinista a `60 Hz`:** todos los contadores (`fragmentMicros[].t`, `regionBanner.t`, `bossOutro.t`, `_bossIntroT`, `_memoryCineFrame`, `Boss.qte.t`) avanzan exclusivamente dentro de `fixedUpdate()` en `js/19_game_loop.js`.
- **Cero doble simulación ni fugas de IA:** durante `'bossIntro'`, `'bossOutro'`, `'memoryCinematic'`, `'cinematic'` y `'story'`, `fixedUpdate()` retorna antes de ejecutar `updatePlayer`, `updateEnemies` y `updateBoss`.
- **Protección ante pérdida de foco (`visibilitychange` + `blur`):** `CinematicDirector.isPausedByFocus()` congela automáticamente el avance de cinemáticas activas y del QTE de L12 sin saltar la escena ni duplicar pistas de audio al volver (`focus` solo reanuda `AudioContext`).
- **Entrada unificada teclado reasignable + mando (Gamepad API):** `CinematicDirector.pollGamepad()` lee botones `A/✕`, `X/□` y `Start` para avanzar/saltar y activar el QTE; `CinematicDirector.getInteractPrompt()` y `getAdvancePrompt()` muestran dinámicamente la tecla reasignada real o el botón de mando.
- **Compatibilidad total con Cooperativo Local:** las microescenas no bloqueantes y las secuencias de jefe/recuerdo no desincronizan `Player2` ni corrompen `Game.sessionMode`.
- **Persistencia transaccional:** `fragments` y `unlockedMemories[levelKey]` se guardan en el instante de recogida/inicio de escena; `seenCinematics`, `bossIntroSeen` y `endingsSeen` se registran incluso al saltar con `ESC`.
