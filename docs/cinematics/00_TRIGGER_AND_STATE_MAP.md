# EMO-SHIFT TRAVEL — Mapa de Disparadores y Estados Cinematográficos

**Arquitectura:** Paso fijo a `60 Hz` (`js/19_game_loop.js`), resolución lógica `960 × 540` (`CFG.VIEW_W × CFG.VIEW_H`).

---

## 1. Máquina de estados de `Game.state` relacionada con narrativa

| Estado `Game.state` | Qué actualiza en `fixedUpdate()` | Qué dibuja en `render()` | Inputs activos (`js/18_input.js`) | Pausa IA/Física mundo | Transición de salida |
|---|---|---|---|---|---|
| `'story'` | `Game.time++`, `tickStoryFrame()` en `loop()` | `#storyIntro` (canvas `640×300`) | `Space`/`Enter` avanza, `ESC` salta seguro | **Sí** | `'menu'` → `showDifficultySelect()` |
| `'cinematic'` | `Game.time++`, `renderCinematicFrame()` en `loop()` | `#cinematic` (canvas `720×300`) | `Space`/`Enter` avanza, `ESC` salta seguro | **Sí** | `'playing'` o callback (`bossIntro` / `victory` / `openTravelRoute`) |
| `'bossIntro'` | `updateBossIntro()` (congelado si `tabPaused`) | Mundo bajo + `drawBossIntro()` | `Space`/`Enter`/clic avanza, `ESC` salta seguro | **Sí** *(0 ticks a `updateBoss` ni daño)* | `'playing'` (cámara/HP/audio intactos) |
| `'bossOutro'` *(NUEVO)* | `CinematicDirector.updateBossOutro()` (congelado si `tabPaused`) | Mundo bajo + paneo de cámara + `drawBossOutro()` | `Space`/`Enter`/clic acelera, `ESC` salta seguro | **Sí** *(IA/daño congelados)* | `'playing'` (cámara restaurada, puerta lista) |
| `'memoryCinematic'` | `updateMemoryCinematic()` (congelado si `tabPaused`) | `drawMemoryCinematic()` (`960×540`) | `Space`/`Enter`/clic avanza, `ESC` salta seguro | **Sí** | Callback (`continueJourney` → interludio/decisión/ruta) o `'menu'` si se vio desde Diario |
| `'dialogue'` | `updateBrotherNPC()`, `SocialWorld.update()` | Mundo + `#subBar` con retrato `96×96` | `Space`/`Enter` avanza, `ESC` cierra | **Sí** | `'playing'` |
| `'playing'` + Microescenas (`fragmentMicro`, `regionBanner`) | `CinematicDirector.updateMicro()` junto al juego | Capa HUD sobre el mundo en `render()` | Controles normales sin bloqueo | **No** *(no intrusivo)* | Auto-expira al terminar |
| `'playing'` + `Boss.qte.active` (solo `L12`) | `updateBoss()` avanza `Boss.qte.t` *(pausado si `tabPaused`)* | `drawBoss()` dibuja gauge pixel-art de resonancia | Acción reasignable `interact`, clic, gamepad `A`, o mantener según `qteMode` | **No** *(atacante en `recover`/pausa breve)* | `Boss.state = 'recover'` (éxito o fallo seguro) |

---

## 2. Flujo completo de campaña con triggers

1. **Menú → `JUGAR` (primera vez):** `showContentWarning()` → `showStoryIntro()` *(Prólogo 12 beats canónicos)* → `showDifficultySelect()` → `startLevel('L1')`.
2. **Carga de nivel (`loadLevel(key)`):**
   - Dispara `CinematicDirector.triggerRegionBanner(key)` (banner ambiental 2.6 s).
   - Si el nivel tiene `intro[]`, ejecuta `showCinematic(intro)` (respetando `skipSeenCinematics`) → al cerrar: si `isBoss`, llama a `startBossIntro()` (versión completa la 1ª vez, **Retry Stinger** breve de 1.5 s en reintentos).
3. **Durante el nivel (`playing`):**
   - Tocar fragmento `'F'` → `CinematicDirector.triggerFragmentMicro()` + `saveGame()` inmediato.
   - Hablar con Recuerdo de Tomás (`'Q'`) → `talkToBrother()` con poses animadas y 4 expresiones automáticas.
   - En `L12` al cruzar umbral de fase 4/4 → `Boss.qte` (opcional y accesible).
   - Al derrotar jefe (`Boss.hp <= 0` y terminar disolución breve) → `CinematicDirector.startBossOutro(Boss.type, Game.levelKey)`.
4. **Salida por la puerta (`startExitSequence` → `completeLevel`):**
   - Si es `L12` (`isCampaignFinal`) → `openFinalThresholdDecision()` → `showFinalCinematic(A | B | C)` → `#victoryScreen` → `showCreditsScreen()`.
   - En cualquier otro nivel → `showMemoryCinematic()` (guardado transaccional al iniciar si `awardsMemory`) → `maybeRunHospitalInterludeAndDecision()` (L3, L6, L9) → `openTravelRoute()`.
