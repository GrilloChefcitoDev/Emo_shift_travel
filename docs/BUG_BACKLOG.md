# EMO-SHIFT TRAVEL — Backlog de Bugs y Hallazgos (Post-Intervención Tomás / 4 Bosses / Agua)

**Última actualización:** 2026-12-20

---

## 1. Bugs críticos resueltos y verificados en esta intervención

| ID | Severidad | Descripción | Causa raíz | Estado |
|---|---|---|---|---|
| `BUG-W01` | **CRÍTICO** | Caída severa de FPS (de 60 Hz a 31–33 Hz efectivos) al tocar agua con Calma (`2`) | `js/07_player.js` escaneaba `pty0..pty1` **antes** de `moveY()`, perdiendo `'W'` en frames alternos y disparando `triggerHitStop(3)` en bucle infinito | **RESUELTO Y VERIFICADO** (`0` hitStopTicks, `60 Hz` estables) |
| `BUG-W02` | **CRÍTICO** | Animaciones de flotar y caminar en agua rotas (strobing `fall ↔ idle/run` 38–40 veces / 2 s) | `grounded` alternaba `true/false` cada tick por la misma desincronización de `pty1` y falta de estados exclusivos `float` / `swim` | **RESUELTO Y VERIFICADO** (`{float: 120}` en reposo, `{walk: 119}` al caminar) |
| `BUG-W03` | **ALTO** | Amortiguación sumergida multiplicada `2×–4×` según tiles `'W'` solapados | `p.vx *= 0.85; p.vy *= 0.6` dentro del doble bucle de tiles | **RESUELTO Y VERIFICADO** (aplicación única por tick) |
| `BUG-W04` | **MEDIO** | Sobrecosto innecesario en `updateFearFade()` y `drawTile('W')` (7 `Math.sin` por tile) | Escaneo completo de grilla sin guardia y render trigonométrico redundante | **RESUELTO Y VERIFICADO** |
| `BUG-B01` | **ALTO** | `drawBossEspejo` no pasaba `bossVisualMotion('espejo')` y `_renderEspejo` asignaba un `<canvas>` nuevo cada frame | `js/14_render.js:1210` omitía el 5º parámetro y `js/44_boss_and_npc_rework.js` no cacheaba frames | **RESUELTO Y VERIFICADO** (caché estática `BossRework._frameCache` + 6 estados activos) |
| `BUG-B02` | **MEDIO** | `drawBoss()` descentraba el sprite de derrota (`cx - death.width/2` en vez de `cx - dw/2`) | `js/14_render.js:1330` mezclaba ancho fuente con ancho dibujado | **RESUELTO Y VERIFICADO** |
| `BUG-B03` | **MEDIO** | `bossVisualMotion()` en `js/38_boss_animations.js` ignoraba `shot_tell` y `espejo` | Ramas `if/else if` incompletas | **RESUELTO Y VERIFICADO** |

---

## 2. Hallazgos menores / Pendientes abiertos (fuera de alcance destructivo)

| ID | Severidad | Descripción | Impacto | Recomendación |
|---|---|---|---|---|
| `OPEN-01` | **BAJO** | En `L4` columna `48` (`wtx=48, wty=11`), una válvula `'V'` corta la franja de `'W'` (`"WVWWWWWWWWWWW."`), generando una micro-transición de `grounded` al caminar exactamente sobre la columna de la válvula | Funcionalidad intacta (la válvula es interactiva para el puzzle de vapor), solo un micro-salto de 1–2 ticks sobre ese tile | Evaluar en futura pasada de diseño de niveles si conviene que `'V'` rodeada de `'W'` herede soporte superficial de Calma |
| `OPEN-02` | **BAJO** | Verificación manual humana pendiente: sensación real de controles en GPU de escritorio, mezcla de audio audible, cooperativo local con 2 personas físicas y controles táctiles en móvil real (`360 × 640`) | Pruebas automatizadas en Chrome CDP cubren lógica, FPS de simulación, memoria/partículas y capturas, pero no percepción humana/táctil | Ejecutar sesión breve de playtest humano antes de publicar en itch.io / Vercel |
| `OPEN-03` | **BAJO** | `tools/build_tomas_and_bosses_v2.mjs` referencia los JPEG fuente generados en el directorio de artefactos local para regeneración | No afecta al juego ni a `./build` ni al ZIP de itch.io (ya contienen los PNG horneados finales) | Si se desea archivar las hojas maestras JPEG en el repo, copiarlas a `docs/character_boss_rework/sources/` en una tarea dedicada |
