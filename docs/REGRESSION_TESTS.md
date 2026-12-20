# EMO-SHIFT TRAVEL — Suite de Pruebas de Regresión

**Fecha de ejecución:** 2026-12-20  
**Herramientas ejecutadas:**
- `node --check` sobre los 9 módulos JS modificados y `npm run check:js` (54 archivos)
- `node scripts/sync-build.mjs --check-only` (verificación de paridad raíz ↔ `./build`)
- `npm run package:itch` (verificación de empaquetado web + 57 referencias de `index.html`)
- `scratch/test_water_and_rework_qa.mjs` en Chrome Headless CDP (`1280 × 720`, resolución lógica `960 × 540`)

---

## 1. Matriz de pruebas ejecutadas y resultados

| Categoría | Prueba | Estado | Evidencia / Resultado exacto |
|---|---|---|---|
| **Sintaxis y Build** | `node --check` (9 módulos editados) | **PASS** | `ALL_JS_SYNTAX_OK` (exit 0) |
| **Sintaxis y Build** | `node scripts/sync-build.mjs` + `--check-only` | **PASS** | `54 archivos verificados`, `index.html sha256=35f4e95ff42b`, paridad raíz ↔ `./build` 100 % |
| **Empaquetado** | `npm run package:itch` | **PASS** | `dist/emo-shift-travel-itchio.zip` (`31.91 MB`, `469` archivos, `rootIndex=True`, `57` refs verificadas) |
| **Agua + Calma (12 casos)** | Caso 0: Tierra firme baseline | **PASS** | `0` hitStop, `60 Hz`, `0` stateChanges, `{idle: 120}` |
| **Agua + Calma** | Caso 1: Agua sin Calma (Ira) | **PASS** | `0` hitStop, `60 Hz`, `{swim: 18, idle: 102}` |
| **Agua + Calma** | Caso 2: Flotar quieto con Calma | **PASS** | `0` hitStop (antes 59), `60 Hz` (antes 31 Hz), `{float: 120}`, `ySpan: 0` |
| **Agua + Calma** | Caso 3: Caminar sobre agua con Calma | **PASS** | `0` hitStop (antes 54), `60 Hz` (antes 33 Hz), `{fall: 1, walk: 119}` |
| **Agua + Calma** | Caso 4: Sumergida → activar Calma | **PASS** | `0` hitStop (antes 51), `60 Hz` (antes 35 Hz), `{idle: 15, float: 105}` |
| **Agua + Calma** | Caso 5: Desactivar Calma en agua | **PASS** | `0` hitStop (antes 15), `60 Hz`, transición limpia `float → swim → idle` |
| **Agua + Calma** | Caso 6: 9 ciclos repetidos entrar/salir | **PASS** | `15` hitStop (solo 5 caídas aéreas válidas), `28` partículas acotadas (sin fugas) |
| **Agua + Calma** | Caso 7: Entrar al agua ya con Calma | **PASS** | `3` hitStop (1 aterrizaje), `59 Hz`, `{fall: 17, float: 103}` |
| **Agua + Calma** | Caso 8: Salir de agua a borde sólido `#` | **PASS** | `58 Hz`, transición `walk → run` en suelo firme sin bloqueo |
| **Agua + Calma** | Caso 9: Caída desde altura sobre Calma | **PASS** | `3` hitStop (1 sola confirmación), `59 Hz`, `{fall: 51, float: 69}` |
| **Agua + Calma** | Caso 10: Daño recibido flotando en agua | **PASS** | `0` hitStop, `60 Hz`, recuperación limpia sin bloqueo |
| **Agua + Calma** | Caso 11: Cooperativo local (P1 agua Calma + P2 moviéndose) | **PASS** | `0` hitStop, `60 Hz`, `0` groundedFlips, `{walk: 120}` |
| **Paso fijo** | Caso 12: Cadencias 30 Hz / 60 Hz / 120 Hz | **PASS** | `120` simTicks exactos, `0` hitStop, `0` stateChanges en las 3 frecuencias |
| **Tomás v2** | Hoja `512×64` (8 poses) + 4 retratos expresivos | **PASS** | Auto-detección de 4 expresiones verificada (`npc_tomas*`) + capturas L1 y diálogo |
| **4 Bosses v2** | `L3` Eco Menor, `L6` Guardián, `L9` Espejo Roto, `L12` Voz Original | **PASS** | Todos `v2Ready: true`, hitboxes y HP 100 % preservados (`78×96/12`, `104×108/16`, `74×100/12`, `96×118/24`) |
| **Intro de Jefes** | `L12` Boss Intro (`js/34_boss_intro_cinematics.js`) | **PASS** | Sprite v2 `128×128` + retrato `96×96` real en caja de diálogo verificados en captura |
| **Consola / Red** | Errores JS y 404 en raíz | **PASS** | `consoleErrors: []`, `failedRequests: []` |

---

## 2. Pruebas manuales que siguen `PENDIENTE` (requieren validación humana directa)

- `PENDIENTE` — Playtest manual con teclado en GPU real (escritorio 60/120/144 Hz) para confirmar tacto subjetivo del salto desde agua con Calma y los 4 combates completos contra jefes hasta derrota.
- `PENDIENTE` — Playtest humano de cooperativo local con 2 jugadores físicos simultáneos.
- `PENDIENTE` — Validación manual en dispositivo móvil táctil real (`360 × 640`) y escucha de mezcla de audio en altavoces/audífonos.
