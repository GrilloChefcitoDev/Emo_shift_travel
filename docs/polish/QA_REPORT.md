# REPORTE DE QA — PULIDO NARRATIVO, ARTÍSTICO, SPRITES PNG Y MENÚ DE PAUSA

**Artefacto verificado:** `./build` servido en `/` (Vercel) y `/html/12345/` (itch.io) con Chrome Headless CDP (`1280 × 720`).  
**Paquete itch.io validado:** `dist/emo-shift-travel-itchio.zip` (`31.09 MB` ZIP / `32.44 MB` extraído, `410` archivos, ruta máx. `52` chars, `index.html` en raíz exacta, `56/56` refs verificadas).

## Matriz de pruebas automatizadas (`test_polish_suite.js`)
| ID | Prueba | Resultado | Evidencia |
|---|---|---|---|
| `POL-T01` | Carga limpia Vercel `/` sin errores/404 | **PASS** | `errors=0, 404s=0` |
| `POL-T02` | Mapa: notas pixel-art reemplazan triángulos SVG y `◆◇◈` | **PASS** | `noteImgs=58, svgPolygons=0, noDiamonds=true` |
| `POL-T03` | Advertencia de contenido sensible + toggles de cuidado | **PASS** | `#contentWarningOverlay`, `cwSoften`, `cwSkipSeen` |
| `POL-T04` | Nara PNG real (17 poses) + 5 accesorios PNG + 6 NPCs PNG cargados | **PASS** | `17/17` poses, `accLoaded=5`, `npcsLoaded=6` + `03_personalizar_nara_capas.png` |
| `POL-T05` | Refugio `L1`: Doña Carmen PNG, Proyección Tomás PNG, banca curativa, criaturas y notas | **PASS** | `healedHp=2`, `DOÑA CARMEN` + `02_L1_refugio_nara_notas.png` |
| `POL-T06` | 5 Refugios sociales (`L1, L4, L7, L10, L20`) y 3 habitantes nuevos | **PASS** | `6` encuentros, `carmen/mateo/beto` en `soulsMet` |
| `POL-T07` | 4 Bosses PNG reales (incl. Espejo Roto nuevo) + Menú de Pausa estructurado | **PASS** | `24/24` bosses, `groups=2`, línea de estado viva + `04_boss_unificado_L3.png`, `10_boss_espejo_roto.png`, `09_menu_pausa_limpio.png` |
| `POL-T08` | Canon Proyección de Tomás + cinemática analógico-liminal + `seenCinematics` | **PASS** | `hasProjection=true`, `savedSeen=true` + `05_cinematica_proyeccion_tomas.png` |
| `POL-T09` | Tienda e Inventario con iconos pixel-art unificados | **PASS** | `6` iconos tienda, `3` reliquias pixel-art + `07_tienda_iconos_unificados.png` |
| `POL-T10` | Diario del Andén con las 7 almas y habitantes | **PASS** | `7` fichas + `08_diario_7_habitantes.png` |
| `POL-T11` | Guardado `SAVE_VERSION = 11` y migración `v10 -> v11` | **PASS** | `version=11`, datos `v10` intactos |
| `POL-T12` | itch.io subpath `/html/12345/` con los 4 módulos nuevos | **PASS** | `itchOk=true, newErrors=0` |

## Limitaciones honestas (pendiente de validación humana)
- Prueba subjetiva de ritmo y sensación de juego completa con teclado físico.
- Escucha de mezcla de audio en parlantes/auriculares reales.
- Prueba presencial de Co-op local entre dos jugadores y uso táctil en smartphone real.
