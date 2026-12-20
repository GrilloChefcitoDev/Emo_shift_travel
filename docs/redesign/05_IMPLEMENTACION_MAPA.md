# EMO-SHIFT TRAVEL — Implementación del Mapa de Campaña (Prompt 05)

**Etapa:** Prompt 05 — Rediseño funcional del mapa de campaña y navegación de niveles  
**Fecha:** 2026-12-19  
**Punto de restauración previo:** `scratch/backup_pre_p05/` (`index.html`, `css/styles.css`, `js/20_screens.js`, `js/15_level_manager.js`, `js/18_input.js`).

---

## 1. Archivos modificados y responsabilidades

### [index.html](file:///c:/Users/jeiro/Documents/Carpincho%20Emo%20shift/Emo_shift_travel/index.html)
- Reestructurado el contenedor `#levelSelect` con semántica accesible (`role="dialog"`, `aria-modal="true"`, `aria-labelledby="levelSelectTitle"`):
  - Encabezado compacto `.cmap-topbar` con título (`MAPA DE CAMPAÑA`), subtítulo dinámico de siguiente destino (`#levelSelectSubtitle`), barra de resumen de progreso (`#campaignSummary`) y botón `VOLVER [ESC]` (`#btnBackFromLevels`, preservando el ID conectado en `js/27_ui_wireup.js`).
  - Mantiene `#levelGrid` como contenedor montado por `showLevelSelect()`.

### [js/20_screens.js](file:///c:/Users/jeiro/Documents/Carpincho%20Emo%20shift/Emo_shift_travel/js/20_screens.js)
- **Definición visual topológica desacoplada de la lógica (`CAMPAIGN_ACTS`, `CAMPAIGN_SECRET_ANCHORS`):**
  - Organiza los 24 mapas de campaña/ruta en 5 Tramos secuenciales (I–V) sin alterar `LEVELS[k].world`, `LEVEL_NEXT` ni `LEVELS[k].next`.
  - En Tramo IV, `L10 → L16` se ubica en fila 0 y `L11 → L14` en fila 1, garantizando `0` enlaces ascendentes en toda la campaña.
- **Consultas vivas del grafo:**
  - `journeyTargets(key)`: lee `LEVELS[key].next` (si es propiedad propia) o `LEVEL_NEXT[key]`.
  - `getCampaignPredecessors(key)`: calcula predecesores reales desde el grafo.
  - `getSecretReturnTarget(key)`: lee el destino real de retorno de `S1..S6`.
  - `syncCampaignSecretUnlocks()`: aplica exactamente las 6 reglas de desbloqueo de secretos y persiste con `saveGame()` si se revela alguno nuevo.
  - `getRecommendedCampaignNode()`: localiza el siguiente nodo desbloqueado y pendiente (frontera real del jugador).
- **Guardia estricta de progresión (`attemptEnterCampaignNode`):**
  - Valida siempre `Game.unlockedLevels.includes(key)` antes de llamar a `startLevel(key)`. Si el nodo está bloqueado, reproduce `Audio.sfx('menuBack')`, aplica sacudida visual breve y muestra el requisito real derivado de sus predecesores.
- **Renderizado interactivo (`showLevelSelect` + `drawJourneyLinks` + `highlightCampaignEdges`):**
  - Barra de pestañas por tramo (`TODO EL VIAJE`, `I`–`V`) con atajos `1`–`6` y botón `● IR AL ACTUAL [G]`.
  - Panel inspector derecho (`#campaignDetail`, `aria-live="polite"`) con rol, estado, emoción, reliquia, mejor tiempo, retorno de secreto, botones clicables de `VIENE DE` / `LLEVA A` y botón de acción principal (`ENTRAR AL ANDÉN` / `REJUGAR` / `ESTACIÓN BLOQUEADA`).
  - SVG con marcadores direccionales (`<marker>`), estilos diferenciados por estado, carriles expresos dedicados en margen derecho para `L11 → L12` y `L14 → L12`, carriles limpios para secretos descubiertos (sin cruzar detrás de `L17`/`L18`), y resaltado dinámico de aristas entrantes/salientes al enfocar cualquier nodo.
  - Eliminada la reconstrucción del SVG en cada `scroll`; ahora solo se dibuja en montaje, cambio de filtro y `ResizeObserver`.
  - Navegación completa por teclado delegada una sola vez (`dataset.cmapKeyBound`): Flechas/WASD, `Enter`, `Tab`, `1`–`6`, `G`/`Home` y `Escape`.

### [js/15_level_manager.js](file:///c:/Users/jeiro/Documents/Carpincho%20Emo%20shift/Emo_shift_travel/js/15_level_manager.js)
- Añadida `describeRouteDestination(key, secret)` que calcula automáticamente desde el grafo real el tipo de desvío y el punto de convergencia de cada opción en una bifurcación.
- Mejorada `openTravelRoute(fromKey, mainNexts)`:
  - Conserva la transición directa inmediata cuando hay 1 sola salida no secreta.
  - En bifurcaciones (`L6`, `L9`, `L10`, `L11`, `L21`), muestra cabecera con la estación de origen, tarjetas enriquecidas con badge, subtítulo y destino de convergencia, sin revelar secretos no desbloqueados.
  - Añadido guardia `Game.unlockedLevels.includes(key)` en el clic de cada tarjeta, enfoque automático en la primera opción y navegación por teclado (`Flechas`, `Enter`, `Escape` → mapa completo).

### [css/styles.css](file:///c:/Users/jeiro/Documents/Carpincho%20Emo%20shift/Emo_shift_travel/css/styles.css)
- Añadido bloque dedicado de Prompt 05 (paleta nocturna unificada de pizarra, latón y cobre), anulando reglas heredadas conflictivas (`::after` duplicado en `.completed`, `opacity: 1` en `.locked`, fondo translúcido excesivo en `.route-choice-overlay`).
- Media queries limpias para `≤ 900 px` (inspector apilado abajo) y `≤ 680 px` (compactación de cabecera y nodos manteniendo objetivos táctiles `≥ 51 px`).

### Regeneración de `./build`
- Ejecutado `node scripts/sync-build.mjs`: `48/48` scripts válidos (`index.html sha256=33088e6ef5dd`), paridad total entre raíz y `./build`.

---

## 2. Elementos no modificados (intactos por alcance)
- Geometría de los 30 mapas en [js/05_levels.js](file:///c:/Users/jeiro/Documents/Carpincho%20Emo%20shift/Emo_shift_travel/js/05_levels.js) (cero modificaciones).
- Lógica de físicas, movimiento, emociones, enemigos y jefes validada en Prompt 04.
- Assets, sprites, audio, cinemáticas (`16_cinematics.js`), inventario, tienda y `EmoShiftTravel_v13.28.zip`.
