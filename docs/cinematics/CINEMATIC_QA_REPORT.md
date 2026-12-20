# EMO-SHIFT TRAVEL — Informe de QA Cinematográfico (Fase 7)

**Fecha:** 2026-12-20  
**Entorno ejecutado:** Chrome Headless CDP (`1280 × 720`, canvas lógico `960 × 540`, `60 Hz` fijo) sobre la raíz del repositorio + verificación de paridad `node scripts/sync-build.mjs --check-only` y `npm run package:itch`.

---

## 1. Matriz de verificación automatizada y visual

| Área probada | Caso verificado | Resultado | Evidencia |
|---|---|---|---|
| **Intro / Prólogo** | 12 beats canónicos (`Tomás hospitalizado`), `0` referencias a coma/accidente, proporciones reales Nara/Tomás (`NPCRework`) + retrato `96×96` + salto seguro guarda `prologue_intro` | **PASS** | `qa_01_prologue_hospital.png`, `qa_02_prologue_tomas.png` |
| **Región + Fragmentos** | Banner de estación no bloqueante + microescena de fragmento (`microCount: 1`, `state: 'playing'`) + guardado inmediato en `localStorage` | **PASS** | `qa_03_fragment_microscene.png` |
| **Intros de Jefes** | `L9` Espejo Roto con canon corregido, `Boss.stateTimer` congelado durante `bossIntro`, retrato `96×96` + **Retry Stinger** breve (`86` ticks) en `L3` | **PASS** | `qa_04_boss_intro_L9_espejo.png` |
| **Outros de Jefes** | `L12` al derrotar al jefe dispara `Game.state === 'bossOutro'`, paneo de cámara, letterbox, disolución v2 y restauración limpia de estado/cámara | **PASS** | `qa_05_boss_outro_L12.png` |
| **Recuerdos Completos** | `L1` con guardado transaccional al inicio (`savedBeforeFinish: true`), ensamblaje de fragmentos, Tomás v2 `NPCRework` y retrato `96×96` + replay en Diario | **PASS** | `qa_06_memory_reconstruction_L1.png` |
| **QTE Clímax (`L12`)** | Tecla reasignada `[F]` reflejada dinámicamente, congelación total en `tabPaused = true` (`0` ticks perdidos en 20 ticks), éxito verificado en modos `normal`, `hold` y `auto` | **PASS** | `qa_07_climax_qte_L12.png` |
| **Finales A, B, C** | Los 3 finales guardados (`seenAll3: true`), sin contradicción de coma, sin solapamiento de `#victoryScreen` | **PASS** | `qa_08_ending_C_hospital.png` |
| **Créditos** | Escena viaducto con Nara y Recuerdo de Tomás, pausa/velocidad/salida limpia y pausa en `document.hidden` | **PASS** | `qa_09_credits.png` |
| **Co-op Local** | `setSessionMode('local-coop')` con microescena de fragmento + boss intro/skip sin errores | **PASS** | `coopSafety.ok === true` |
| **Consola / Red** | Errores JS y solicitudes 404/500 en toda la batería | **PASS** | `consoleErrors: []`, `failedRequests: []` |

### Bugs detectados y corregidos durante el propio QA visual
1. Recursión en `drawTiles()` por coincidencia doble de `if(!Game.currentLevel) return;` en `js/14_render.js` → corregida de inmediato.
2. Toasts residuales sobre `bossIntro`/`bossOutro`, `regionBanner` persistente al entrar en boss y `#victoryScreen` visible bajo nueva cinemática → limpiados en `startBossIntro`, `startBossOutro`, `loadLevel` y `showCinematic`.
3. Factor `0.72` en `drawStoryBrother` que hacía ver a Tomás más bajo que Nara en el prólogo → corregido a `scale` directo (verificado en `qa_02_prologue_tomas.png`).

---

## 2. Pruebas manuales que quedan `PENDIENTE`

- `PENDIENTE` — Validación humana con mando físico real (Gamepad USB/Bluetooth) en navegador de escritorio.
- `PENDIENTE` — Escucha humana de la mezcla de audio y transiciones musicales (`menu` → `boss` → `bossOutro` → `ending`).
- `PENDIENTE` — Recorrido humano completo en cooperativo local con 2 personas y en móvil táctil real (`360 × 640`).
