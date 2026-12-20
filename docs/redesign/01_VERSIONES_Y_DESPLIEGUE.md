# 01 — Versiones, Copias y Estrategia de Despliegue

**Fecha:** 2026-12-19  
**Objetivo:** Responder con evidencia forense qué copia existe en cada carpeta/ZIP, qué se ejecuta localmente, qué se publica en producción y cuál debe ser la **única fuente de verdad**.

---

## 1. Mapa de versiones declaradas (inconsistencia generalizada)

Actualmente el repositorio declara **cinco números de versión distintos** según el archivo que se consulte:

| Archivo / Artefacto | Versión declarada | Evidencia exacta |
|---|---|---|
| `package.json` | `13.26.0` | `"version": "13.26.0"` |
| `README.md` y `build/README.md` | `v13.26` | `# EMO-SHIFT TRAVEL — v13.26 · Rutas entre recuerdos` |
| `MANUAL_COMPLETO_DEL_JUEGO.md` | `v13.26` | `Edición de referencia: v13.26 · noviembre de 2026` |
| `CHANGELOG.md` | `v13.26` (última entrada) | `## v13.26 (29 de noviembre de 2026...)` |
| `index.html` (raíz) | `v13.27` (título) y `v13.30` (comentario menú) | `<title>... v13.27</title>` (L6); `<!-- MAIN MENU v13.30 ...-->` (L42); `<!-- CREDITS v13.26 ...-->` (L312) |
| `build/index.html` | `v13.27` (título), `v13.26` (pie menú), `v13.20` (comentarios) | `<title>... v13.27</title>` (L6); `<p class="menu-version-v19">v13.26 · ...` (L62) |
| `NARRATIVE_SECTION_COMPLETE.md` | `v13.28` | Referencia `EmoShiftTravel_v13.28.zip` y commit `598f6e6` |
| `EmoShiftTravel_v13.28.zip` | `v13.28` | Snapshot del `2026-12-06 02:17` (40.1 MB, 504 entradas) |
| `PART2_COMPLETE.md` | `v13.29` | Referencia `EmoShiftTravel_v13.29.zip` y commit `6bb1b19a` |
| `EmoShiftTravel_v13.29.zip` | **NO EXISTE** | No encontrado en ninguna ruta del repositorio |

---

## 2. Genealogía real confirmada (`.git/logs/HEAD` + SHA-256)

A partir de `.git/logs/HEAD` y la comparación bit a bit (SHA-256) entre Raíz, `build/` y `EmoShiftTravel_v13.28.zip`, se reconstruye la línea temporal exacta:

1. **Commit `598f6e65` (`2026-12-06 ~01:55`)** — `feat(narrative): AAA-quality narrative overhaul`: crea `37_bestiary.js`, `38_lore_fragments.js`, `build/` y empaqueta **`EmoShiftTravel_v13.28.zip`**.
2. **Commit `6bb1b19a` (`2026-12-06 ~08:53`)** — `feat(part2): level design fixes + artistic polish v13.29`: actualiza **`05_levels.js`** (`checkpointDensity`), **`09_world_art.js`** (`drawGroundTile` v13.29) y **`14_render.js`** (`drawParticles` + cabello Alegría) y sincroniza `build/` (ver `PART2_COMPLETE.md`).
   - *Prueba forense:* `EmoShiftTravel_v13.28.zip` coincide por SHA-256 con `build/` en **55 de 58 archivos** de código/configuración; las únicas 3 diferencias entre el ZIP `v13.28` y `build/` son exactamente `05_levels.js`, `09_world_art.js` y `14_render.js`. Por tanto, **`build/` es una copia manual congelada en `v13.29`**.
3. **Commit `1ef2b0f8` (`2026-12-06 ~09:49`)** — `ci: add GitHub Pages deploy workflow for build folder`: añade `.github/workflows/deploy-pages.yml` apuntando a `path: ./build`.
4. **Commit `ff6ee5cd` (`2026-12-06 10:22`)** — `claude version` (fusionado en `ce24b6df`): actualiza la **raíz** (`index.html`, `css/styles.css`, `package.json`, `server.js` y **26 archivos en `js/`**) construyendo **encima de `v13.29`**, pero **sin volver a sincronizar `build/`**.

---

## 3. Comparación detallada: Raíz vs `build/` vs ZIP `v13.28`

### 3.1 Archivos de código y configuración

| Categoría | Total | Idénticos (Raíz = `build/`) | Diferentes (Raíz más nueva) | Solo en una copia |
|---|---:|---:|---:|---:|
| `js/*.js` | 50 | 24 | **26** | 0 |
| `css/*.css` | 2 | 1 (`presskit.css`) | **1** (`styles.css`) | 0 |
| Archivos raíz (`index.html`, `404.html`, `README.md`, `LICENSE`, `site.webmanifest`, `vercel.json`) | 6 | 5 | **1** (`index.html`) | 0 |
| `assets/**` | 441 | **441** | 0 | 0 |

### 3.2 Los 26 módulos JS que difieren entre Raíz (`2026-12-06 10:22`) y `build/` (`v13.29`)

| Módulo | Raíz (B) | `build/` (B) | Diferencia principal comprobada en código |
|---|---:|---:|---|
| `02_audio.js` | 28,187 | 21,378 | Audio de combos, estrellas corazón y capas ambientales ampliadas. |
| `05_levels.js` | 109,375 | 104,887 | Conserva `v13.29` (`checkpointDensity`×29, `keepsakeName`×21) y mejora `rebuildLevelRoute()` (puentes `H`/`Y`, columnas viento `^`, arcos compuerta `G`+`O`, barreras `B`). |
| `05c2_sprite_engine.js` | 16,186 | 15,468 | Ajustes menores en caché/render de sprites. |
| `05c3_nara_png.js` | 15,336 | 13,988 | Ajustes de fotogramas/fallback de Nara PNG. |
| `06_game_state.js` | 24,106 | 23,249 | Añade `levelTime`, `bestTimes`, rango `shakeAmount` hasta `1.5`. |
| `07_player.js` | 60,009 | 51,928 | Conserva Bestiary/Reactividad; añade sistema de combo de combate (`registerCombatComboHit`, `updateComboHUD`) y Estrellas Corazón (`updateHeartStarsHUD`). |
| `08_tiles.js` | 20,248 | 19,492 | Ajustes de tiles interactivos y olas minerales. |
| `09_world_art.js` | 32,863 | 31,130 | Conserva `drawGroundTile` v13.29 y amplía arte de mundo. |
| `10_boss.js` | 31,794 | 25,798 | Amplía lógica de fases/combate/feedback de jefes. |
| `11_particles.js` | 27,976 | 4,905 | Reescritura/ampliación mayor: sistema de clima ambiental por bioma (`initLevelWeather`) y efectos. |
| `13_ui_helpers.js` | 5,191 | 3,787 | Temporizador de nivel (`updateLevelTimerHUD`, `formatLevelTime`). |
| `14_render.js` | 105,549 | 92,170 | Conserva v13.29 (`drawParticles`, cabello Alegría) y Bestiary/Lore; amplía efectos visuales y clima. |
| `15_level_manager.js` | 24,322 | 22,253 | Integra `initLevelWeather`, `Audio.setBiome`, `bestTimes`, `updateHeartStarsHUD`, `updateComboHUD`. |
| `16_cinematics.js` | 59,485 | 52,056 | Añade QTE de pulso de cinta (`triggerStoryQTE`) y barra de progreso (`updateStoryProgressUI`) en prólogo. |
| `18_input.js` | 10,427 | 8,572 | Soporte teclado para QTE de historia (`E`), pestañas 1/2/3 de inventario y QTE de jefe. |
| `19_game_loop.js` | 7,943 | 5,932 | Añade `Game.levelTime`, `updateComboIndicatorPulse()`, `Audio.tickAmbient()`. |
| `20_screens.js` | 25,289 | 22,057 | **Corrige el bug de enlaces SVG del mapa** (dibuja los 29 tramos vs solo 2 en `build/`), muestra `bestTimes`/reliquia en tarjetas, añade viaducto Canvas y pausa/velocidad 1×/2× en créditos. |
| `21_options.js` | 4,938 | 4,050 | Rango de sacudida 0–150% con porcentaje. |
| `25_upgrades.js` | 2,150 | 1,960 | Renombra moneda visible a `ESTRELLAS CORAZÓN ★` y actualiza HUD. |
| `27_ui_wireup.js` | 10,061 | 8,305 | Conecta botones QTE del prólogo y controles de créditos/tienda. |
| `29_shop.js` | 18,054 | 12,874 | Puesto pixel-art animado (`shopKioskCanvas`), moneda `ESTRELLAS ★`, pips de mejora y equipar cosméticos. |
| `30_memory_cinematics.js` | 35,824 | 33,135 | Pulido visual/ritmo de recuerdos cinemáticos. |
| `33_inventory.js` | 13,141 | 5,987 | Rediseño a cuaderno de viaje de 3 pestañas (`items`, `powers`, `relics`). |
| `34_boss_intro_cinematics.js` | 15,999 | 14,138 | Mejoras en presentación de jefes. |
| `37_online_multiplayer.js` | 5,436 | 5,024 | Autodetección de `ws://` o `wss://` según `location.protocol` y `location.host`. |
| `40_game_feel.js` | 10,757 | 8,944 | Ampliación de feedback (`triggerImpactRing`, efectos de impacto). |

*Verificación de no pérdida:* todos los marcadores de `v13.28` (`Bestiary`, `LoreFragments`, `applyEmotionalReactivity`, `keepsakeName`×21) y `v13.29` (`checkpointDensity`×29, `drawGroundTile` v13.29, `drawNaraHairOverlay` v13.29, `drawParticles` v13.29) están presentes en la raíz. **La raíz es estrictamente superior a `build/`.**

### 3.3 Rutas de recursos y duplicados
- Ambas copias (`index.html` y `build/index.html`) cargan rutas relativas idénticas (`css/styles.css`, `js/...`, `assets/...`).
- `02_audio.js` carga únicamente desde `assets/musica/*.mp3` (9 pistas). La carpeta `assets/music/` (2 pistas: `calma.mp3`, `menu.mp3`) está duplicada y no es usada.
- `assets/bosses/source_archives/*.zip` (3 archivos) y `assets/screenshots/` (21 capturas) también fueron copiados dentro de `build/assets/`, inflando el artefacto publicado innecesariamente.

---

## 4. Qué se publica hoy en cada plataforma

1. **GitHub Pages (`.github/workflows/deploy-pages.yml`):** en cada `push` a `main` sube `path: ./build`. **Problema crítico:** hoy publica `v13.29` (antigua, con mapa SVG recortado a 2 enlaces), ignorando todo lo que está en la raíz.
2. **Vercel (`vercel.json`):** sin `outputDirectory`, despliega la **raíz** del repositorio con encabezados `Cache-Control: immutable` para `/assets/`, `/css/` y `/js/` (riesgo de caché agresiva si no se versionan URLs o no se invalida).
3. **Servidor Node (`server.js`):** sirve la **raíz** (`__dirname`) por Express en el puerto `3000` (o `process.env.PORT`) y multiplexa el relay WebSocket en el mismo puerto. Bloquea acceso directo a `/server`, `/package.json` y `/server.js`, pero actualmente no bloquea `/docs`, `/dev`, `/build` ni `/EmoShiftTravel_v13.28.zip`.

---

## 5. Recomendación oficial: única fuente de verdad y flujo reproducible

> **Recomendación:** Declarar la **raíz del repositorio (`index.html`, `css/`, `js/`, `assets/`, `404.html`, `site.webmanifest`, `vercel.json`)** como la **ÚNICA FUENTE DE VERDAD** para desarrollo, pruebas locales y publicación.

### Justificación con evidencia
1. La raíz ya es un **superconjunto verificado** de `build/` (`v13.28` + `v13.29` + commit `ff6ee5cd`).
2. `server.js`, `vercel.json`, `dev/validate_levels_v9.py` y `dev/test_v9_full.py` apuntan todos a la **raíz** (`index.html` y `js/05_levels.js`).
3. `build/` fue creada y copiada manualmente en `v13.28`/`v13.29` y se quedó atrás en el siguiente commit, demostrando que mantener dos copias editables en Git produce deriva inevitable.
4. No existe paso de compilación/transpilación ni bundler: `build/` no transforma código, solo duplica archivos estáticos.

### Procedimiento reproducible propuesto (para ejecutar tras aprobación)

Existen dos opciones limpias; **se recomienda la Opción A**:

- **Opción A (Recomendada): Script reproducible `scripts/sync-build.mjs` + validación en CI (manteniendo `./build` solo como artefacto generado)**
  1. Nunca editar archivos dentro de `build/` manualmente.
  2. Crear un script Node puro (sin dependencias nuevas) `npm run build:web` que limpie y genere `./build` copiando únicamente la lista blanca de archivos de producción desde la raíz (`index.html`, `404.html`, `site.webmanifest`, `LICENSE`, `README.md`, `vercel.json`, `css/styles.css`, los 47 `js/` cargados y `assets/` excluyendo `source_archives/`, `screenshots/` y `music/` duplicado).
  3. Hacer que `.github/workflows/deploy-pages.yml` ejecute `node --check` sobre los 47 JS + el validador BFS en Node + `npm run build:web` en el propio runner de GitHub Actions y suba el `./build` recién generado (eliminando la necesidad de commitear `./build` manualmente y evitando cualquier desfase futuro).
- **Opción B (Alternativa mínima):** Reemplazar `build/` por una sincronización manual controlada o apuntar `.github/workflows/deploy-pages.yml` a un directorio temporal armado en CI directamente desde la raíz, para no exponer `dev/`, `docs/`, `server.js` ni los `.zip` en GitHub Pages.

*Nota de seguridad de la etapa 01:* no se borró ni modificó `build/`, `js/`, `.github/workflows/deploy-pages.yml` ni `EmoShiftTravel_v13.28.zip` durante esta auditoría. Cualquier cambio quedará pendiente de aprobación antes de ejecutarse.
