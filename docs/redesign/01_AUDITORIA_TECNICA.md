# 01 — Auditoría Técnica de EMO-SHIFT TRAVEL

**Fecha de auditoría:** 2026-12-19  
**Etapa:** Prompt 01 — Auditoría técnica, identificación de la versión ejecutable y saneamiento inicial  
**Alcance:** Solo lectura, diagnóstico, pruebas reproducibles y documentación. **No se modificó código del juego, mapas, sprites, interfaz ni archivos ZIP históricos.**

---

## 1. Resumen ejecutivo

EMO-SHIFT TRAVEL es un juego web 2D de plataformas, exploración y aventura narrativa implementado en **HTML5, CSS3, JavaScript vanilla sin bundler y Canvas 2D** a resolución lógica fija de `960 × 540 px` con tiles de `28 × 28 px` y paso fijo de simulación a `60 Hz` (`1000/60 ms`).

La auditoría forense detectó **un desfase crítico entre la copia que se prueba localmente y la copia que se publica en GitHub Pages**:

1. **La raíz del repositorio (`index.html`, `js/`, `css/`, `assets/`) es la versión más reciente y un superconjunto funcional de `build/`.** Contiene todas las mejoras de la Parte 1 Narrativa (`v13.28`), todas las mejoras de la Parte 2 de diseño y arte (`v13.29`) y, además, los cambios posteriores del commit `ff6ee5cd` (`claude version`, `2026-12-06 10:22`), que modificaron `index.html`, `css/styles.css` y **26 de los 50 archivos de `js/`** (Estrellas Corazón, HUD de combo, temporizador de nivel, QTE del prólogo, inventario de 3 pestañas, puesto animado de tienda, créditos con viaducto interactivo, clima/partículas expandido y reconstrucción mejorada de niveles).
2. **La carpeta `build/` está congelada en `v13.29`** (commit `6bb1b19a`, `2026-12-06 08:29–08:53`), pero **GitHub Pages (`.github/workflows/deploy-pages.yml`) publica `./build`**. Por tanto, lo que se despliega automáticamente en producción **no coincide** con la raíz local ni con lo que sirven `server.js` o `vercel.json`.
3. **El archivo `EmoShiftTravel_v13.28.zip`** (40.1 MB, `2026-12-06 02:17`) corresponde al snapshot anterior a la Parte 2 (`commit 598f6e65`): coincide con `build/` en 55 de 58 archivos de código/configuración y difiere únicamente en `05_levels.js`, `09_world_art.js` y `14_render.js`. El archivo **`EmoShiftTravel_v13.29.zip` no existe** dentro del repositorio actual, aunque es referenciado por `PART2_COMPLETE.md`.
4. **En ejecución real (Chrome 159 headless a `1280 × 720` y `960 × 540`)**, tanto la raíz como `build/` arrancan sin errores de consola, sin excepciones JS y sin peticiones HTTP fallidas, cargan los 30 mapas (`120 × 18`), inicializan los 4 jefes y responden a movimiento, salto, dash, emociones, pausa, tienda, inventario, bestiario, NPC del hermano y cooperativo local.
5. **Se detectaron defectos funcionales reales confirmados en código y runtime**, entre ellos:
   - El **Bestiario** (`37_bestiary.js`) y los **Fragmentos de Lore** (`38_lore_fragments.js`) **no persisten** al recargar porque `06_game_state.js` no serializa `bestiaryData` ni `loreFragmentsData`. Tampoco se restaura `stats.endingsSeen`.
   - `checkEmotionUnlockOnLevelComplete()` en `07_player.js` compara `getMaxChapterReached()` consigo mismo tras ya haber agregado el nivel completado, por lo que **nunca dispara** la notificación de nueva emoción.
   - De los **19 fragmentos de lore** existentes (la doc afirma 24), **3 caen dentro de tiles sólidos `#`** (`L1_wall_01`, `L13_valve_01`, `L16_root_01`) y **15 flotan en el aire** por usar coordenadas fijas basadas en `32 px` en lugar de `28 px` y sin acoplarse a la geometría reconstruida.
   - **Conflicto narrativo mayor código vs manual:** `MANUAL_COMPLETO_DEL_JUEGO.md` y `README.md` describen a **Tomás** en el hospital y a **Nara** esperando noticias; sin embargo, `js/16_cinematics.js` (`STORY_INTRO` y `showFinalCinematic`) sigue ejecutando el guion anterior donde **Nara está en coma en el hospital** y Tomás cuida de ella.
   - Precios duplicados e inconsistentes entre el menú **Mejoras** (`UPGRADES.costs`) y la **Tienda** en nivel (`SHOP_ITEMS.price`).
   - `resetAllProgress()` no borra `keepsakesFound`, `brotherTalked`, `bossIntroSeen` ni `endingsSeen`.

---

## 2. Flujo real de ejecución y copias existentes

El detalle exhaustivo de hashes, versiones y estrategia de publicación está en [01_VERSIONES_Y_DESPLIEGUE.md](01_VERSIONES_Y_DESPLIEGUE.md). En resumen:

| Entorno / mecanismo | Carpeta servida | HTML de entrada | Estado real observado |
|---|---|---|---|
| Apertura local directa (`index.html`) | Raíz (`/`) | `index.html` | Versión más reciente (post-v13.29 / commit `ff6ee5cd`) |
| `node server.js` (`npm run dev` / `start`) | Raíz (`/`) | `index.html` | **No ejecutable aún** sin `npm install` (`node_modules/` ausente) |
| Vercel (`vercel.json`) | Raíz (`/`) | `index.html` | Sirve raíz (sin `outputDirectory`) |
| GitHub Pages (`.github/workflows/deploy-pages.yml`) | `./build` | `build/index.html` | **Desfasado en `v13.29`** (faltan 26 JS, `index.html` y `css/styles.css` actualizados) |
| Archivo histórico `EmoShiftTravel_v13.28.zip` | Snapshot ZIP | `index.html` interno | Snapshot `v13.28` (solo lectura; 504 entradas) |
| Archivo histórico `EmoShiftTravel_v13.29.zip` | — | — | **Ausente** en el repositorio |

**Comparación cuantitativa Raíz vs `build/`:**
- `js/` vs `build/js/`: **50 archivos en ambas carpetas** (0 exclusivos de raíz, 0 exclusivos de build). **24 idénticos por SHA-256**, **26 distintos** (en todos los casos la raíz es más reciente, `2026-12-06 10:22`).
- `css/`: `css/styles.css` difiere (107,733 B en raíz vs 87,083 B en `build/`); `css/presskit.css` es idéntico.
- `index.html`: difiere (25,015 B en raíz vs 22,015 B en `build/`). Ambos cargan los **mismos 47 `<script>` en el mismo orden exacto**; los otros 3 archivos en `js/` (`05_sprites_data.js`, `05b_assets_data.js`, `presskit.js`) **no son cargados** por ningún HTML del juego.
- `assets/` vs `build/assets/`: **441 de 441 archivos idénticos por SHA-256**. Sin embargo, existen redundancias internas (`assets/music/` con 2 MP3 no usados frente a `assets/musica/` con 9 MP3 activos; 3 ZIPs fuente en `assets/bosses/source_archives/`).

---

## 3. Auditoría de niveles y progresión (`js/05_levels.js`, `15_level_manager.js`, `20_screens.js`)

### 3.1 Inventario verificado de los 30 niveles

Todos los 30 mapas existen en `LEVELS`, tienen dimensiones exactas de `120 × 18` tiles (`3360 × 504 px`) y pasan el validador BFS de conectividad estática sin errores.

- **24 niveles de campaña/ruta:** `L1` a `L24`.
- **6 niveles secretos:** `S1` a `S6` (todos con `isSecret: true`).
- **4 jefes (`isBoss: true`):**
  - `L3` — **ECO MENOR** (`bossType: 'menor'`, HP base `8`)
  - `L6` — **GUARDIÁN DEL SILENCIO** (`bossType: 'guardian'`, HP base `14`)
  - `L9` — **ESPEJO ROTO** (`bossType: 'espejo'`, HP base `6`)
  - `L12` — **LA VOZ ORIGINAL** (`bossType: 'final'`, `isFinal: true`, `isCampaignFinal: true`, HP base `20`)
- **6 niveles etiquetados explícitamente como `isRoute: true`:** `L13`, `L14`, `L17`, `L18`, `L22`, `L23`. (Nota: `L15`, `L16`, `L19`, `L20`, `L21`, `L24` forman ramas/desvíos en el grafo pero **no** tienen `isRoute: true`).
- **Reliquias físicas en mapa (tile `R`):** solo presentes en `L22`, `L23` y `L24` (1 por nivel; requisito para el Final C).
- **Metadatos `keepsakeName`/`keepsakeText`:** presentes solo en **21 de 30 niveles** (faltan en `L17`, `L18`, `L19`, `L20`, `L21`, `S3`, `S4`, `S5`, `S6`), contradiciendo `NARRATIVE_SECTION_COMPLETE.md` que declara los 30.
- **Reconstrucción procedural (`rebuildLevelRoute`):** 26 de 30 niveles se reconstruyen en tiempo de carga desde `LEVEL_DESIGN_PROFILES`; solo 4 conservan su mapa ASCII sin reconstruir (`L3`, `L9`, `L12` — arenas de jefe — y `L19`, plano manual dedicado). En la raíz, `rebuildLevelRoute` fue mejorada respecto a `build/` (puentes elevados `H`/`Y`, columnas verticales de viento `^`, arcos de compuerta `G` con botón `O` garantizado y barreras `B` de 2 tiles en carril principal).

### 3.2 Tabla completa de los 30 IDs, metadatos y conexiones reales

| ID | Nombre | World | Emoción | Flags en código | Destino real (`next` / `LEVEL_NEXT`) | Fuente del enlace | F / C / E / R / M / Q | Keepsake meta |
|---|---|---:|---|---|---|---|---|---|
| `L1` | ANDÉN CERO | 1 | `ira` | campaña | `L2` | `LEVEL_NEXT` | 6 / 3 / 3 / 0 / 0 / 1 | Sí |
| `L2` | VÍAS OLVIDADAS | 1 | `ira` | campaña | `L3` | ambos | 9 / 4 / 4 / 0 / 0 / 0 | Sí |
| `L3` | ECO MENOR | 1 | `ira` | `isBoss (menor)` | `L4` | `LEVEL_NEXT` | 0 / 1 / 2 / 0 / 0 / 0 | Sí |
| `L4` | ESTACIÓN MAREA | 2 | `calma` | campaña | `L5` | `LEVEL_NEXT` | 5 / 3 / 3 / 0 / 0 / 1 | Sí |
| `L5` | CAVERNAS REFLECTANTES | 2 | `calma` | campaña | `L6` | `LEVEL_NEXT` | 4 / 3 / 3 / 0 / 1 / 0 | Sí |
| `L6` | GUARDIÁN DEL SILENCIO | 2 | `ira` | `isBoss (guardian)` | `["L15","L17"]` | `LEVEL_NEXT` | 4 / 2 / 0 / 0 / 0 / 0 | Sí |
| `L15` | DEPÓSITO DE AGUA | 2 | `calma` | campaña | `L7` | `LEVEL_NEXT` | 5 / 4 / 3 / 0 / 0 / 1 | Sí |
| `L17` | CÁMARAS DE CONTROL | 3 | `ira` | `isRoute` | `L18` | ambos | 4 / 3 / 3 / 0 / 0 / 0 | No |
| `L18` | PASILLO DE LO NO DICHO | 3 | `miedo` | `isRoute` | `L7` | ambos | 4 / 4 / 3 / 0 / 0 / 0 | No |
| `L7` | VOLTAJE NOCTURNO | 3 | `miedo` | campaña | `L8` | `LEVEL_NEXT` | 5 / 4 / 1 / 0 / 1 / 1 | Sí |
| `L8` | PASILLO INVERSO | 3 | `ira` | campaña | `L9` | `LEVEL_NEXT` | 6 / 3 / 3 / 0 / 0 / 0 | Sí |
| `L9` | ESPEJO ROTO | 3 | `miedo` | `isBoss (espejo)` | `["L10","L13"]` | solo `obj.next` | 0 / 1 / 2 / 0 / 0 / 0 | Sí |
| `L13` | ESTACIÓN ESPEJO | 3 | `miedo` | `isRoute` | `L10` | ambos | 4 / 3 / 3 / 0 / 1 / 0 | Sí |
| `L10` | BRISA ALTA | 4 | `alegria` | campaña | `["L11","L16"]` | `LEVEL_NEXT` | 8 / 4 / 4 / 0 / 1 / 0 | Sí |
| `L16` | JARDÍN DE VUELTA | 4 | `alegria` | campaña | `L11` | `LEVEL_NEXT` | 6 / 3 / 5 / 0 / 1 / 1 | Sí |
| `L11` | CUMBRE TORMENTOSA | 4 | `alegria` | campaña | `["L12","L14","L19"]` | ambos | 3 / 4 / 2 / 0 / 0 / 0 | Sí |
| `L14` | VÍA DEL CIELO | 4 | `alegria` | `isRoute` | `L12` | ambos | 4 / 4 / 3 / 0 / 0 / 0 | Sí |
| `L19` | DESCENSO DE LO PENDIENTE | 4 | `ira` | campaña (manual) | `L20` | ambos | 8 / 4 / 3 / 0 / 0 / 0 | No |
| `L20` | SALA DE ESPERA | 2 | `calma` | campaña | `L21` | ambos | 3 / 2 / 1 / 0 / 0 / 0 | No |
| `L21` | LA LLAMADA QUE SÍ LLEGA | 3 | `miedo` | campaña | `["L22","L23"]` | `LEVEL_NEXT` | 3 / 3 / 1 / 0 / 0 / 0 | No |
| `L22` | ARCHIVO DE LAS VOCES | 4 | `calma` | `isRoute` | `L24` | `LEVEL_NEXT` | 4 / 4 / 2 / 1 / 0 / 0 | Sí |
| `L23` | PATIO ENTRE ESTACIONES | 4 | `alegria` | `isRoute` | `L24` | `LEVEL_NEXT` | 4 / 4 / 2 / 1 / 0 / 0 | Sí |
| `L24` | ANDÉN DE LA MAÑANA | 5 | `miedo` | campaña | `L12` | `LEVEL_NEXT` | 4 / 4 / 1 / 1 / 0 / 0 | Sí |
| `L12` | LA VOZ ORIGINAL | 4 | `ira` | `isBoss (final)`, `isFinal`, `isCampaignFinal` | `undefined` (Final) | ninguno | 0 / 1 / 2 / 0 / 0 / 0 | Sí |
| `S1` | HABITACIÓN 0 | 1 | `miedo` | `isSecret` | `L1` | `LEVEL_NEXT` | 4 / 2 / 8 / 0 / 0 / 0 | Sí |
| `S2` | VACÍO ETERNO | 1 | `alegria` | `isSecret` | `L12` | `LEVEL_NEXT` | 6 / 3 / 3 / 0 / 0 / 0 | Sí |
| `S3` | ANDÉN NEGATIVO | 1 | `miedo` | `isSecret` | `L1` | `LEVEL_NEXT` | 7 / 3 / 5 / 0 / 0 / 0 | No |
| `S4` | LA ÚLTIMA CINTA | 1 | `ira` | `isSecret` | `L12` | `LEVEL_NEXT` | 5 / 5 / 4 / 0 / 0 / 0 | No |
| `S5` | RAÍCES DEL PRISMA | 5 | `miedo` | `isSecret` | `L9` | ambos | 6 / 3 / 3 / 0 / 0 / 0 | No |
| `S6` | HOYO NEGRO | 5 | `ira` | `isSecret` | `null` (selector) | `LEVEL_NEXT` | 8 / 3 / 10 / 0 / 0 / 0 | No |

*Leyenda de conteos: `F` fragmentos, `C` checkpoints, `E` enemigos, `R` reliquia opcional, `M` tienda, `Q` NPC hermano.*

### 3.3 Reglas de progresión, desbloqueo y retornos verificadas en código

1. **Qué decide realmente la progresión jugable (`15_level_manager.js:365-387`):** `completeLevel()` evalúa primero `cur.next` (si existe en el objeto `LEVELS[key]`) y, en su defecto, `LEVEL_NEXT[key]`. Todos los destinos válidos se añaden a `Game.unlockedLevels`. Nunca usa el orden de `Object.keys(LEVELS)` ni `LEVEL_SELECT_ORDER`.
2. **Qué decide el orden visual del selector (`20_screens.js:165-275`):** `LEVEL_SELECT_ORDER` actúa como desempate secundario; el layout del mapa se agrupa primero por `LEVELS[key].world` (Zonas `01` a `05`) y dentro de cada zona por orden topológico (`getJourneyRanks`).
   - **Hallazgo UX importante:** como `L19` (`W4`) → `L20` (`W2`) → `L21` (`W3`) → `L22`/`L23` (`W4`) → `L24` (`W5`) → `L12` (`W4`) saltan hacia atrás y hacia adelante entre valores de `world`, el selector actual traza conectores largos que cruzan varias zonas verticalmente.
3. **Desbloqueo de secretos (duplicado en `15_level_manager.js:287-298` y `20_screens.js:168-192`):**
   - `S1`: ≥ 6 niveles no secretos completados.
   - `S2`: `L12` completado.
   - `S3`: `L6` completado.
   - `S4`: `L9` completado.
   - `S5`: `L9` completado.
   - `S6`: `L12` completado.
4. **Retorno desde secretos (`15_level_manager.js:447-454`):**
   - Si se entra desde el modal de desvío entre niveles (`openTravelRoute`), `Game.secretReturnOptions` / `Game.secretReturnLevel` **sobrescribe** el destino y devuelve al jugador al punto de desvío original.
   - Si se entra desde el mapa global (`showLevelSelect`), se usa `LEVEL_NEXT`: `S1 → L1`, `S3 → L1`, `S2 → L12`, `S4 → L12`, `S5 → L9`, `S6 → null` (abre el selector).
   - **Inconsistencia detectada:** `SECRET_ROUTE_STOPS` (`15_level_manager.js:282`) ofrece `S2` al salir de `L19` (aunque `S2` exige haber completado `L12`), mientras `secretAnchors` (`20_screens.js:197`) ancla `S2` a `L12`. Además, `S6` no aparece en `SECRET_ROUTE_STOPS`.
5. **Desbloqueo de emociones (`07_player.js:1251-1272`):** basado en `getMaxChapterReached()` (mayor `world` alcanzado/completado): W1 = Ira, W2 = +Calma/Tristeza, W3 = +Miedo, W4 = +Alegría.

---

## 4. Auditoría de calidad y pruebas ejecutadas

### 4.1 Comandos ejecutados y resultados

| # | Prueba / Comando exacto | Resultado | Detalle |
|---|---|---|---|
| 1 | `npm run build` (`node --check server.js`) | **PASÓ** (código 0) | Sintaxis de `server.js` válida. |
| 2 | `npm run lint` (`node --check server.js`) | **PASÓ** (código 0) | Idéntico a `build`; no existe linter real (ESLint). |
| 3 | `node --check` sobre los 50 archivos de `js/`, los 50 de `build/js/`, `server.js` y `server/relay.js` | **PASÓ** (102/102 OK) | 0 errores de sintaxis en todo el repositorio. |
| 4 | Comparación SHA-256 `js/` vs `build/js/`, `css/`, raíz, `assets/` y `EmoShiftTravel_v13.28.zip` | **PASÓ** | 24 JS iguales, 26 JS distintos; 441/441 assets iguales; ZIP v13.28 coincide en 55/58 archivos con `build/`. |
| 5 | Port exacto en Node.js de `dev/validate_levels_v9.py` (BFS solo lectura sobre `js/05_levels.js` y `build/js/05_levels.js`) | **PASÓ** (30/30 OK en ambas copias) | 0 errores de alcanzabilidad BFS, 0 puertas bloqueadas, 0 fragmentos suspendidos. |
| 6 | Auditoría de posiciones de `LORE_FRAGMENT_CATALOG` (`js/38_lore_fragments.js`) contra las cuadrículas reales de `js/05_levels.js` | **HALLAZGOS** (19 fragmentos) | **3 dentro de piedra sólida `#`**, **15 flotando en aire**, solo 1 sobre superficie firme. |
| 7 | Auditoría en navegador real: Chrome headless `Chrome/159.0.8154.58` vía CDP sobre HTTP local (`1280 × 720`) en `/index.html` y `/build/index.html` | **PASÓ** (0 errores consola / 0 excepciones / 0 404) | Verificados: menú, canvas `960×540`, 30 niveles cargan sin error, 4 jefes inicializan, movimiento/salto/dash/bloqueo emocional/pausa/bestiario/inventario/tienda/co-op local. En `build/` el mapa solo dibujó 2 enlaces SVG (por culling agresivo del viewport) frente a 29 en raíz. |
| 8 | Auditoría en navegador real: Chrome headless `Chrome/159.0.8154.58` a `960 × 540` en `/index.html` | **HALLAZGOS CONFIRMADOS** | Confirmados: guardado básico OK, NPC Tomás OK, checkpoint OK, modal de bifurcación OK, controles persistentes OK, sin `tooSmallNotice`. **Confirmados fallos:** `bestiaryPersisted: false`, `lorePersisted: false`, `resetAllProgress()` deja `keepsakesFound` y `brotherTalked` sin limpiar. |

### 4.2 Pruebas existentes que NO pudieron ejecutarse y motivo

| Herramienta / Prueba | Motivo por el que no pudo ejecutarse | Mitigación aplicada |
|---|---|---|
| `py dev/validate_levels_v9.py` | **No hay intérprete de Python instalado** en el equipo (`py` devolvió `No installed Python found!`, `python` es alias de Microsoft Store sin acceso). | Se ejecutó un port fiel de solo lectura del algoritmo BFS exacto en Node.js (`v26.14.0`) desde `scratch/`. |
| `py dev/test_v9_full.py` | Requiere Python + `playwright` (ausentes en el entorno). | Se ejecutó una batería equivalente en Chrome headless `159.0.8154.58` vía Node.js + CDP. |
| `npm run dev` / `node server.js` y `node server/relay.js` | **`node_modules/` no está instalado** en la raíz ni en `server/` (`express` y `ws` ausentes; no se instalaron dependencias para respetar el modo auditoría). | Se validó sintaxis con `node --check` y se sirvió contenido estático con el módulo nativo `http` de Node para pruebas de navegador. |
| `git status` / `git log` vía CLI | El binario `git` no está en el `PATH` del entorno. | Se inspeccionaron en modo lectura `.git/HEAD` y `.git/logs/HEAD`. |
| Pruebas manuales de game feel, combate completo de jefes, audio audible y multijugador online entre 2 PCs | Requieren intervención humana o 2 instancias con relay activo. | Clasificadas explícitamente en [01_INVENTARIO_DE_SISTEMAS.md](01_INVENTARIO_DE_SISTEMAS.md) como `Implementado, no verificado` o `Parcial/prototipo`. |

### 4.3 Limitaciones críticas de los validadores estáticos del proyecto

1. **El validador BFS (`validate_levels_v9.py`) NO modela física real:** permite teletransportarse en una caja de `dx ∈ [-5, 5], dy ∈ [0, 4]` (o `dy ≤ 7` con doble salto) sin comprobar arcos parabólicos, techos intermedios, velocidad horizontal, fricción ni timing de coyote/buffer. Que un nivel marque `OK` en BFS **no garantiza** que el salto sea físicamente cómodo, legible ni divertido.
2. **El BFS ignora completamente enemigos (`E`), pinchos (`X`), daños, tiendas (`M`), NPC (`Q`) y fragmentos de lore (`38_lore_fragments.js`).** Por eso marcó `30/30 OK` aunque 3 fragmentos de lore estén enterrados en piedra sólida.
3. **El BFS asume todas las habilidades desbloqueadas (`reach_full`)** al verificar niveles avanzados, pero no verifica si el jugador tiene realmente desbloqueada la emoción requerida según `isEmotionUnlocked(em)` para el `world` de ese nivel (por ejemplo, si un nivel de W1/W2 requiere Miedo o Alegría).
4. **`npm run lint` y `npm run build` solo ejecutan `node --check server.js`:** no verifican ninguno de los 50 scripts de cliente ni detectan colisiones globales (`drawNara` duplicado) ni discrepancias HTML↔JS.
