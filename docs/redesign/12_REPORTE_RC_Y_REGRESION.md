# EMO-SHIFT TRAVEL — Reporte de Regresión Total y Release Candidate (Prompt 12)

**Etapa:** Prompt 12 — Audio, accesibilidad, documentación final, optimización de `./build` y verificación integral Release Candidate  
**Fecha:** 2026-12-19  
**Entorno verificado:** Windows 11 · Node.js `v26.14.0` · Google Chrome `159.0.8154.58` (headless CDP)  
**Fuente de verdad:** Raíz del repositorio (`index.html`, `js/`, `css/`, `assets/`) · Publicación regenerada en `./build` vía `node scripts/sync-build.mjs`.

---

## 1. Resumen de cambios finales de Prompt 12
- **Audio y mezcla ([js/02_audio.js](file:///c:/Users/jeiro/Documents/Carpincho%20Emo%20shift/Emo_shift_travel/js/02_audio.js)):**
  - Añadido `DynamicsCompressorNode` en el bus maestro (`threshold: -10 dB`, `ratio: 6`, `attack: 4 ms`, `release: 120 ms`) para evitar saturación/clipping en secuencias intensas de combate y jefes.
  - Añadido espaciado mínimo anti-saturación (`_lastSfxAt`) en `Audio.sfx()` (`140 ms` para `steam`/`wind`, `45 ms` para `land`/`menu`/`crouch`, `28 ms` para el resto).
- **Documentación pública sincronizada:** actualizados [README.md](file:///c:/Users/jeiro/Documents/Carpincho%20Emo%20shift/Emo_shift_travel/README.md) (`npm run check:js`, `npm run build:web`, referencia a `docs/redesign/`) y [MANUAL_COMPLETO_DEL_JUEGO.md](file:///c:/Users/jeiro/Documents/Carpincho%20Emo%20shift/Emo_shift_travel/MANUAL_COMPLETO_DEL_JUEGO.md) (mapa de 5 Tramos, 11 estaciones de NPC `Q`, 19 fragmentos de lore sobre suelo).
- **Paquete `./build` optimizado:** regenerado desde la raíz excluyendo recursos de desarrollo y duplicados no cargados en runtime (`assets/music/` duplicado, `screenshots/`, `promo/`, `palettes/`, `objects/`, `sprites/`, `icons/`, `characters/` y 3 scripts no cargados), sin eliminar ningún archivo de la raíz ni tocar [EmoShiftTravel_v13.28.zip](file:///c:/Users/jeiro/Documents/Carpincho%20Emo%20shift/Emo_shift_travel/EmoShiftTravel_v13.28.zip).

---

## 2. Matriz completa de regresión ejecutada sobre `./build/index.html`

| Suite | Casos | Resultado | Errores consola | Excepciones | HTTP ≥ 400 |
|---|---:|---|---:|---:|---:|
| **Sintaxis (`node scripts/sync-build.mjs --check-only`)** | `48/48` scripts | **PASS** | 0 | 0 | — |
| **Release Candidate (`RC-01..RC-06`, P07–P12)** | `6/6` | **PASS** | 0 | 0 | 0 |
| **Mapa de Campaña (`MAP-01..MAP-08`, P05)** | `8/8` | **PASS** | 0 | 0 | 0 |
| **Gameplay y Físicas (`TST-01..TST-14`, P04)** | `14/14` | **PASS** | 0 | 0 | 0 |
| **Validador BFS de los 30 mapas (raíz y `./build`)** | `30/30` | **PASS** | — | — | — |
| **Auditoría de Fragmentos de Lore (`TILE=28`)** | `19/19` grounded | **PASS** | — | — | — |
| **NPC Recuerdo de Tomás (`Q` ↔ diálogos)** | `11/11` activos | **PASS** | — | — | — |

### Detalle de `RC-01` a `RC-06`
- **RC-01 (`PASS`):** Prólogo (`15/15` beats emparejados en `STORY_ANIMS`), 30 recuerdos (`MEMORIES_BY_LEVEL`) y Finales A/B/C 100 % alineados al canon oficial (`0` menciones a coma/accidente/jerga/PTS); `#storyQte` oculto (`triggerStoryQTE() === false`); `0` apariciones visibles de `TRISTEZA` en Bestiario y Lore; reactividad emocional del Bestiario normalizada y operativa.
- **RC-02 (`PASS`):** `S1` (`H=0`) y `S3` (`H=0`) superables con Ira + Calma tras `L6`; `19/19` fragmentos de Lore sobre suelo alcanzable (`insideSolid=0`, `floating=0`); 4 carteles tutoriales emocionales (`L2, L4, L7, L15`) presentes.
- **RC-03 (`PASS`):** `11/11` niveles con `'Q'` (`L1, L4, L7, L10, L11, L13, L15, L16, L20, L24, S5`) activan `BrotherNPC` con diálogos `first` y `repeat` propios.
- **RC-04 (`PASS`):** `Escape` universal cierra limpiamente `8/8` overlays secundarios hacia menú principal; `renderPauseControls()` muestra dinámicamente `Agacharse`, `Inventario` y `Poción`.
- **RC-05 (`PASS`):** `Audio.init()` configura el compresor/limitador y `Audio.sfx()` aplica throttle anti-saturación.
- **RC-06 (`PASS`):** Mapa en móvil `360 × 640` sin desbordamiento horizontal (`shellW=337 <= 360`) y `0` HTTP 404 en el paquete `./build` optimizado.

---

## 3. Lista de comprobación manual recomendada antes de publicar públicamente
1. **Playtest humano completo (1P + 1 sesión breve co-op local 2P):** validar tacto final en teclado físico y mezcla audible con altavoces/auriculares.
2. **Prueba táctil en dispositivo físico:** abrir `index.html` o la URL de GitHub Pages en un teléfono real (`360 × 640`) y verificar desplazamiento del mapa y botones virtuales.
3. **Cierre editorial/legal externo:** confirmar si se conserva la marca `Clarity` en `index.html` (`L48–49`, `L240–241`) y completar la tabla de créditos de recursos externos de `itch.io` según [10_INVENTARIO_ARTE_Y_LICENCIAS.md](file:///c:/Users/jeiro/Documents/Carpincho%20Emo%20shift/Emo_shift_travel/docs/redesign/10_INVENTARIO_ARTE_Y_LICENCIAS.md).
