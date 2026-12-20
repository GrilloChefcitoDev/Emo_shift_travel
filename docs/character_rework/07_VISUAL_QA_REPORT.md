# REPORTE DE QA VISUAL — NARA v2, ANCLAJES Y SISTEMA DE OBJETOS

**Artefacto verificado:** `./build` servido en HTTP real (`1280 × 720` y `640 × 360`) + `tools/nara_preview.html` (`1000 × 600`) con Chrome Headless CDP.  
**Compilación y empaquetado:** `npm run package:itch` → `54/54` JS verificados sin error de sintaxis, `./build` regenerado, `dist/emo-shift-travel-itchio.zip` (`436` archivos, `31.20 MB` ZIP / `32.60 MB` extraído, `index.html` en raíz exacta, `tools/` excluido de producción).

## 1. Matriz de criterios de aceptación (estado verificado)
| Categoría | Criterio | Estado | Evidencia verificada |
|---|---|---|---|
| **Nara** | Identidad propia reconocible (Terraria × Voxel 2D) | **aprobado** | `nara_concept_sheet.jpg`, `01_gameplay_L1_nara_v2.png`, `02_personalizar_nara_v2.png` |
| **Nara** | Nivel de detalle, volumen por planos y luces/sombras superior al sprite anterior | **aprobado** | Celda `64 × 64` (altura útil `46 px` vs ~`28 px` anterior), comparativa `before/` vs `after/` |
| **Nara** | Lectura nítida a tamaño real (`1280 × 720`) y ventana pequeña (`640 × 360`) | **aprobado** | `01_gameplay_L1_nara_v2.png` y `07_resolucion_pequena_640x360.png` |
| **Animación** | `19` estados / `27` frames con `root = (32, 58)` estable y línea de suelo fija | **aprobado** | `NARA-T02` (`19/19`), `qa_anchors_and_combos.png` |
| **Animación** | Cabello, bufanda y ropa acompañan el movimiento sin vibración | **aprobado** | `nara_master_sheet.png`, `qa_anchors_and_combos.png` |
| **Objetos y cosméticos** | Centrados sobre su anclaje real (`head`, `back`, `handFront`) en reposo, carrera, salto, dash y agachada | **aprobado** | `NARA-T03` (`headDropsPx=12` en crouch), `qa_anchors_and_combos.png`, `06_dev_preview_tool.png` |
| **Objetos y cosméticos** | Simetría Este/Oeste en las `8` siluetas de atuendo, `7` bufandas, `6` gorros, `2` espaldas y `5` objetos | **aprobado** | `NARA-T04` (`36/36`), `02_personalizar_nara_v2.png` |
| **Objetos y cosméticos** | Coherencia visual entre Tienda, Inventario, Personalización, Gameplay y Cinemáticas | **aprobado** | `05_tienda_e_inventario_iconos.png`, `02_personalizar_nara_v2.png`, `04_cinematica_nara_v2.png` |
| **Técnica** | Hitbox física sin alterar (`18 × 26` / `18 × 16`) | **aprobado** | `NARA-T03` (`hitW=18, hitH=26, crouchH=16`) |
| **Técnica** | Sin errores de consola, sin 404s, sin regresiones en campañas/guardado/itch.io | **aprobado** | `NARA-T01..T06` (`6/6 PASS`) + `POL-T01..T12` (`12/12 PASS`) |
| **Validación humana** | Prueba subjetiva en vivo por el autor con teclado real en movimiento continuo | **pendiente** | Requiere prueba directa del autor tras abrir el build/Vercel/itch.io |

## 2. Comparativa Antes / Después (capturas en `docs/character_rework/screenshots/`)
| Vista | Antes (`screenshots/before/`) | Después (`screenshots/after/`) |
|---|---|---|
| **Personalización y accesorios** | `before/03_personalizar_nara_capas.png` (sprite `48×48` pequeño, gorra sobredimensionada/desplazada, abrigo solo recolor) | `after/02_personalizar_nara_v2.png` (Nara `64×64` con buzo+capucha real, gorra ceñida, mochila atrás y farol en mano) |
| **Gameplay `L1` Refugio** | `before/02_L1_refugio_nara_notas.png` | `after/01_gameplay_L1_nara_v2.png` (Nara v2 con gorra, mochila y escudo Aegis junto a Doña Carmen y Tomás) |
| **Cinemática narrativa** | `before/05_cinematica_proyeccion_tomas.png` | `after/04_cinematica_nara_v2.png` (Nara v2 sosteniendo el Walkman de Tomás frente a Proyección de Tomás) |
| **Tienda e iconos** | Iconos genéricos compartidos | `after/05_tienda_e_inventario_iconos.png` (PNG reales `32×32` idénticos a los objetos del mundo) |
| **Inspección de anclajes** | No existía visor ni atlas de anclajes | `qa_anchors_and_combos.png` y `after/06_dev_preview_tool.png` (`tools/nara_preview.html`) |

## 3. Defectos abiertos
- **Bloqueantes / Críticos / Altos:** `0`
- **Nota honesta:** Se validó con pruebas automatizadas y capturas reales en `1280 × 720` y `640 × 360`; la prueba manual continua con teclado físico queda marcada como **pendiente** para revisión directa del autor.
