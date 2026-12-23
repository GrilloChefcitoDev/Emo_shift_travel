# CHANGELOG — EMO-SHIFT TRAVEL

## v13.26.1 (23 de diciembre de 2026 — ajuste de tarjeta de créditos)

- Se retira de la pantalla de créditos (`#creditsScreen` en `index.html`) únicamente la tarjeta visible `RECURSOS DE TERCEROS / JASON KOTTKE — SILKSCREEN`.
- Se conservan intactos todos los demás créditos, la tipografía `Silkscreen` cargada por la interfaz y el aviso oficial de copyright + licencia SIL OFL 1.1 en `assets/fonts/OFL-Silkscreen.txt` (incluido en `./build` y en el paquete de distribución).

## v13.26 (29 de noviembre de 2026 — mapa de aventura y campaña conectada)

- El mapa cambia de lista de tarjetas a recorrido serpenteante por zonas, con caminos dibujados desde el grafo real, navegación por flechas/Tab/Enter y secretos junto a su ancla al desbloquearse.
- Las salidas únicas continúan automáticamente después del recuerdo; en bifurcaciones aparece una elección de ruta sobre la escena. La selección global queda opcional.
- Se añaden L22 Archivo de las Voces, L23 Patio entre Estaciones y L24 Andén de la Mañana. L21 abre dos rutas que convergen antes del final.
- Se reconstruyen los trazados de los mapas existentes con perfiles variados de alturas, tramos, huecos y repisas; L19 mantiene su plano especial y no se cambian el sprite, movimiento ni controles de Nara.
- Se añaden reliquias opcionales `R` en L22–L24; su colección se guarda y, junto con las rutas y S1, habilita el final C.
- El arte separa cinco biomas mediante rampas mates, utilería y hitos urbanos pixel-art. No se usan colores neón ni se incorporan recursos externos.
- Tres rondas de comparación ciega: el mapa nuevo gana por explicar la progresión y mantiene los conectores bajo tarjetas opacas, fuera de rótulos y del marco; escenas casi empatadas, con leve ventaja anterior por una pose de enemigo.
- Verificación: 47/47 módulos `node --check`, 30/30 niveles con conectividad estática, 15/15 regresiones, flujo de ruta y movimiento en Chromium sin errores de consola/recursos. Evidencias y límites: `docs/ACTUALIZACION_v13.26.md`.

## v13.25.1 (29 de noviembre de 2026 — corrección de arranque)

- Se corrige el menú inicial que aparecía fuera de la ventana y dejaba visible únicamente el fondo de montañas y estrellas. La clase `.menu-v19` había sustituido `position:absolute` del overlay por `position:relative`, incorporándolo al flujo después del canvas; la caja terminaba desplazada una altura de pantalla hacia abajo. Se fija el overlay al viewport interno del juego con `inset:0`.
- No cambian el movimiento, el personaje, los controles ni las reglas de juego.
- Verificado en Chromium a 1440×810: menú visible dentro del canvas, logo y botones dentro del viewport, entrada al selector, carga de nivel y movimiento del jugador. Sin errores de consola ni recursos fallidos.
- Informe: `docs/ACTUALIZACION_v13.25.1.md`.


## v13.25 (29 de noviembre de 2026 — legibilidad, mapa y narrativa)

- El prólogo ajusta canvas y contenido al ancho de la ventana; se elimina la causa de desbordamiento horizontal. El botón **SALTAR** se conserva.
- El mapa ahora dibuja conectores desde `LEVEL_NEXT` y `LEVELS[key].next`, incluidas bifurcaciones y convergencias. Se retira la línea vertical decorativa que sugería una ruta lineal.
- Se armonizan los tamaños de texto de tienda, inventario, mapa y créditos; los controles y las descripciones conservan un tamaño legible en móvil. Se corrige el rótulo de moneda de la tienda a PTS.
- Las escenas de conversación alternan encuadre abierto, dos personajes, detalle de objeto y acercamientos suaves guiados por el hablante y el momento del diálogo.
- Se corrige la repetición del despertar en el final principal y se suavizan los diálogos de los tres cierres para dejar espacio a una recuperación gradual y acompañada.
- Nara, su sprite, sus controles, la física y las mecánicas de personaje no se modifican. No se incorporan ideas del prompt maestro que reemplazarían la historia establecida o exigirían rehacer la progresión, como cambiar el origen de Nara, desbloquear emociones distintas, añadir finales sistémicos o presentar el relay actual como multijugador en línea completo.

**Archivos modificados:** `index.html`, `css/styles.css`, `js/20_screens.js`, `js/16_cinematics.js`, `js/29_shop.js`, `README.md`, `MANUAL_COMPLETO_DEL_JUEGO.md`. Informe detallado: `docs/ACTUALIZACION_v13.25.md`.

## v13.24 (ultragentes — 10 mejoras del Comité sobre game feel, sinergia, legibilidad, juice y narrativa)

Despliegue de 4 ultragentes en paralelo, cada uno dueño de un archivo distinto del build (cero solapamiento de escritura), sincronizados por un contrato de campos compartidos en el objeto player. Tras la fusión se detectaron y corrigieron 2 puntos de acoplamiento entre agentes. Verificado: 47/47 módulos `node --check` OK, 27/27 niveles sin incidencias de reachability, todos los campos de interfaz conectados (init + read cruzados confirmados).

### Mejoras implementadas (10 de 12 del Comité)

**Frente 1 — Game feel del cambio de emoción:**
- Persistencia de 400 ms al soltar Miedo: `p.fearReleaseTimer = 24` al salir de Miedo, decrementa cada frame. Las plataformas ocultas siguen sólidas 24 frames tras soltar Miedo (resuelto en `08_tiles.js` vía `isSolidAt` + `fearRelease`), y se renderizan desvaneciéndose (rama nueva en `14_render.js` que lee `st.fearFade`). Abre combos aéreos sin caída traicionera.

**Frente 2 — Sinergia real entre emociones:**
- Combo Miedo→Alegría: al soltar Miedo se abre una ventana de 8 frames; si Alegría se activa dentro y ocurre un doble salto, este recibe +30 % de altura (`djVel *= 1.30`) y `p.comboState = 'connect'`. Si la ventana expira sin conectar, `comboState = 'break'`.
- Ola Ira-sobre-agua-Calma: al hacer dash con Ira estando sobre agua (tile `'W'`) con dash no ascendente, se cancela el dash y se aplica `vy = JUMP_VEL * 1.5` con `noCut = 30`. Ola mineral dibujada con primitivas canvas (`spawnMineralWave`/`updateMineralWaves`/`drawMineralWaves` en `08_tiles.js`, paleta Calma, sin neón ni chispas).

**Frente 3 — Legibilidad:**
- Cabello por forma (no por color): `drawNaraHairOverlay` dibuja 4 siluetas distintas según `p.emotion` (Ira erizado, Calma lacio largo, Miedo recogido tembloroso, Alegría suelto ondulado) sobre el sprite, conservando el tintado. La silueta se lee sin importar la luz de la escena.
- Polvo en borde de plataformas de Miedo: cuando Miedo está inactivo, 3-4 partículas finas (ocre/carbón, sin glow) en el borde inferior de cada `'H'`, visibles en visión periférica.

**Frente 5 — Juice medido:**
- Hit-stop en aterrizajes de emoción: `triggerHitStop(3)` (50 ms) al aterrizar sobre `'H'` en Miedo y al posarse sobre agua `'W'` en Calma. El de romper-barrera-con-Ira (50 ms) se conserva de v13.23.
- Audio en 3 capas: bus `emotionGain` independiente; tono base mineral grave al cambiar de emoción (`setActiveEmotion`, < 16 ms); armónico (quinta) si `comboState === 'connect'` ese frame; 60 ms de silencio del bus si `comboState === 'break'` (vigilante de 8 ms). Sin pistas musicales nuevas; la emoción vive como capa.

**Frente 6 — Narrativa que no corta el salto:**
- Tomás tableau: `p.tomásTableau = true` durante exactamente 1 frame en el ápice del doble salto o al fin del dash; el render dibuja a Tomás (mano en el hombro, lavanda contenida, alpha 0.55) ese frame, sin texto ni pausa.
- Tomás persistencia: Tomás permanece visible 1 frame más que las plataformas de Miedo al soltar Miedo (`p.fearReleaseTimer >= -1`); se recoge, no se despide con el miedo.

### Puntos de acoplamiento resueltos tras la fusión

- **GAP A**: `drawMineralWaves()` estaba definida en `08_tiles.js` pero nadie la invocaba desde el render loop → las olas no se dibujaban. Añadida la llamada en `14_render.js` tras `drawTiles()` (2 sitios: bossIntro + gameplay).
- **GAP B**: `st.fearFade`/`st.fearSolid` se calculaban en `08_tiles.js` pero `14_render.js` no los leía → las plataformas de Miedo desaparecían visualmente al instante al soltar Miedo aunque siguieran sólidas 400 ms. Añadida rama de fade en el render de `'H'` que dibuja la plataforma desvaneciéndose con `st.fearFade`.

### Campos compartidos (contrato entre agentes, todos conectados)

- `p.fearReleaseTimer` (int, frames): init en `makePlayer`/`resetPlayer`/`respawnPlayer` (0); set a 24 en `switchEmotion` al salir de Miedo; decrementa en `updatePlayer`; leído por `08_tiles.js` (sólido) y `14_render.js` (Tomás persiste).
- `p.comboState` ('none'|'connect'|'break'): init 'none'; set en `updatePlayer`; leído por `02_audio.js` (capas).
- `p.tomásTableau` (bool): init false; true 1 frame en ápice doble-salto/fin-dash; leído por `14_render.js` (tableau).

### No incluido en v13.24 (Frente 4 — ritmo de nivel)

Las 2 mejoras de ritmo (checkpoint tras el salto decisivo; recorte de pasillos de +2 pantallas) son **por nivel**: requieren leer el layout de cada uno de los 27 niveles, identificar el salto decisivo, mover el marcador `'C'` y revalidar reachability. Hacerlo a ciegas rompería el 27/27 limpio. Quedan para un pase de level design dedicado. Las 10 mejoras de código core (Frentes 1, 2, 3, 5, 6) sí están aplicadas y verificadas.

### Archivos modificados en v13.24

`js/02_audio.js`, `js/07_player.js`, `js/08_tiles.js`, `js/14_render.js`. Base: copia íntegra de v13.23. v13.21, v13.22 y v13.23 preservadas sin modificar.

## v13.23 (auditoría AAA — corrección de 2 fallos de v13.22)

Verificación del Comité Ejecutivo de Desarrollo sobre v13.22. La auditoría medible (FASE 2 specs + FASE 4 QA) detectó **2 fallos reales** en los valores aplicados en v13.22 y 1 desbordamiento secundario. Corregidos. Sin tocar niveles, sprites, narrativa, jefes ni saves. Verificado: 47/47 módulos `node --check` OK, 27/27 niveles sin incidencias de reachability.

- **Coyote/buffer invertidos vs spec del Comité** (`01_config.js`): el Comité (REGLAS DE SISTEMA) exige coyote ~6 frames y jump buffer ~8 frames (estándar Celeste). v13.22 aplicó **8/6 (invertido)**: coyote demasiado generoso, buffer demasiado ceñido. Corregido a **6/8**. Diferencia jugable: el salto pre-pulsado al aterrizar vuelve a ser tolerante (buffer 8) y la gracia de borde vuelve a ser quirúrgica (coyote 6), no esponjosa.
- **Hit-stop al romper barrera violaba el límite de 80 ms** (`08_tiles.js` `breakDashBarrier`): el Comité (FASE 2.D) exige hit-stop de 40-70 ms al romper con Ira y **prohíbe** ralentí >80 ms. v13.22 aplicó `triggerHitStop(6)` = **100 ms** → violaba ambas reglas. Corregido a `triggerHitStop(3)` = **50 ms** (dentro de 40-70, bajo 80). La sacudida de 8 px se mantiene (decaimiento 0.85 ya en `12_camera.js`).
- **Hit-stop de daño rozaba el límite** (`07_player.js` `damagePlayer`): v13.21/v13.22 usaban `triggerHitStop(5)` = 83 ms, 3 ms por encima de la prohibición de 80 ms. Corregido a `triggerHitStop(4)` = **67 ms**.
- **Afterimage más larga que el rango del Comité** (`07_player.js`): el Comité pide cola visual de 8-12 frames. v13.22 usaba `life:12` + ventana de spawn de 8 → visible ~18 frames (50% sobre). `life` bajado a **8** → ventana útil ~10 frames, dentro del rango. El color sigue siendo la emoción previa (`emotionTrailEm`).

Lo que v13.22 aplicó correctamente y se conserva sin cambios en v13.23: afterimage en color de emoción previa (Checklist #6), respawn en 400 ms (`deathTimer=24`, Fase 1.5), inicialización de campos nuevos en `makePlayer`/`resetPlayer`/`respawnPlayer`, sacudida de 8 px con decaimiento 0.85.

Archivos editados en v13.23: `js/01_config.js`, `js/08_tiles.js`, `js/07_player.js`. Base: copia íntegra de v13.22. v13.21 y v13.22 preservadas sin modificar.

## v13.22 (correcciones de la Biblia de Producción AAA)

Aplicación de 5 correcciones concretas de la Biblia de Producción AAA v13.22 del Comité Ejecutivo de Desarrollo. Sin tocar niveles, sprites del personaje, narrativa, jefes ni saves. Todas verificadas con `node --check` (sintaxis OK en los 3 archivos editados).

- **Coyote time 7 → 8 frames** (`01_config.js`): la biblia Fase 2.1 especifica coyote de 8 frames para controles quirúrgicos. Un frame extra de gracia al salir de plataformas reduce las muertes por "casi llego".
- **Input buffer 8 → 6 frames** (`01_config.js`): la biblia Fase 2.1 especifica buffer de 6 frames. Un buffer más corto hace el salto más ceñido al input real del jugador, evitando saltos fantasma al pulsar antes de aterrizar.
- **Hit-stop + screen shake al romper barrera carmesí** (`08_tiles.js` `breakDashBarrier`): la biblia Fase 2.4 / Checklist #2 exige 6 frames de congelación + sacudida de 8px al romper una barrera con el dash de Ira. Ahora `triggerHitStop(6)` congela la simulación y `Game.camera.shake = 8 * shakeAmount` aplica la sacudida (decaimiento 0.85 ya en `12_camera.js`). Respeta `shakeAmount=0` para accesibilidad.
- **Estela de afterimage al cambiar de emoción** (`07_player.js` `switchEmotion` + `updatePlayer` + `makePlayer`/`resetPlayer`/`respawnPlayer`): la biblia Fase 2.4 / Checklist #6 exige 8 frames de afterimage con el color de la emoción PREVIA al hacer switch. Tras cada cambio se activan `emotionTrailTimer=8` y `emotionTrailEm=prevEmotion`; el bucle de update genera un fantasma cada 2 frames (color de la emoción previa) que se renderiza en `14_render.js` junto al trail del dash. El cambio deja estela visible del estado previo.
- **Respawn en 400ms** (`07_player.js` `killPlayer`): la biblia Fase 1.5 exige respawn < 400ms y muerte sin penalización de progreso. `deathTimer` baja de 35 (~583ms) a 24 frames (= 400ms exactos a 60fps). `scheduleScreen(showGameOver, 1200)` sigue como red de seguridad, pero el jugador reaparece en el checkpoint antes. Los fragmentos, accesorios y emoción ya se conservaban (sin cambios).

Sin cambios en: niveles (`05_levels.js`), sprites (`05c2_sprite_engine.js`, `05c3_nara_png.js`), narrativa/cinemáticas (`16_cinematics.js`), jefes (`10_boss.js`), audio (`02_audio.js`), controles (`03_controls.js`, `18_input.js`) ni saves. Las 4 emociones ya se cambiaban con tecla dedicada e instantánea (Pilar I cumplido desde v13.15); el sistema de cancelación implícito (blend ramp 0.06/frame) supera los 4 frames de la biblia. La bufanda reactiva (`p.scarf`, 6 nodos) cumple el rol del cabello reactivo del Checklist #1; el squash/stretch (decay 0.82/0.86) ya cumple el Checklist #7.

Archivos editados: `js/01_config.js`, `js/08_tiles.js`, `js/07_player.js`. Base: copia íntegra de v13.21 (`work/EMO-SHIFT_TRAVEL_v13.21/`) preservada sin modificar.

## v13.21 (game feel y peso del impacto)

- **Hit-stop**: tras recibir daño, la simulación del mundo se congela 5 ticks (~80 ms) para dar peso al impacto. Los overlays (viñeta, texto flotante) siguen animándose durante la pausa, así el feedback visual no se congela.
- **Viñeta de daño**: flash rojo en los cuatro bordes del canvas al ser herido, con degradado lineal suave (90 px de profundidad) y desvanecimiento en ~20 frames.
- **Aviso de vida baja**: cuando HP = 1 (y maxHp > 1), viñeta roja pulsante con ritmo de "latido" (dos picos por ciclo de ~2 s) para avisar al jugador del peligro sin tapar la acción.
- **Texto flotante de combate**: aparece "-1" en rojo sobre el jugador al recibir daño, y "+1" en dorado al recoger un fragmento. Flotación vertical + escala creciente + desvanecido en los últimos 12 ticks. Respeta `reduceFx`.
- **Knockback de daño**: pequeño retroceso del jugador según la dirección del golpe (si hay jefe activo, usa su posición como origen; si no, usa la dirección de mira). Incluye un "hop" vertical leve (vy = -2.4) para mayor legibilidad del impacto.
- **Cámara con look-ahead**: la cámara se adelanta hasta ±36 px en la dirección del movimiento horizontal del jugador, con suavizado exponencial (factor 0.10). Mejora la anticipación de obstáculos sin mover bruscamente la vista.
- **Nuevo módulo `js/40_game_feel.js`** (~270 líneas) con toda la lógica. Integración mínima e invasiva: 1 script nuevo en `index.html`, hooks defensivos (`typeof === 'function'`) en `07_player.js`, `12_camera.js`, `14_render.js` y `19_game_loop.js`. Si el módulo no carga, el juego funciona exactamente como antes.
- Sin cambios en niveles, sprites del personaje, controles, mecánicas, jefes, historia ni saves. Look-ahead se guarda como primitiva en `Game.cameraLookAheadX` (no en `Game.camera`, que `15_level_manager.js` reemplaza al cargar nivel).
- QA en navegador: cero errores de consola y cero warnings. Verificado `Game.hitStop=5`, `Game.damageFlash=20`, `floatingTexts[0].text="-1"`, `vx=3.20 vy=-2.40` y `Game.cameraLookAheadX` se suaviza sin NaN.

## v13.13 (revisión de recursos v13.5)

- Se inventarió `EMO-SHIFT_TRAVEL_v13.5_Z.ai.zip`: sus 408 archivos se contrastaron con el proyecto activo.
- Los sprites, paletas, audio, animaciones de jefes y demás recursos revisados ya están en `assets/` sin diferencias de bytes.
- El CSS y el módulo de UI adicionales sí están enlazados e integrados en el ZIP, pero no se trasladaron: dependen del DOM anterior, reintroducen gradientes y fuentes remotas, y cambian el mapa por una columna larga que pierde la lectura por capítulos.
- Se documentó por qué se conserva la implementación actual. No cambian juego, sprites, niveles, historia ni mecánicas.
- Informe: `docs/REVISION_ZIP_v13.5.md`.

## v13.12 (puesta en escena y rutas con intención)

- Las viñetas de diálogo ahora usan menos ventanas según el lugar, y la utilería común solo aparece donde aporta contexto; los finales conservan sus objetos propios.
- La cámara tiene un movimiento lento y diferente según el escenario, sin cambios bruscos entre líneas.
- Quitados el rectángulo de aura detrás de Tomás y el halo circular de su entrada; permanece el fundido del sprite.
- L19 conserva el mapa manual con checkpoints, huecos de distinto ritmo, barrera de Ira y desvío opcional; ya no se sustituye por la plantilla global.
- L17 reduce cinco válvulas concentradas a dos estaciones separadas para que cada interacción tenga propósito.
- Selector de dificultad revisado a 1280×800: separación, contraste y lectura confirmados.
- Ratico mantiene una única orientación base a través de sus seis frames; el render solo refleja la secuencia de acuerdo con la dirección del movimiento.
- QA: 27/27 mapas en validador; suite heredada 15/15; 46 módulos JavaScript sin errores de sintaxis.
- Informe de alcance y comparación: `docs/ACTUALIZACION_v13.12.md` y `docs/AUDITORIA_COMPARATIVA_v13.12.md`.

## v13.11 (un viaje más legible y escenificado)

- Se estableció una escala de siete tamaños de texto y se agrandaron diálogos, opciones, tarjetas y elementos de navegación.
- Mapa agrupado por capítulos con tramos legibles; rediseño visual del inventario y del puesto exterior/interior de la tienda.
- Créditos recuperados en un roll lento con lectura manual en ambas direcciones.
- Finales A/B/C con escenarios, objetos y estados emocionales distintos.
- Se reconstruyó la geometría transitable de los 27 mapas manteniendo el arte de fondo; L2 coloca su resorte tutorial en un área despejada.
- QA: 27 mapas reconocidos y 13/13 flujos de la suite heredada; revisar informe v13.11 para límites de cobertura.
- Informe: `docs/ACTUALIZACION_v13.11.md`.

## v13.10 (sesión fiable)

- Centralizado el modo individual/co-op y corregida la carrera donde un WebSocket antiguo podía desactivar una sala nueva.
- Nara conserva el arte, los controles y las mecánicas; el precargador ya no solicita cuatro frames idle inexistentes por dirección.
- Manual, prompt maestro, informe de QA, pie del menú y nombre de carpeta alineados con v13.10.
- Segunda pasada a prólogo, diálogos y recuerdos: acciones pixeladas propias de cada escena, encuadres variables y entradas de jefes ligadas a sus turnos de voz; Nara y sus mecánicas siguen intactas.
- QA: 46 módulos JavaScript válidos, 27 mapas sin incidencias BFS, suite Chrome 13/13, cero errores de página y cero recursos fallidos.
- Informe completo: `docs/ACTUALIZACION_v13.10.md`; detalle de puesta en escena: `docs/MEJORA_CINEMATICAS_REFERENCIAS_2026-10-30.md`.

## v13.9 (la ciudad vuelve a respirar)

- Sustituido el skyline repetitivo por arquitectura urbana pixelada de tres planos: tejados lejanos, fachadas habitadas y estructura de tranvía. Ventanas, cables, faroles, balcones, plantas, nubes pixeladas y luna mate dan escala sin tapar el recorrido.
- Cada mundo usa detalles de barrio propios: estación, canal, archivo, azoteas y recuerdos suspendidos; la emoción sigue modulando el ambiente.
- `hexToRgb` ahora entiende también colores `rgb(...)`, necesarios para las mezclas anidadas del nuevo fondo; así Canvas siempre recibe colores válidos y no reutiliza un `fillStyle` anterior.
- El modo co-op usa `setSessionMode()` como fuente única. Eventos atrasados de un WebSocket viejo ya no pueden desactivar una sesión nueva; salir al menú y pulsar JUGAR deja solo a P1.
- El precargador de Nara limita idle a los cuatro PNG existentes, sin cambiar su sprite, animaciones visibles, controles o mecánicas.
- La arquitectura se genera determinísticamente y se conserva al mover cámara; `reduceFx` reduce luces y motas sin eliminar el decorado.
- Sin cambios en Nara, sus controles o mecánicas.

**QA v13.9 (registro histórico):** 46 módulos pasan `node --check`; validador de 27 mapas sin incidencias de reachability; suite Playwright 11/11 y cero errores de página inesperados. Capturas: `dev/artifacts/v13.9/`. Informe: `docs/ACTUALIZACION_v13.9.md`.

## v13.8 (ajuste de interfaz y salidas)

- La cinemática ya no dibuja el tren rectangular sobre los ventanales; conserva el fondo de estación y su movimiento con detalles de luz pequeños.
- La guía de teclas de pausa ocupa una fila completa debajo de las asignaciones, y el inventario ahora reserva la altura real de las tarjetas para que la explicación no se cruce con ellas.
- Corregidos dos cierres suspendidos: puerta de L17 reubicada sobre el último tramo sólido, y puerta de S6 apoyada en la plataforma de salida.
- El fragmento de L5 que descansaba visualmente en el agua se mueve a una repisa firme.
- Nara, sus controles y sus mecánicas no se modificaron.

**QA:** 46 módulos pasan `node --check`; el validador BFS revisa 27/27 mapas sin incidencias de reachability; Playwright pasa 11/11 comprobaciones con cero errores inesperados de página o recursos. Capturas: `dev/artifacts/v13.8/`. Ver `docs/ACTUALIZACION_v13.8.md` para el alcance y sus límites.

## v13.7 (el puesto del andén)

- La cinemática de cierre cambia el panel ancho por subtítulos compactos cuyo ancho se calcula con la tipografía real. El andén suma marquesina, ventanales, lámparas, reloj, tablero de vías, maleta y plantas dibujados en píxeles sólidos; no se añadió una barra de progreso.
- Tienda rehecha de extremo a extremo: puesto de intercambio propio en los mapas, escaparate con productos, catálogo separado en Mejoras, Suministros y Recuerdos, iconos pixel-art procedurales, saldo destacado y botones de canje con estados claros. Se mantiene el catálogo, los precios, el guardado, los efectos y los controles de compra.
- Corregida la orientación de los cuadros 3 y 4 de Ratico: se normaliza el cambio de lado de la animación antes de orientar el sprite hacia su movimiento. No cambian IA, daño ni hitboxes.
- Reubicados los resortes bloqueados de L2 y L10 a superficies firmes con espacio vertical libre.
- La dirección visual de la tienda se apoya en referencias de itch.io sobre señalética, estados de compra y composición de puestos; no se descargaron ni incorporaron assets externos.
- Sin cambios al personaje jugador, sus controles, física o mecánicas.

**QA:** 46 módulos pasan `node --check`; el validador BFS no detecta destinos o fragmentos inalcanzables en 27 mapas; suite Playwright 11/11, cero errores de página o recursos inesperados. Ver `docs/ACTUALIZACION_v13.7.md` y las capturas en `dev/artifacts/v13.7/`.

## v13.6 (progresión y recuerdos coherentes)

- El cierre final de campaña queda identificado con `isCampaignFinal` en L12. S6 deja de disparar la cinemática final y el logro de completar el juego; se mantiene `isFinal` en L12 para la música y lógica propia del jefe.
- S5 se desbloquea al completar L9 y S6 al cerrar L12. Las descripciones/introducciones ya corresponden a los mapas existentes (raíces, Miedo y vapor; arena opcional con checkpoints), sin prometer objetos de tienda o una mecánica inexistente.
- Los seis niveles secretos cuentan para el logro Secretista y cualquiera puede activar el desenlace B. Se añadieron recuerdos al cierre de S5 y S6.
- En los recuerdos `character: 'nara'` y `character: 'none'` se dibuja solo a Nara; ya no aparece Tomás por defecto ni se duplica la protagonista.
- Corregida la ruta de sprites direccionales de La Voz Original (`final/rotations`); la ruta previa solicitaba ocho archivos inexistentes y dejaba la rotación sin cargar.
- Actualizada la suite de navegador para 27 niveles, transición puerta→recuerdo→selector y el estado actual de personalización; capturas de QA se guardan en `dev/artifacts/v13.6/` (histórico de esa edición).
- El prompt de revisión adjunto se reescribió como guía de precisión y autoría verificable, sin recomendaciones para evadir detectores. Se aplicaron al diálogo solo sus pautas transferibles de ritmo y detalles concretos.
- Sin cambios a `js/07_player.js`, sprites, físicas, controles ni mecánicas del jugador.

**QA:** 46 módulos pasan `node --check`; validador BFS: 27 mapas sin destinos ni fragmentos inalcanzables, L14 requiere habilidades por diseño; suite Playwright: 11/11 comprobaciones y cero recursos faltantes inesperados. Quedan ocho peticiones a frames idle opcionales de Nara; se deja su cargador intacto por la regla de no modificar al personaje.

## v13.5 (orientación y cinemáticas)

- Evitada la doble Nara: las cinemáticas/prólogo ya no dibujan el nivel bajo sus viñetas, el hermano usa su sprite espiritual propio, y las intros de jefe no dibujan de nuevo al jugador debajo.
- Corregida la orientación de los PNG de Ratico y Brasita, cuyas ilustraciones base miran hacia el este y se estaban espejando como si miraran al oeste.
- Sin cambios al sprite, controles o mecánicas del personaje jugador.

## v13.4 (correcciones de capturas)

- Aclarados los textos de logros, retiradas referencias internas y añadidos estados accesibles de desbloqueo.
- Reemplazado el halo liso de los faroles por iluminación pixelada tenue.
- Revisadas las capturas del 30 de octubre; se documentan los defectos ya cubiertos por v13.3 y los artefactos que requieren reproducción en la build.
- Sin cambios al sprite, controles, física o mecánicas del personaje jugador.

## v13.3 (integración de trabajo)

- Integrados en una copia nueva los códigos y recursos v13.2; los ZIP de esa versión coincidían byte por byte con los archivos instalados. Los archivos de v13.1 se usaron solo como comparación.
- UI pixel-art con Silkscreen local, lectura ampliada, mapa vertical por capítulos, pausa con controles reasignados e inventario translúcido que congela el mundo.
- Corazones de vida con pixel art y progresión visual entera/vendada/agrietada/crítica.
- Rehecho el prólogo en escenas de hospital, recuerdos positivos, violencia doméstica implícita y transformación al Andén Cero.
- Tomás real permanece hospitalizado recibiendo atención; el NPC es el recuerdo de Nara y declara sus límites.
- L19 recibe ruta principal despejada, cuatro saltos de dos tiles, checkpoints, barrera de Ira y ruta opcional de Miedo; BFS detectó y permitió recolocar un fragmento de L2.
- Los fragmentos flotantes quedaron anclados a piso/plataforma contextual; se retiraron auras circulares y sombras decorativas de enemigos/jefes, conservando los telegráficos de combate y el tratamiento especial del hermano.
- Espejo Roto cambia de flanco a 112 px, ofrece 72 frames de recuperación vulnerable y un pequeño margen de contacto; no se alteran los controles ni física del personaje.
- Se eliminan referencias obligatorias a la barra de controles ya retirada. El validador de niveles pasa a ser de solo lectura y ejecuta los datos con Node VM.
- Nuevos documentos: informe v13.3, guion completo actualizado, guía técnica vigente y lámina HTML del core loop.
- Revisión de capturas 2026-10-30: textos de logros más legibles y sin claves internas, estado accesible de desbloqueo y halo pixelado discreto para faroles. Ver `docs/REVISION_CAPTURAS_2026-10-30.md` para los elementos que requieren verificación en ejecución.

**QA:** sintaxis JS editada y shape de los 27 mapas pasan. El análisis BFS no detecta fragmentos inalcanzables; L14 requiere habilidades por diseño. Falta validar cada flujo y escena en navegador, debido al bloqueo de acceso local en la sesión de QA.

**Límite de licencia:** autor y licencia de los recursos externos de itch.io están pendientes de identificación.

## v13.0 (La estación en movimiento)

- Integradas y adaptadas las secuencias completas de cinco enemigos terrestres
  desde los PNG de `assets/enemies/full/`, que antes no llegaban al render.
  Brasita, Gotita, Ferrus, Ratico y Farolín usan animaciones de 4–6 cuadros;
  se preservan hitboxes, IA, anclaje al suelo y reglas de combate. Los voladores
  mantienen su arte y animación.
- El prólogo ahora se dibuja a doble resolución, se anima durante cada diálogo
  y muestra a Nara y Tomás actuando con el pasaje, el teléfono y la cinta.
- Intros de jefes y recuerdos usan planos anchos con andén, tren, banca,
  reloj, notas y objetos vinculados a cada conversación. Los personajes cambian
  de pose según quién habla y el diálogo no tapa la acción.
- Se compararon v12.1 y v12.9: 428 archivos y 428 hashes idénticos. La v12.9
  fue la base única; no hizo falta mezclar copias divergentes.
- Se documentan las referencias de ritmo conversacional de Oxenfree y la
  narración visual de GRIS, sin copiar arte, música ni textos de esos juegos.

## v12.9 (Voces que vuelven)

- Se incorporaron los sprites enviados de Eco Menor, Guardián del Silencio y
  La Voz Original: poses de ocho direcciones y clips PNG separados por estado.
  Los GIF quedan archivados como fuente y el juego no los reproduce directamente.
- Los clips de aviso, ataque, daño, entrada y disolución se activan desde el
  estado correspondiente; las acciones no se repiten fuera de su turno.
- Intro de jefes con casetera animada, diálogo temporizado por longitud y
  retratos/poses actualizados; se reescribieron los intercambios para reconocer
  agotamiento, miedo, interpretaciones erróneas y la decisión de escucharse.
- Interfaz, mundo y cinemáticas usan colores planos más claros; se eliminaron
  los degradados y el cian neón de la vista previa.
- Carteles interactivos enseñan el resorte y la columna de vapor junto a ellos.
- Nuevos motivos sonoros sintetizados y originales: «Puerta de andén»,
  «Hilo de cinta», «Vapor ascendente» y «Lectura de cartel».
- Documentación técnica, guion, guía de arte y especificación de Unity
  actualizados; se añaden referencias de escucha empática y carga de cuidados.

## v12.8 (La llamada que sí llega)

- Guion narrativo completo con cuidado familiar, presión económica, agotamiento,
  distancia entre hermanos y una reconexión que no promete borrar el pasado.
- Dos capítulos de epílogo se integran al grafo (L19 → L20 → L21 → L12), con
  recuerdos y progresión retroactiva para partidas que ya completaron L19.
- El pelo de Nara toma la paleta de la emoción activa. Se conserva su modelo,
  hitbox, animaciones y controles; la sombra de contacto del jugador se elimina.
- El vapor de caldera puede elevar al jugador hasta seis tiles desde el impulso,
  para encadenar ascensos sin subir indefinidamente.
- Espejo Roto mantiene distancia, no acepta golpes al teletransportarse ni fuera
  de su recuperación, y muestra un ritmo de ataque y castigo más legible.
- La notificación de nivel completado se limpia al comenzar la cinemática.
- Auditoría de 27 mapas: L14 y L15 corrigen ubicaciones sin apoyo y los
  enemigos aéreos demasiado altos de S2, S3 y S6 se reubican junto a repisas.
- Variantes terrestres asignadas a los enemigos nuevos para que aparezcan
  sobre suelo real en vez de usar el eco flotante por defecto.
- Añadido relay Node/WebSocket y lobby por código para sincronizar avatares entre
  dos PCs. Requiere desplegar el servidor accesible; enemigos y progreso aún no
  son autoritativos ni compartidos.
- Actualizados guion, documentación técnica, referencias y especificación Unity.

## v12.7 (Reflejos y sesión limpia)

- Al volver al menú principal se cierra la sesión local co-op, se desactiva
  P2 y se oculta su HUD. El botón JUGAR también inicia explícitamente en
  modo individual; CO-OP LOCAL vuelve a activarlo de forma intencional.
- Redibujados Eco Menor, Espejo Roto, los ecos de Voltio del nivel del Eco y
  Hueso del Espejo, con máscaras, siluetas y detalles pixel-art propios.
- Los clones de Espejo Roto usan una criatura facetada original en vez de
  reutilizar la silueta simple del jugador. Se conservan sus embestidas,
  tiempos, colisiones y posibilidad de destruirlos con dash.
- Nara, sus sprites, controles y física no se modifican.


## v12.6 (Atlas de madrugada)

- Rediseñados L2, L5, L7 y L10 con cuatro lecturas de recorrido: techos de
  vagones escalonados, bóveda de cisterna, puentes ocultos cortos y jardines
  en terrazas con columnas de corriente.
- L7 conserva el camino oculto de Miedo, con cruces breves y apoyos sólidos
  para enemigos y objetos. El grafo de avance y las condiciones de salida se
  mantienen.
- Cambiada la paleta de UI y escenario a azul tinta, cobre apagado, lavanda
  ceniza, jade gris y marfil cálido. Sin tonos neón.
- La paleta ambiental de cielo, parallax y suelo se separa de los colores de
  Nara; su arte, controles, física y mecánicas permanecen intactos.
- Actualizados subtítulos e intros de los nuevos recorridos con detalles
  cotidianos de turnos de cuidado, viajes tarde y mensajes aplazados.


## v12.5 (Estación de memoria)

- Unificada la interfaz en una paleta mate de carbón, latón envejecido,
  musgo, madera, terracota y marfil; retirados los acentos cian/violeta
  intensos, los gradientes rosa/cian y las sombras luminosas de neón.
- Atenuados los destellos de jefes, los fragmentos orbitantes y el polvo de
  cinemáticas para conservar siluetas legibles sin halos que las oculten.
- Suavizados los brillos más blancos y saturados de sprites enemigos y jefes;
  se mantienen sus formas, patrones, colisiones y comportamiento.
- Nara, su arte, sus animaciones, controles, física y mecánicas permanecen
  intactos. Los cambios de esta versión son de presentación.


## v12.4 (Farolín y rutas aterrizadas)

- Reemplazada la criatura humanoide Vigía por Farolín, una criatura terrestre
  original de andén; el arte antiguo deja de participar en el juego.
- Corregido el anclaje de PNGs terrestres para apoyar los pies sobre la baldosa.
- Reubicados enemigos voladores de L6, L7 y L8 dentro de una distancia de salto
  alcanzable, y el Farolín de L14 sobre una plataforma.
- Auditoría estática de los 25 niveles: los siete NPCs tienen suelo y los 88
  enemigos registrados cuentan con apoyo o quedan al alcance de un salto.
- Normalizadas 45 filas irregulares para que los mapas conserven su ancho de
  120 tiles.
- Reubicadas válvulas que estaban suspendidas, junto con los faroles y
  checkpoints colocados sobre huecos.
- Se conserva intacto el modelo, los sprites y el movimiento de Nara.

## v12.3 (Espejo Roto, L19 y presentación)

- Quitadas las líneas horizontales del fondo de recuerdo que parecían una barra.
- Corregido el anclaje visual de enemigos terrestres; se amplían los canvas de
  sprites cuando las filas superan el marco para evitar recortes.
- Espejo Roto alterna clon y cambio de flanco cercano, con ataques previsibles,
  ventanas de dash y 8 HP por fase. Se eliminó el gran brillo diagonal del sprite.
- Rediseñado L19 en tramos cortos con tres checkpoints y seis fragmentos a una
  altura alcanzable con salto normal; H es solo una ruta adicional.
- Nara, su módulo de movimiento y sus sprites no se modificaron.
- Revisión estática realizada; no se ejecutaron pruebas automatizadas ni partida.

## v12.2 (flujo de finalización)

- Corregido el bloqueo al completar un nivel: `completeLevel()` referenciaba
  una variable inexistente y la excepción impedía mostrar la cinemática final
  o volver a una pantalla de menú.
- Añadida protección contra dobles finalizaciones durante la animación de
  salida para evitar recompensas y transiciones duplicadas.
- El botón de abandonar desde pausa vuelve ahora al menú principal, igual que
  indica su etiqueta.

## v9.3 (correcciones de la guía de auditoría específica)

### Personaje (Sección 1)

- **FIX CRÍTICO recursión en motor PNG**: `drawNara` se había
  redeclarado en `05c3_nara_png.js` después de guardarla en
  `_originalDrawNaraRLE`. Por hoisting de JS, el alias acababa
  apuntando a la nueva función PNG → cuando un PNG no cargaba, el
  fallback se llamaba a sí mismo (recursión infinita). Arreglado:
  la función RLE ahora se llama `drawNaraRLE` (nombre exclusivo)
  y el alias apunta a ella, no a `drawNara`.

- **Spawn P2 separado de P1 en co-op**: `spawnPlayerAtLevelStart`
  ahora busca una posición adyacente libre (con suelo y sin
  obstáculos) para P2 cuando `Game.coopMode && p.isP2`. Antes, P1
  y P2 leían el mismo tile `P` y se dibujaban uno encima.

- **P2 visualmente distinguible**: añadido aro cian alrededor de
  P2 (motor PNG no aplica P2_LOOK). El aro sigue al personaje.

- **Gorros alineados con motor PNG**: `drawHat` ahora recibe
  `frameW` y `baseline` como parámetros opcionales. El motor PNG
  pasa sus métricas (48×48, baseline 38); el motor RLE usa las
  suyas (40×36, baseline 34). El gorro se dibuja ANTES de
  `ctx.restore()` para que comparta alpha y transformaciones.

### Selección de niveles (Sección 2)

- **Pantalla arranca arriba**: `#levelSelect` ahora usa
  `justify-content: flex-start` con `overflow-y: auto` en vez de
  centrado vertical. Antes, al haber 20+ tarjetas, el inicio de
  la lista quedaba recortado.

- **Reset de scroll al abrir**: `showLevelSelect()` fuerza
  `scrollTop = 0` (al abrir y tras un `requestAnimationFrame`)
  para que al reabrir la pantalla no se quede en una posición vieja.

- **Numeración por CLAVE real**: las tarjetas ahora muestran el
  número extraído de la clave (`L1` → `01`, `L15` → `15`), no el
  índice del objeto. Antes, como las claves no están en orden
  numérico estricto (L15 aparece antes que L7), los números
  parecían desordenados.

- **Jefes no clasificados como rutas**: la agrupación por
  sección ahora usa `lvl.isRoute` (campo explícito) en vez de
  `lvl.next` (que también lo tienen los jefes que desbloquean
  bifurcaciones, lo que los clasificaba erróneamente como
  "RUTAS ALTERNATIVAS"). Añadido `isRoute: true` a L13 y L14.

### Personalización (Sección 3)

- **Personalización funcional con motor RLE**: al arreglar el
  fallback PNG, el motor RLE (`drawNaraRLE`) vuelve a estar
  disponible para recolorear outfit/scarf/hat. La vista previa y
  el juego usan el mismo motor.

### Respawn cooperativo (Sección 4)

- **Checkpoint compartido en co-op**: al activar un checkpoint,
  se actualizan AMBOS jugadores (no solo el que lo toca). Antes,
  P2 podía conservar el spawn inicial mientras P1 avanzaba.

- **Respawn cerca del compañero**: `findRespawnNearPartner(p, other)`
  busca una posición segura (sin paredes, con suelo, sin pinchos,
  sin overlap) a un lado o un tile arriba del compañero vivo.

- **coopWipe flag**: nuevo estado `Game.coopWipe`. Se activa cuando
  AMBOS mueren. Mientras esté activo, los respawns usan el
  checkpoint compartido en vez de seguir al compañero (evita que
  el primero que revive "llame" al segundo a una posición donde
  el compañero sigue muerto). Se limpia cuando ambos están vivos.

- **Sin Game Over en co-op wipe**: la regla co-op es volver al
  checkpoint compartido, no mostrar Game Over. Game Over solo en
  single-player.

- **Separación post-respawn**: si ambos mueren y reviven
  secuencialmente, el segundo usa `findRespawnNearPartner` para
  no quedar encima del primero.

### Poderes (Sección 5)

- **revealRadius IMPLEMENTADO**: la mejora "Visión ampliada"
  ahora tiene efecto real. En miedo, las plataformas ocultas (H)
  solo se revelan dentro de un radio del jugador. Sin mejora:
  radio de 4 tiles (~112px). Nivel 1: 8 tiles. Nivel 2: 14 tiles.
  Pulso visual en el borde del radio cuando la mejora está activa.
  Antes, todos los H se revelaban globalmente en miedo, lo que
  hacía la mejora inútil.

### Paleta (Sección 6)

- **Aplicada Paleta_Emo.zip (palette.png)** a CSS (`styles.css`)
  y al mundo (`EMOTION_INFO` en `01_config.js`). Los 8 colores
  principales de la identidad del juego:
  - Amarillo lima #DFE05C → acento primario, Alegría, fragmentos
  - Verde bosque #10422B → Calma, vegetación
  - Vino #5D1034 → Miedo, fondos misteriosos
  - Borgoña osc. #511410 → Ira, sombras
  - Naranja #EB5A2F → Ira (acento), daño, avisos
  - Crema #FAE9E1 → texto principal
  - Malva #D8BADA → acento secundario, Miedo (clásico)
  - Rosa pálido #EFB1D1 → secretos, recompensas, glow de Miedo

## v9.2 (auditoría general)

- Bucle con paso fijo (60 ticks/s a 30/60/120 FPS).
- Co-op: cámara compartida, puerta requiere ambos, muerte individual → respawn.
- Persistencia robusta: SAVE_VERSION=2, validación, migración.
- Controles con event.code + detección de conflictos.
- Teclas pegadas limpiadas en blur/visibilitychange.
- Ventana por aspect-ratio (sin transform:scale).
- reduceFx realmente reduce partículas (pool de 300).
- Modo depuración con hitbox/velocidad/estado.
- Cancelación de transiciones pendientes.
- Audio sin solapamientos (crossfade cancelado).

## v9.1 (entrega inicial)

- Personaje con GIFs reales (PNG) en vez de RLE.
- Run a 8 fps (suave, no titila). Walk = run a ½ velocidad.
- Crouch: 3 frames + congelado en último frame mientras ↓.
- Boss.attackTimer decrementa (jefes atacan).
- Música: 9 MP3 nuevos del autor.

## v9.4 (extracto selectivo de guía externa)

Aplicado solo lo útil de la guía externa (lo demás descartado por
falta de assets o por ya estar resuelto en v9.3):

### Personaje estable al respirar
- **Compensación horizontal por frame (IDLE)**: los 4 PNG de
  `idle_east/west` tienen encuadres ligeramente distintos (el
  personaje está ±1-2px desplazado en algunos frames). Sin
  compensación, el personaje "tiembla" horizontalmente al ciclo
  de respirar. Añadido `frameHOffsets` en `NARA_PNG` con offsets
  calculados como `avg_center - frame_center`. Aplicado solo a
  animaciones con `src='idle'` (run/jump mantienen su movimiento
  natural de la pose).
  - East centers: 23, 22, 21.5, 22.5 → offsets: -0.75, +0.25, +0.75, -0.25
  - West centers: 24, 25, 25, 25    → offsets: +0.75, -0.25, -0.25, -0.25

- **Eliminado bob vertical de 1px en idle**: el `fx.bob` aplicaba
  `Math.sin(animTime*0.05) > 0.55 ? 1 : 0` — un movimiento vertical
  artificial de 1px cada ~2s. La respiración ya está en los 4
  frames del GIF; el bob extra rompía la sensación de "anclado".
  Ahora `bob: 0` siempre. Verificado con VLM: "no wobble, no jitter".

### Cinemática determinista
- **Partículas del retrato sin Math.random por frame**: en
  `drawCinemaPortrait` se usaba `0.10 + Math.random()*0.25` para
  el alpha de cada mota. Como `renderCinematicFrame` se llama cada
  6 frames, las motas recalculaban su alpha y titilaban. Ahora el
  alpha es determinista por índice: `0.10 + (Math.sin(i*0.7)*0.5+0.5)*0.25`.
  Verificado: los valores RGBA de las motas son IDÉNTICOS entre
  renders sucesivos.

### Descartado (no aplicable a este codebase)
- Frames de `Idle_crouching` y `Idle_falling-back-death`: los GIFs
  no están en personaje.zip. Crouch ya usa jump frames 0-2; hurt
  usa jump frame 7. Para añadir animaciones dedicadas necesitaría
  los GIFs originales.
- Fase de "recuperación de recuerdo" al salir por la puerta:
  requiere arte adicional para el efecto central con el nombre del
  recuerdo. La secuencia de salida actual (walk → open → absorb →
  fade) ya cubre la transición.

## v9.5 (comportamientos solicitados por el usuario)

### Personaje — comportamientos explícitos

- **IDLE = ESTÁTICO**: el usuario pidió "idle = estático" (sin
  respiración). Cambiado `idle` en `NARA_PNG.anims` a
  `fps=1, n=1, loop=false` → siempre frame 0, sin ciclo. Los 4
  frames del GIF siguen disponibles para lookup/interact.
- **WALK/RUN = solo lateral**: verificado que el GIF `run` no
  tiene bob vertical (los 8 frames tienen el mismo bounding box
  vertical y=9-38, height=30). La animación es 100% lateral.
- **JUMP mientras corre → vuelve a WALK al aterrizar**: el state
  machine ya funcionaba así (jump→fall→run al grounded=true). El
  usuario pedía "si toca el suelo entonces es el de caminar" →
  confirmado en runtime.
- **DASH da igual**: dash usa run sprites con tilt, no se cambió.

### FIX CRÍTICO: crouch se hundía 10px bajo el suelo

- **Bug**: en `05c3_nara_png.js` y `05c2_sprite_engine.js`, el
  cálculo de `footY` usaba SIEMPRE `NARA_HITBOX_H` (26 = altura
  de pie). Al agacharse, `p.h` pasa a `CFG.CROUCH_H` (16), pero
  el render seguía calculando `footY = y + 26*scale`, así que los
  pies del sprite se dibujaban 10px POR DEBAJO de la línea del
  suelo (los pies se hundían bajo la hierba).
- **Fix**: ahora se usa `hitH = (state === 'crouch') ? CROUCH_H
  : NARA_HITBOX_H`. Cuando está agachado, `footY = y + 16*scale`
  = la línea real del suelo (p.y + p.h con p.h=16). Verificado:
  `feet_y = 393` al agacharse = `feet_y` al estar de pie.
  VLM confirmó: "feet are on top of the green grass line, not
  sinking below the ground".

## v9.6 (tiendas, enemigos PNG, IA)

### Tiendas (máquinas expendedoras) — NUEVO SISTEMA COMPLETO

- **Tile 'M' (máquina expendedora)**: nuevo tipo de tile renderizado
  con el sprite 'vending' (ya existía en WORLD_DATA pero no se usaba).
  Indicador "E" pulsante cuando el jugador está cerca.
- **SHOP_ITEMS centralizado** (en `06_game_state.js`): catálogo de
  14 items en 3 categorías:
  - **Mejoras** (6): suben nivel de UPGRADES existentes (dashRange,
    cooldown, doubleJump, slowFall, revealRadius, maxHp). Respetan
    maxLevel de UPGRADES.
  - **Consumibles** (3): poción (cura vida, tecla P), escudo (absorbe
    1 golpe), vida extra (revive al morir). Se guardan en
    Game.inventory.
  - **Cosméticos** (5): desbloquean bufandas/gorros/atuendos en
    unlockedAccessories (oneTime=true, no se pueden volver a comprar).
- **Overlay #shopScreen + 29_shop.js**: pausa el juego (state='shop'),
  muestra tarjetas con nombre/descripción/precio/nivel actual, filtra
  por estado (comprable / no asequible / ya comprado / al máximo),
  botón de cierre, cierra con E o ESC.
- **Distribución centralizada** (configuración en `add_shops.py`):
  - L5 (CAVERNAS REFLECTANTES): M en col 87
  - L7 (VOLTAJE NOCTURNO): M en col 75
  - L10 (BRISA ALTA): M en col 60
  - L13 (ESTACIÓN ESPEJO): M en col 73
  - L16 (JARDINES COLGANTES): M en col 60
  - **L1, L2, L3, L4: SIN tiendas** (regla 1 respetada)
  - **Separación mínima 2 niveles** entre tiendas (regla 3 respetada)
  - **Sin tiendas en jefes** (L3, L6, L9, L12)
- **Persistencia**: SAVE_VERSION bumped a 3. Inventario + purchasedItems
  añadidos al blob. Validación al cargar (tipos + rangos). Migración
  legacy automática.
- **Co-op**: solo P1 abre la tienda (evita doble-apertura). El
  descuento de puntos se hace UNA vez. AMBOS jugadores ven el efecto
  (escudo/vida extra protegen a cualquiera).
- **Anti-doble-compra**: interactCooldown en 07_player evita reabrir
  la tienda cada frame; oneTime en cosméticos; maxLevel en upgrades;
  já desbloqueado en cosméticos.

### Enemigos con sprites PNG reales

- **Mapeo SPECIES → carpeta PNG** (en `05c4_enemy_png.js`):
  - brasita → brasita (3 frames, 22x24)
  - gotita → gotita (3 frames, 24x18)
  - voltio → voltio (3 frames, 22x20)
  - petalo → cefiro (3 frames, 26x20)
  - ferrus → golemita (3 frames, 26x28)
  - hueso → sombrita (3 frames, 22x24)
  - ratico → (sin PNG directo; usa RLE fallback)
- **drawEnemyCreature** actualizado: intenta PRIMERO el PNG, si no
  está disponible cae al RLE de WORLD_DATA (NO usa placeholders
  genéricos).
- Assets copiados a `assets/enemies/` (6 carpetas con 3 frames cada una
  + set completo `enemigos/full/` con 7 enemigos de 4-6 frames).

### Objetos del juego (assets nuevos integrados)

- 23 objetos PNG copiados a `assets/objects/`: brújula, cerezas,
  cofre, corazón, corona, diamante, espina, estrella, farol, flor,
  gafas, hoja, libro, llave, moneda, poción, raíz, rubíes, trébol,
  tronco, trueno, vela, fragmento, puerta, eco, checkpoint, etc.
- Disponibles para futura integración como iconos de tienda o
  objetos de nivel.

### Pruebas realizadas (todas superadas)

- ✅ L1, L2, L3, L4 SIN máquinas expendedoras (count=0)
- ✅ L5, L7, L10, L13, L16 CON 1 máquina expendedora cada uno
- ✅ L3, L6, L9, L12 (jefes) SIN tiendas
- ✅ Abrir tienda con E junto a máquina
- ✅ Comprar mejora (up_dashRange: 500→420 pts, level 0→1)
- ✅ Comprar consumible (c_potion: 420→390 pts, inventory.potion 0→1)
- ✅ Compra inválida (puntos insuficientes) retorna false
- ✅ Compra oneTime (cos_hat_flower): primera OK, segunda bloqueada
- ✅ Compra upgrade al máximo (up_maxHp ×4: 3 compras OK, 4ª bloqueada)
- ✅ Cerrar tienda con ESC o E (state: shop → playing)
- ✅ Persistencia tras reload: memoryPoints, upgrades, inventory,
  purchasedItems todos restaurados
- ✅ Enemigo brasita en L2 renderiza con PNG (22x24, 3 frames)
- ✅ Sintaxis JS válida en todos los módulos

### Funciones pendientes (no implementadas en v9.6)

- **Mejora de IA de enemigos**: los enemigos siguen con su patrulla
  senoidal original. No se ha añadido detección/seguimiento del
  jugador. La patrulla actual es estable y no se rompe.
- **Rediseño visual completo de mapas**: la paleta Emo (v9.3) ya está
  aplicada a CSS y EMOTION_INFO. No se han modificado las geometrías
  de los niveles (mantener la estabilidad).
- **Consumible "vida extra" y "escudo"**: ya están integrados en
  damagePlayer/killPlayer (consumo automático), pero no se han
  añadido a la HUD como iconos visibles.

## v12.2 — La cinta incompleta (27-10-2026)

- El menú tiene un orden estable independiente del grafo de desbloqueo.
- Eliminado el fallback que avanzaba usando el orden de declaración de `LEVELS`; conectadas las ramas L6–L15/L17–L18–L7, L10–L11/L16 y L11–L12/L14/L19.
- Las escenas narrativas de cierre se reproducen también en repeticiones aunque el recuerdo ya esté registrado.
- Ampliados el prólogo y los recuerdos con situaciones de cuidado, dinero, agotamiento y comunicación familiar.
- Los recuerdos muestran escenarios de estación y sprites de jefe existentes; corregidas claves de paleta de Voltio y Pétalo.
- Nara y su módulo de movimiento no se modificaron.
- Actualizadas las guías técnicas, dirección de arte y especificación Unity; añadido `docs/ACTUALIZACION_v12.2.md` como referencia actual.



## v13.1 — Manual completo unificado (2026-10-28)

- Se consolidaron las 27 fuentes Markdown de la distribución en `MANUAL_COMPLETO_DEL_JUEGO.md`, con una ficha de estado vigente y el archivo completo de documentos históricos.
- Se actualizó el README para dirigir a la referencia única y aclarar que v13.1 es una revisión documental del juego v13.0.
- No cambia el código, los recursos, el personaje principal, las mecánicas ni la versión ejecutable.

## v13.2 — Core loop para reunión (2026-10-29)

- Se añadió una lámina HTML de una página y una versión Markdown editable del ciclo principal.
- El README ahora muestra el acceso a la presentación en un lugar destacado.
- Se parte de la guía de Deliberate Game Design: pocas acciones conectadas y las tres preguntas sobre acción, obstáculo y motivación.
- Solo cambia documentación/presentación; el juego ejecutable sigue en v13.0 y no se modifican personaje ni mecánicas.


## v13.19 (rediseño visual: menú, tienda, level map, créditos, paleta)

- **Paleta viva y atmosférica**: colores más saturados con gradientes de cielo de 3 tonos por emoción, parallax de 3 capas distinguibles, starColor y moonColor por emoción.
- **Menú principal rediseñado**: fondo con estrellas titilantes, niebla animada, logo flotante, tarjetas de emociones con gradientes y hover animado, botones con gradiente y sombras.
- **Level map rediseñado**: tarjetas horizontales con iconos, estados visuales (bloqueado/disponible/completado), hover con desplazamiento.
- **Tienda rediseñada**: border cobre, header con gradiente, sign con glow, cards con gradiente y hover.
- **Créditos rediseñados**: secciones con border-left cobre, logo final con glow animado, sin Kevin/Camila/Natalia (solo Jhon + IAs).
- **Variables CSS actualizadas**: todos los colores coinciden con la paleta nueva.
