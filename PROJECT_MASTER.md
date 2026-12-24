# EMO-SHIFT TRAVEL — DOCUMENTO MAESTRO DEL PROYECTO (`PROJECT_MASTER.md`)

> **Único archivo Markdown de documentación activa del proyecto.** Consolida el diseño, canon narrativo, arquitectura técnica, inventario de assets, flujo de build, pruebas de QA y publicación HTML5 en itch.io y Vercel.  
> **Estudio / Autoría:** Grillo Studio · Jhon Didier Urbano Hernandez  
> **Última actualización y verificación:** 2026-12-24 · Versión de paquete `13.26.0` (Atlas Nara `v3.3` / Equipamiento `v3.4` / Logos `v2`)

---

## A. Identidad y Visión

- **Título:** EMO-SHIFT TRAVEL — *Un Viaje por los Recuerdos*
- **Género:** Plataformas 2D de acción, exploración y aventura narrativa.
- **Idioma principal:** Español latinoamericano.
- **Formato:** Videojuego web HTML5 (HTML, CSS, JavaScript y Canvas 2D), optimizado para **itch.io** y **Vercel**.
- **Fantasía principal:** Recorrer un mundo liminal construido con recuerdos y emociones, alternando entre cuatro estados emocionales que transforman cómo Nara atraviesa el espacio, interactúa con el entorno y enfrenta sus temores.
- **Pilares de diseño:**
  1. **Movimiento preciso a 60 Hz:** salto con *coyote time*, *jump buffer*, dash direccional y física estable independiente de la tasa de refresco del monitor.
  2. **Cuatro emociones jugables:** cada emoción cambia habilidades, lectura visual del mundo y reacción de criaturas.
  3. **Exploración y narrativa ambiental:** farolas del Andén Cero como lenguaje visual de orientación sin saturar con carteles.
  4. **Coherencia artística pixel-art:** estilo Terraria × volumen 2D moderado con Nara como estándar maestro.
- **Referencias de calidad (principios, sin copiar contenido):** atmósfera y narrativa ambiental contenida (*Hollow Knight*), lectura de materiales, volumen pixel-art y progresión de equipamiento (*Terraria*), claridad de plataformas (*Celeste*).

---

## B. Canon Narrativo Oficial (Vinculante)

> **Regla de resolución de contradicciones:** Documentos antiguos situaban a Nara en coma o convertían el Andén Cero en una cura mágica. Esas versiones quedan **OBSOLETAS**. El canon oficial confirmado por el autor es el siguiente:

- **Tomás real:** Está **vivo y hospitalizado**, recibiendo atención profesional tras una crisis que puso su vida en peligro.
- **Nara:** Espera noticias sobre su hermano. Al reproducir una cinta de recuerdos compartidos, su conciencia se adentra en **El Andén Cero**, su mundo interior construido a partir de recuerdos, emociones, vínculos y preguntas sin resolver.
- **Recuerdo de Tomás:** La figura que acompaña a Nara dentro del Andén Cero es una **proyección afectiva nacida de las memorias de Nara**. No es el Tomás real viajando al Andén Cero, no es un fantasma literal ni es omnisciente sobre lo que ocurre en el hospital.
- **Tratamiento sensible:** El Andén Cero **no** cura mágicamente a Tomás ni convierte el sufrimiento en espectáculo. Se evita la violencia gráfica, la culpabilización de Nara o romantizar el dolor.
- **Finales (`IMPLEMENTADO / VERIFICADO`):** 3 finales coherentes con las decisiones, recuerdos, rutas alternativas y secretos (`Final A`, `Final B`, `Final C` secreto con reliquias `R` y `S1`).

---

## C. Diseño de Juego y Sistemas

| Sistema | Estado | Detalles clave |
|---|---|---|
| Movimiento, salto y dash | `VERIFICADO` | Hitbox física `18×26` de pie / `18×16` agachada; *coyote time*, *jump buffer*, dash direccional normalizado en 3 fases (`dash_0 → dash_1 → dash_2`). |
| 4 Emociones | `VERIFICADO` | **1. IRA** (Brasa: dash ofensivo que rompe barreras frágiles y enciende válvulas), **2. CALMA** (Marea: flotación serena sobre agua — estado `float` aislado, nunca `walk` — y ascenso en vapor), **3. MIEDO** (Voltaje: revela plataformas ocultas con persistencia de 400 ms al soltar), **4. ALEGRÍA** (Brisa: doble salto y planeo en corrientes de viento). |
| Combate y Jefes | `VERIFICADO` | 4 jefes principales (`Eco Menor` en L3, `Guardián del Silencio` en L6, `Espejo Roto` en L9, `La Voz Original` en L12) con spritesheets v2 (`assets/bosses_v2/`), presentaciones cinematográficas y QTE en el clímax. |
| Economía, Tienda y Mejoras | `VERIFICADO` | Moneda unificada: **Estrellas Corazón**. Costes sincronizados entre mejoras y tienda; consumibles en inventario (`I` / `Tab`). |
| Personalización | `VERIFICADO` | 8 atuendos con variaciones reales de silueta, 7 bufandas, 6 accesorios de cabeza, mochila de viaje perfil 3/4 con correa intercalada (`over_torso`) y objetos en mano. 100 % del catálogo con iconos `32×32`, bloqueo anti-doble compra y «VISTA PREVIA» compartida a escala entera `3×` y `60 Hz` (controles QA ocultos con `?debug=1` o `Ctrl+Shift+D`). |
| Guardado y Progresión | `VERIFICADO` | `saveGame()` / `loadGameSave()` en `localStorage` (`js/06_game_state.js`) con migración compatible. Persiste niveles, Estrellas Corazón, compras, equipo, Bestiario, Lore y finales. |
| Cooperativo Local | `IMPLEMENTADO` | 2 jugadores en el mismo teclado (`WASD + Espacio + Shift + 1-4` y `Flechas + Enter + Ctrl + Numpad`). Simulación única a 60 Hz sin doble actualización. *Pendiente de prueba manual con 2 personas.* |
| Multijugador en línea | `PARCIAL` | Base experimental con relay WebSocket (`server.js`). No se amplía en la versión itch.io. |

---

## D. Mundo, Regiones y Niveles (30 mapas activos)

- **Estructura:** 24 niveles de campaña/ruta (`L1`–`L24`) + 6 niveles secretos (`S1`–`S6`), en 5 regiones visuales diferenciadas por paleta y utilería (`js/09_world_art.js`), todos de `120×18` tiles (`28×28 px`).
- **Jefes:** `L3` (*Eco Menor*), `L6` (*Guardián del Silencio*), `L9` (*Espejo Roto*), `L12` (*La Voz Original*).
- **Rutas y mapa:** Mapa topológico interactivo (`js/20_screens.js`) conectado al grafo real (`LEVEL_NEXT`), con bifurcaciones (`L21` → `L22`/`L23` → `L24`), 17 recuerdos/reliquias `R` y retornos limpios desde secretos.
- **Guía ambiental (`js/09_world_art.js`):**
  - Textos depurados a **9 consejos esenciales** de primera aparición (sin repeticiones ni tokens de mapa).
  - Farolas silenciosas (`route`, `checkpoint`, `branch`, `exit`) en `L1`–`L24`; los secretos `S1`–`S6` permanecen en penumbra sin farolas guía.

---

## E. Personajes, Criaturas y Dirección Artística

- **Estándar maestro (Nara v3.3 / Equipo v3.4):**
  - Spritesheet: `assets/char/nara_v2/nara_master_sheet.png` (`576×256`, `9×4 = 36` celdas de `64×64`, origen raíz `(32, 58)`, `drawScale = 0.85`).
  - Baker idempotente: `tools/repair_nara_sheet.mjs` (lee fuentes de solo lectura; jamás lee su propia salida).
  - Máquina de estados unificada: `js/47_animation_system.js` (`hurt > dash > talk > interact > crouch > lookup > float/swim > air > land > brake/turn > run > walk > idle`).
  - Capas intercaladas en `js/43_nara_rework.js`: `0 behind_body` (mochila 3/4 + movimiento secundario) → `1 body` (Nara + tinte 4-tonos + silueta atuendo) → `2 over_torso` (correa de hombro con hebilla) → `3 hit_flash` → `4 in_hand` → `5 over_head` → `6 debug` (solo QA).
- **Recuerdo de Tomás:** `assets/char/npcs_v2/tomas.png` + 4 retratos expresivos en `assets/portraits/`.
- **Criaturas menores (pulido moderado):**
  - Terrestres PNG (`assets/enemies/ground_v13/`): `farolin` (lobo musgoso, 6f), `gotita` (lobo oscuro, 6f), `ratico` (rata con contorno `#141824`, 6f), `brasita` (6f), `ferrus` (4f).
  - Voladoras y élite (`js/36_enemy_sprites.js`, `js/14_render.js`): `voltio`, `petalo`, `hueso` (sincronizados a `AnimationSystem.simNowMs()`), `centella` y `centinela` pixel-art.
- **Jefes v2:** `assets/bosses_v2/{menor,guardian,espejo,final}_sheet.png` (animaciones deterministas en `js/38_boss_animations.js`).
- **Identidad de marca (`assets/ui/logo.png` y `assets/logos/`):**
  - En juego: `assets/ui/logo.png` (emblema pixel-art transparente `640×640` con farola + cartel `0`, viaducto nocturno, locomotora y humo + gemas de las 4 emociones).
  - Comerciales para tiendas (excluidos del ZIP runtime, conservados en `assets/logos/`): `logo-comercial-banner.png` (16:9 HD), `logo-comercial-itchio-cover.png` (`630×500` exacto itch.io), `logo-emblema-transparente.png` (`1024×1024`), `logo-landscape.png`.

---

## F. Arquitectura Técnica

- **Fuente única de verdad:** raíz del repositorio (`index.html`, `css/styles.css`, `js/`, `assets/`).
- **Resolución lógica:** `960 × 540 px` · **Tile:** `28 × 28 px` · **Simulación:** paso fijo determinista a `60 Hz`.
- **Entrypoint:** `index.html` carga **55 módulos JS** en orden determinista (`js/01_config.js` → ... → `js/47_animation_system.js` → `js/28_boot.js`).
- **Renderers separados sin colisión:** `drawNaraGameplay`, `drawNaraCinematic`, `getNaraAnimationFrame` (`window.drawNara = drawNaraGameplay`).
- **Herramientas de desarrollo (`tools/`):** `repair_nara_sheet.mjs`, `rebuild_nara_equipment.mjs`, `build_wardrobe_icons.mjs`, `polish_minor_creatures.mjs`, `bake_logos.mjs`, `art_qa/validate_levels.mjs`, `art_qa/validate_assets.mjs`, `art_qa/validate_animations.mjs`.

---

## G. Dependencias, Licencias y Atribuciones

| Recurso / Dependencia | Autor / Proveedor | Licencia | Uso | Archivo conservado |
|---|---|---|---|---|
| `Silkscreen-Regular.ttf` / `Silkscreen-Bold.ttf` | The Silkscreen Project Authors (Jason Kottke) | SIL Open Font License 1.1 | Tipografía pixel-art de interfaz y Canvas (`assets/fonts/`) | `assets/fonts/OFL-Silkscreen.txt` (incluido en raíz, `./build` y ZIP itch.io; tarjeta retirada de créditos visibles por petición del autor conforme a OFL 1.1) |
| Código del proyecto | Grillo Studio · Jhon Didier Urbano Hernandez | Según `LICENSE` | Juego base | `LICENSE` (incluido en raíz, `./build` y ZIP itch.io) |
| `express` (`^4.21.2`), `ws` (`^8.18.3`) | npm (solo desarrollo / servidor relay `server.js`) | MIT | Servidor local/relay opcional; **no** se empaquetan en el ZIP HTML5 de itch.io | `package.json`, `package-lock.json` |

---

## H. Comandos de Build, Validación y Publicación

- **Requisitos:** Node.js 18+ (probado en Windows PowerShell / Node 20+).
- **Servidor local de desarrollo:** `npm run dev` (`node server.js`).
- **Verificación de sintaxis JS (55 módulos + `server.js`):** `npm run check:js` (`node scripts/sync-build.mjs --check-only`).
- **Regenerar `./build` desde la raíz:** `npm run build` (`node scripts/sync-build.mjs`).
- **Empaquetar ZIP HTML5 para itch.io:** `npm run package:itch` (`node scripts/package-itch.mjs` → genera `dist/emo-shift-travel-itchio.zip` con `index.html` en la raíz exacta).
- **Validadores de integridad:**
  - `node tools/art_qa/validate_levels.mjs`
  - `node tools/art_qa/validate_animations.mjs`
  - `node tools/art_qa/validate_assets.mjs`
- **Cómo actualizar itch.io:** Subir `dist/emo-shift-travel-itchio.zip` en *Edit Game → Uploads*, marcar *"This file will be played in the browser"*, viewport recomendado `960 × 540` (o fullscreen embebido), y usar `assets/logos/logo-comercial-itchio-cover.png` como Cover Image (`630×500`) y `assets/logos/logo-comercial-banner.png` como Banner.
- **Rollback:** Restaurar desde el respaldo externo `C:\Users\jeiro\.gemini\antigravity\brain\3ecd71fa-1ac4-4d61-85f5-10c2ff89d2b2\scratch\backup_pre_cleanup_v15` o desde la versión previa en itch.io.

---

## I. Estado de Limpieza y Release

- **Fecha de limpieza y verificación:** 2026-12-24
- **Respaldo externo completo (rollback):** `C:\Users\jeiro\.gemini\antigravity\brain\3ecd71fa-1ac4-4d61-85f5-10c2ff89d2b2\scratch\backup_pre_cleanup_v15` (incluye `docs/`, todos los `.md` previos, `archived_assets/`, `archived_js/`, `archived_root/`, `dev/` y `historical_zips/EmoShiftTravel_v13.28.zip`).
- **Archivos inventariados inicialmente (sin `build/` ni `node_modules/`):** `1083`
- **Markdown consolidados y retirados:** `223` → **1 único Markdown propio activo** (`PROJECT_MASTER.md`).
- **Directorios/archivos obsoletos archivados y retirados del repo activo:**
  - `assets/music/` (4.20 MB duplicado byte-a-byte de `assets/musica/`), `assets/screenshots/`, `assets/palettes/`, `assets/characters/`, `assets/objects/`, `assets/sprites/`, `assets/icons/`
  - `js/05_sprites_data.js`, `js/05b_assets_data.js`, `js/presskit.js` (no cargados por `index.html`)
  - 11 archivos sueltos temporales/duplicados en raíz (`test_write.txt`, `00_CORE_LOOP_REUNION.html`, `43a_nara_atlas.js`, `nara_master_sheet.png`, `tomas.png`, `idle_east_00..02.png`, `idle_west_00..02.png`), carpeta vacía `brother/`, carpeta `dev/` (123 archivos) y `docs/` consolidado
  - ZIP histórico `EmoShiftTravel_v13.28.zip` (40.1 MB) movido fuera del repositorio activo al respaldo externo
- **Recursos comerciales conservados en raíz (excluidos del ZIP runtime):** `assets/logos/logo-comercial-banner.png`, `assets/logos/logo-comercial-itchio-cover.png`, `assets/logos/logo-landscape.png`, `assets/logos/logo-emblema-transparente.png`, `assets/promo/`, `EMO-SHIFT_PRESSKIT.docx`.
- **Peso del paquete itch.io antes / después:** `36.94 MB` → **`30.35 MB` ZIP** (`31.81 MB` extraído, **-17.8 %**, `481` archivos runtime, ruta máxima `52` chars).
- **Ruta del ZIP final:** `dist/emo-shift-travel-itchio.zip` (`index.html` en raíz exacta).
- **Comandos vigentes:** `npm run build` (`node scripts/sync-build.mjs`) y `npm run package:itch` (`node scripts/package-itch.mjs`).
- **Excepciones legales conservadas:** `LICENSE` y `assets/fonts/OFL-Silkscreen.txt` (en raíz, `./build` y ZIP).
- **Pendiente de prueba manual:** Recorrido humano completo en navegador y prueba de cooperativo local con 2 jugadores; subida manual del ZIP a itch.io.

| Área | Estado | Evidencia |
|---|---|---|
| Documentación consolidada | **PASS** | Un único `PROJECT_MASTER.md` propio en raíz (`223` `.md` antiguos consolidados) |
| Referencias de assets | **PASS** | `validate_assets.mjs`: `73/73 PASS, 0 WARN, 0 FAIL`; `59/59` refs de `index.html` verificadas |
| Assets rotos | **PASS** | `0` rutas 404 ni recursos ausentes en prueba del ZIP extraído |
| Duplicados | **PASS** | `assets/music/`, `assets/sprites/`, `js/` muertos y copias en raíz archivados y retirados |
| Build | **PASS** | `node scripts/sync-build.mjs` + `--check-only` (`56/56` JS verificados) |
| ZIP de itch.io | **PASS** | `dist/emo-shift-travel-itchio.zip` (`30.35 MB`, `481` archivos, `index.html` en raíz) |
| Juego extraído | **PASS** | Probado fuera del repo vía HTTP local en Chrome Headless (`L1`, `L3`, `L4` float, `L7`, `L12`, `S1`, Personalizar, Créditos, `0` errores) |
| Guardado | **PASS** | `saveGame()` → `loadGameSave()` preserva equipo y progreso (`persistOk: true`) |
| Licencias | **PASS** | `LICENSE` y `assets/fonts/OFL-Silkscreen.txt` presentes en raíz, `./build` y ZIP |

---

## J. Estrategia Comercial, Canales `FULL` / `DEMO` y Kit de Lanzamiento

- **Arquitectura de canal único (`js/48_release_channel.js`):** El mismo código base construye:
  - **Canal `FULL` (`npm run package:itch` → `dist/emo-shift-travel-itchio.zip`, `30.35 MB`):** 24 niveles + 6 secretos + 4 jefes + 3 finales.
  - **Canal `DEMO` (`npm run package:itch:demo` → `dist/emo-shift-travel-itchio-DEMO.zip`, `17.53 MB`):** Primer arco introductorio de **6 niveles (`L1`–`L6`: Andén Cero + Estación Marea + 2 jefes)** con bloqueo duro en runtime (`loadLevel` + mapa), outro deliberado (`#demoEndOverlay`), guardado 100 % compatible con la versión completa y previsualizable en desarrollo mediante `?channel=demo`.
- **Kit audiovisual y copy comercial (`trailer/`):**
  - Tráiler oficial AAA 90 s (`1920×1080`, 30 fps, H.264 + AAC): `trailer/exports/EMO_SHIFT_OFFICIAL_TRAILER_1080p.mp4` (`57.49 MB`).
  - Teaser corto 25 s (`1920×1080`, 30 fps): `trailer/exports/EMO_SHIFT_TEASER_25s_1080p.mp4` (`9.59 MB`).
  - Miniatura, subtítulos `.srt` (ES/EN), guion comercial y copy listo para itch.io: `trailer/exports/EMO_SHIFT_TRAILER_THUMBNAIL.png`, `EMO_SHIFT_TRAILER_SUBTITLES_ES.srt`, `EMO_SHIFT_TRAILER_SUBTITLES_EN.srt`, `trailer/GUION_COMERCIAL_PRO.txt`, `trailer/ITCHIO_STORE_COPY.txt`.
- **Versión Beta local de escritorio:** `htlm servers/` (`INICIAR_BETA.bat` / `node server_beta.mjs`, L1–L3).

---

## K. Auditoría Integral de Versión FULL (2026-12-24)

- **Respaldo de seguridad previo:** `C:\Users\jeiro\.gemini\antigravity\brain\3ecd71fa-1ac4-4d61-85f5-10c2ff89d2b2\scratch\backup_pre_full_release_v16` (`index.html`, `js/`, `css/`).
- **Correcciones aplicadas en la pasada FULL:**
  - `js/05_levels.js`: depurados **16 consejos (`tip:`)** que aún mostraban letras internas del mapa ASCII (`(BB)`, `(V)`, `(^)`, `H`, `(Z)`, `(O)`, `(G)`, `(Y)`, `(J)`, `(B)`) a lenguaje diegético natural en español.
  - `index.html`: corregida errata tipográfica en Opciones (`"Mitade partículas"` → `"Mitad de partículas"`) y contador inicial del prólogo (`"1 / 15"` → `"1 / 12"` acorde a los 12 cuadros de `STORY_INTRO`).
  - Regenerados `./build` (`node scripts/sync-build.mjs`), `dist/emo-shift-travel-itchio.zip` (`FULL`, `30.35 MB`, `482` archivos) y `dist/emo-shift-travel-itchio-DEMO.zip` (`DEMO`, `17.53 MB`, `477` archivos).

### Matriz de QA — Juego Completo (FULL) y Separación DEMO

| Área / Prueba | Estado | Evidencia real ejecutada |
|---|---|---|
| Campaña completa (`30/30` niveles: `L1`–`L24` + `S1`–`S6`) | **PASS** | `30/30` cargados y simulados a `60 Hz` en Chrome Headless desde el **ZIP FULL extraído** fuera del repo (`0` errores de consola, `0` excepciones, `0` HTTP 404). `validate_levels.mjs`: `LINK_ISSUES: 0`, `LORE_ISSUES: 0`, `LEVEL_ISSUES: 0`. |
| Los 4 jefes (`L3`, `L6`, `L9`, `L12`) y QTE final | **PASS** | `Eco Menor` (12 HP), `Guardián del Silencio` (16 HP), `Espejo Roto` (12 HP) y `La Voz Original` (24 HP) verificados vivos y con coordenadas válidas. QTE de `L12` probado en modo `auto` y recuperación por timeout sin softlock (`qteAutoSuccess: true`, `qteTimeoutClean: true`). |
| Agua + Calma (`L4`) y rendimiento | **PASS** | Prueba de 120 ticks dentro del agua en `L4` con `Calma`: `sawInWater: true`, promedio **`15.48 ms/frame`** (~64.6 FPS), partículas acotadas (`0` fugas). |
| Canon narrativo, prólogo y 3 finales (`A`, `B`, `C`) | **PASS** | Grep integral en `js/*.js`: `0` contradicciones de canon (Tomás real vivo/hospitalizado; Recuerdo de Tomás en El Andén Cero). Prólogo (`STORY_INTRO`) y los 3 finales (`A`, `B`, `C`) llegan a `#victoryScreen` sin errores. |
| UI, Personalización, Opciones, Pausa y Créditos | **PASS** | `#mainMenu`, `#levelSelect`, `#customizeScreen` (`customPreview` con píxeles renderizados), `#upgradesScreen`, `#achievementsScreen`, `#optionsScreen` (`textSpeed`, `qteMode`, `softenIntense`, `skipSeenCin`, `reduceFx`), `#controlsScreen`, `#pauseScreen` y `#creditsScreen` (sin tarjeta Silkscreen) verificados. |
| Guardado y recarga real del navegador | **PASS** | `saveGame()` → `Page.reload()` en Chrome Headless desde ZIP FULL extraído conserva `memoryPoints`, niveles completados/desbloqueados, sombrero equipado y `qteMode` (`savePersistedAfterReload: true`). |
| Cooperativo local (`local-coop`) | **PASS (técnico)** | `setSessionMode('local-coop')` activa `Player2`, coordenadas válidas tras 30 ticks, sin errores ni doble simulación. *Pendiente de playtest humano con 2 personas.* |
| Separación `FULL` vs `DEMO` | **PASS** | ZIP FULL (`30.35 MB`): `channel='FULL'`, `isDemo=false`, sin badge ni bloqueos DEMO. ZIP DEMO (`17.53 MB`): `channel='DEMO'`, `isDemo=true`, `L1`–`L6` jugables, `L7`/`S1` bloqueados con `#demoEndOverlay`. |
| Validadores de arte, animaciones y assets | **PASS** | `validate_animations.mjs`: `11` hojas de entidades, `0` errores (Atlas Nara `v3.3`, `576×256`, `36` frames). `validate_assets.mjs`: `73/73 PASS, 0 WARN, 0 FAIL`. |
| Playtest humano completo y subida a itch.io | **NOT TESTED** | Requiere ejecución manual del autor (partida completa de principio a fin, 2 jugadores en teclado y publicación manual de los ZIP en itch.io). |
