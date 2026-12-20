# 03 — Curva de Dificultad, Aprendizaje y Matriz de Pruebas

**Fecha:** 2026-12-19  
**Objetivo:** Estructurar cómo el jugador aprende, practica, combina y domina las cuatro emociones a lo largo de los 24 niveles de campaña/ruta y 6 secretos, y definir una **matriz de pruebas reproducible** que gobernará la validación del Prompt 04.

---

## 1. Modelo pedagógico de 6 fases (aplicado a toda mecánica)

Toda emoción o elemento de puzle del juego debe seguir esta secuencia de seis pasos, evitando lanzar al jugador a retos sin introducción previa:

| Fase | Nombre | Regla de diseño | Ejemplo en EMO-SHIFT TRAVEL |
|---|---|---|---|
| **1** | **Enseñar** | Presentar la mecánica en aislamiento visual claro (el entorno sugiere la solución antes que el texto). | `L1`: barrera roja `B` frente a Nara con Ira activa; `L4`: estanque de agua `W` con fondo seguro. |
| **2** | **Practicar en entorno seguro** | Permitir repetir la acción 2–3 veces sin riesgo mortal ni enemigos encima. | `L1` (primeras 2 barreras sobre suelo plano); `L4` (primer canal de agua sin pinchos); `L7` (primer puente `H` sobre suelo seguro). |
| **3** | **Combinar con una mecánica conocida** | Unir la habilidad nueva con salto, resorte o una emoción previa. | `L4–L5` / `L15`: Ira calienta `V` + Calma levanta vapor; `L8`: Miedo (`H`) + Ira (`B`). |
| **4** | **Introducir una variación** | Cambiar ritmo, verticalidad o presión (cristales `Y`, enemigos reactivos, corrientes `^`, compuertas `G/O`). | `L13`: `Y` + `G/O` + `J`; `L11`: `B` + `W` + `V` + `^` + `X`. |
| **5** | **Evaluar dominio** | Prueba concentrada en una sección exigente o un encuentro de jefe con patrones claros. | Jefes `L3`, `L6`, `L9`, `L12`; rutas opcionales `L14`, `L19` y secretos `S1–S6`. |
| **6** | **Descanso / recompensa narrativa** | Espacio tranquilo, checkpoint, diálogo con el Recuerdo de Tomás (`Q`), reliquia (`R`) o recuerdo cinemático tras superar el pico. | Recuerdos post-nivel, `L16 Jardín de Vuelta`, `L20 Sala de Espera`, `L23 Patio entre Estaciones`, `L24 Andén de la Mañana`. |

---

## 2. Curva de aprendizaje a lo largo de la campaña (24 + 6 mapas)

| Tramo | Niveles | Emoción / Foco principal | Ritmo de aprendizaje y dificultad |
|---|---|---|---|
| **Tramo 1 · Umbral e Impulso** | `L1`, `L2`, `L3` (Jefe) | **Ira** + movimiento base, salto variable, barreras `B`, resorte `J`. | Enseña `L1`, practica/varía `L2`, evalúa en `L3 Eco Menor` (12 HP). Checkpoints frecuentes (cada ~25–30 tiles). |
| **Tramo 2 · Peso y Flujo** | `L4`, `L5`, `L6` (Jefe), `L15` | **Calma** + agua `W`, caída lenta, calderas `V` (sinergia **Ira → Calma** y **Calma → Ira**). | `L4` enseña `W` seguro y primera `V`; `L5` combina con tienda `M` y enemigos; `L6 Guardián` evalúa lectura física; `L15` consolida calderas. |
| **Tramo 3 · Lo No Dicho** | `L17`, `L18`, `L7`, `L8`, `L9` (Jefe), `L13` | **Miedo** + plataformas ocultas `H` (con fade 400 ms), cristales `Y`, compuertas `G/O`. | `L7`/`L18` enseñan `H` con pistas de polvo; `L8` combina `B + H + W`; `L13` varía con `Y + G/O`; `L9 Espejo Roto` evalúa lectura de reflejos y clones. |
| **Tramo 4 · Altura y Decisiones** | `L10`, `L16`, `L11`, `L14` | **Alegría** + doble salto, corrientes `^`, sinergia **Miedo → Alegría** (+30%) y **Alegría → Calma/Ira**. | `L10` enseña `^` y doble salto con respiro; `L16` ofrece descanso y práctica; `L11` combina las 4 emociones; `L14` es ruta aérea exigente opcional. |
| **Tramo 5 · Epílogo de Camino y Clímax** | `L19`, `L20`, `L21`, `L22`, `L23`, `L24`, `L12` (Jefe Final) | **Integración emocional** + ritmo narrativo y reliquias `R`. | `L19` exige precisión manual con checkpoints; `L20–L23` alternan tensión y descanso con reliquias `R`; `L24` es pausa serena previa al clímax en `L12 La Voz Original` (4 fases). |
| **Desvíos Secretos** | `S1–S6` | **Dominio opcional y exploración.** | Dificultad por encima de la media de su capítulo pero siempre justa; nunca bloquean la historia principal. `S6 Hoyo Negro` es reto post-campaña con derecho explícito a parar/salir. |

---

## 3. Criterios para modular dificultad sin inflar daño ni enemigos

La dificultad en EMO-SHIFT TRAVEL debe escalar por **complejidad espacial y ritmo de decisión**, no convirtiendo enemigos en esponjas ni llenando pantallas de pinchos:

1. **Qué SÍ escala la dificultad:**
   - Combinación simultánea de 2 o más emociones (ej. `H` + `B`, `V` + `W`, `^` + `Y`).
   - Ventanas más ajustadas de aterrizaje (plataformas más cortas, cristales `Y` encadenados).
   - Mezcla de enemigos terrestres + voladores que invitan a elegir la emoción correcta en lugar de pulsar dash a ciegas.
   - Espaciado gradual de checkpoints (de frecuentes en `L1–L3` a moderados en `L11–L24`, sin superar jamás ~30 s de repetición).
2. **Modos de dificultad (`DIFFICULTY` en `01_config.js`) claros y justos:**
   - **Fácil (`easy`):** `5 HP`, velocidad enemiga `0.7×`, todos los checkpoints activos, asistencia sugerida sin castigar logros de historia.
   - **Normal (`normal`):** `3 HP`, velocidad enemiga `1.0×`, experiencia de referencia equilibrada.
   - **Difícil (`hard`):** `2 HP`, velocidad enemiga `1.25×` (reducido ligeramente de `1.3×` para preservar telegraphs legibles), menos checkpoints intermedios en niveles largos (siempre mínimo 1 por nivel y siempre 1 antes de zonas críticas).
3. **Checkpoints, rutas opcionales y secretos:**
   - Un checkpoint `C` siempre va **antes** de una sección exigente y **después** de un puzle complejo para no repetir lo ya dominado.
   - Las rutas opcionales (`L13`, `L14`, `L17–L18`, `L22–L23`) y las reliquias `R` pueden plantear el reto más alto porque son decisiones voluntarias con recompensa narrativa y económica.

---

## 4. Matriz reproducible de pruebas de gameplay (Base para Prompt 04)

Cada caso se ejecutará en Prompt 04 mediante pruebas automatizadas en Chrome headless (CDP) y/o protocolo manual paso a paso cuando requiera verificación visual/táctil.

| ID | Categoría | Escenario / Paso reproducible | Criterio de aceptación (Pasa si...) |
|---|---|---|---|
| **TST-01** | **Saltos cortos, largos y encadenados** | En `L1`: (a) pulsar Espacio 3 ticks y soltar; (b) mantener Espacio 25 ticks; (c) pulsar Espacio 6 ticks antes de aterrizar. | Altura corta ≈ `1.7–2.1` tiles; completa ≈ `3.8–4.0` tiles; la curva `vy` no corta en seco en 2 ticks; salto pre-pulsado despega en el frame exacto del aterrizaje; `upgrades.doubleJump` no altera el salto normal. |
| **TST-02** | **Bordes y plataformas pequeñas** | En `L1` / `L19`: (a) correr hacia borde y soltar al entrar al último tile; (b) caer del borde y pulsar Espacio a los 5 ticks y a los 7 ticks (`assistJump=0`). | Se detiene sin resbalar al vacío en ≤ 8 ticks; salta a los 5 ticks (coyote OK) y NO salta normal a los 7 ticks. |
| **TST-03** | **Cambio de emoción en tierra y aire** | En `L10` (con 4 emociones activas): alternar `1 → 2 → 3 → 4` en suelo y en pleno salto. | Cambio instantáneo (≤ 1 tick), cabello/HUD/audio actualizan, estela de 8 frames con emoción previa, sin tirones bruscos de `vx`. |
| **TST-04** | **Dash (horizontal, vertical y límite aéreo)** | En `L1`: (a) `Shift` en suelo (`→`/`←`); (b) `W + Shift` hacia arriba; (c) `S + Shift` en aire hacia abajo; (d) intentar 2.º dash aéreo sin aterrizar; (e) intentar dash en Calma/Miedo/Alegría. | Dash solo dispara en Ira; 4 direcciones cardinales limpias; 2.º dash aéreo bloqueado hasta tocar suelo/pared/resorte; *dash buffer* de 4 frames funciona; `S + Shift` en tierra no se traba. |
| **TST-05** | **Dash contra barreras `B` y enemigos `E`** | En `L1`: hacer dash de Ira contra `B` y contra un enemigo terrestre. | `B` se rompe con hit-stop `50 ms` (3 ticks) y partículas; enemigo muere, registra Bestiario, suma estrellas y Nara NO recibe daño mutuo de contacto. |
| **TST-06** | **Agua `W`, caída lenta y vapor `V`** | En `L4` / `L15`: (a) caminar sobre `W` en Calma vs otra emoción; (b) caer en Calma con `slowFall=0` vs `slowFall=3`; (c) dash de Ira sobre `W` (Ola Mineral); (d) dash de Ira en `V` → cambiar a Calma. | En Calma `W` es sólida con hit-stop `50 ms`; `slowFall=3` cae **más lento** que `slowFall=0`; Ola Mineral lanza `1.5×` salto; vapor sube hasta 6 tiles y funciona igual en co-op. |
| **TST-07** | **Plataformas ocultas `H` y cristales `Y`** | En `L7` / `L13`: (a) pararse sobre `H` en Miedo y cambiar a Ira; (b) saltar de `H` a Alegría en ≤ 8 ticks y hacer doble salto; (c) permanecer sobre `Y` en normal vs Miedo. | `grounded` estable los 24 ticks de fade (`400 ms`) y luego cae; combo `Miedo→Alegría` da `+30%` altura y `comboState='connect'`; `Y` se agrieta en 3 pasos, dura `+15 f` extra en Miedo y se quiebra (regenerando si se aprueba). |
| **TST-08** | **Doble salto y corrientes `^`** | En `L10`: (a) en Alegría hacer salto + doble salto → aterrizar → repetir 3 veces sin cambiar de emoción; (b) entrar en corriente `^` con Alegría vs Ira. | `usedDoubleJump` se recarga en cada aterrizaje; en `^` con Alegría asciende suave hasta `WIND_BOOST`; en Ira no asciende. |
| **TST-09** | **Resortes `J` y agacharse** | En `L2`: (a) pisar `J` sin mantener Espacio y tras haber gastado doble salto/dash aéreo; (b) agacharse corriendo con `S` o `Ctrl` y pasar bajo un techo de 1 tile. | `J` impulsa ~5.5–6 tiles sin corte, suma exactamente `+1` a `stats.springs` y recarga doble salto + dash aéreo; Nara avanza agachada a `MAX_RUN_CROUCH` y no se levanta atravesando techo. |
| **TST-10** | **Daño, retroceso, invulnerabilidad, pinchos `X` y reaparición** | En `L1` / `L11`: (a) recibir contacto enemigo por izquierda y por derecha; (b) tocar pinchos `X` con 3 HP; (c) agotar HP hasta 0. | Empuje alejándose del origen real (`fromX`), `invuln = 60 f`, hit-stop `67 ms`; `X` quita 1 HP y reubica en último suelo seguro; al llegar a 0 HP reaparece en último checkpoint en `400 ms` conservando fragmentos. |
| **TST-11** | **Pausa, inventario, tienda, foco de ventana y remapeo** | En `L5`: (a) abrir/cerrar Pausa, Inventario, Tienda y Bestiario; (b) mantener `D` y disparar `window.blur` / `visibilitychange`; (c) remappear `interact` y probar tienda/NPC. | Mundo congelado en todos los overlays; `blur` limpia 100% de `keys`/`justPressed` sin teclas pegadas; tecla remapeada funciona en tienda, NPC, carteles y lore y persiste tras recarga. |
| **TST-12** | **Tasas de refresco, resoluciones y co-op local** | (a) Simular frames de `8.33 ms` (120 Hz), `16.67 ms` (60 Hz) y `33.33 ms` (30 Hz) durante 1 s de carrera; (b) probar viewport `960×540`, `1280×720` y `460×260`; (c) comparar avance de enemigo tras 120 ticks en 1P vs co-op local. | Desplazamiento idéntico (`±1 px`) a 30/60/120 Hz; `tooSmallNotice` solo bajo `480×270`; en co-op local enemigos, jefes y vapor corren exactamente a `1×` (no `2×`) y P2 conserva sus controles. |
