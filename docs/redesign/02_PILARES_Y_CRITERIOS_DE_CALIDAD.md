# 02 — Pilares y Criterios Verificables de Calidad

**Fecha:** 2026-12-19  
**Principio:** Ningún estándar de calidad puede formularse con frases vacías (*"que se sienta AAA"*, *"más pulido"*). Toda aspiración indie premium se traduce aquí en **reglas concretas y comprobables** en pruebas automatizadas, revisión visual o playtest estructurado.

---

## 1. Movimiento y respuesta de controles

| ID | Estándar verificable | Cómo se prueba |
|---|---|---|
| **CAL-MOV-01** | La simulación corre a paso fijo de `60 Hz` (`1000/60 ms`) con tope anti-espiral (`MAX_STEPS_PER_FRAME`), produciendo la misma distancia de salto y carrera en monitores de 30, 60 y 120+ Hz. | Prueba automatizada comparando `Δx` y altura máxima de salto bajo distintos intervalos de `dt` simulados. |
| **CAL-MOV-02** | Respuesta inmediata de entrada: una pulsación de dirección, salto, dash o cambio de emoción surte efecto en el **siguiente tick de simulación (≤ 16.67 ms)** sin retardos artificiales ni teclas pegadas tras `blur`/`visibilitychange`. | Prueba en navegador inyectando eventos `keydown`/`blur` y midiendo cambio de estado en ≤ 1–2 frames. |
| **CAL-MOV-03** | *Coyote time* y *jump buffer* calibrados (`6` y `8` frames base, ampliables con `assistJump` en opciones) y salto variable (`JUMP_CUT`) que permite diferenciar claramente un salto corto de uno completo. | Matriz de pruebas de salto desde borde, pre-pulsación antes de aterrizar y liberación temprana (Prompt 03–04). |
| **CAL-MOV-04** | La reaparición tras caer o perder toda la vida toma **≤ 500 ms** (`deathTimer ≈ 24` frames = 400 ms) en el último checkpoint activado, sin reiniciar fragmentos ya recogidos ni bloquear el input al reaparecer. | Prueba reproducible de muerte en pinchos/vacío midiendo tiempo hasta recuperación de control. |
| **CAL-MOV-05** | Ningún `hitStop` de impacto supera **80 ms** (máximo 4 ticks a 60 Hz) para mantener sensación táctil sin trabar el ritmo. | Inspección de llamadas a `triggerHitStop()` y prueba de duración en ticks. |

---

## 2. Lectura de peligros y elementos interactivos

| ID | Estándar verificable | Cómo se prueba |
|---|---|---|
| **CAL-LEC-01** | Regla de **apariencia única por función**: ningún objeto decorativo sin colisión puede compartir silueta ni contorno con un peligro (`X`), plataforma frágil (`Y`), barrera (`B`) o mecanismo (`J`, `V`, `O`, `G`). | Auditoría visual captura a captura de cada bioma y revisión de tabla de sprites/tiles. |
| **CAL-LEC-02** | Todo peligro letal o de daño (pinchos, proyectiles, ondas de jefe, ataque enemigo) presenta **contraste claro frente al fondo** y, en ataques activos, un **aviso previo (*telegraph*) mínimo de 250–400 ms** antes de la ventana de impacto. | Revisión de tiempos de estado en `10_boss.js` / `07_player.js` y capturas en secuencia de ataque. |
| **CAL-LEC-03** | Las plataformas de Miedo (`H`) dan pista periférica sutil cuando Miedo está inactivo y mantienen gracia visual + física coherente al soltar Miedo (`fearReleaseTimer` sincronizado con render de desvanecimiento). | Prueba en nivel con `H` verificando coincidencia exacta entre solidez (`isSolidAt`) y visibilidad (`14_render.js`). |
| **CAL-LEC-04** | Todo objeto interactivo (`M` tienda, `Q` hermano, carteles, puerta `D`, fragmentos de lore) muestra un indicador claro de interacción solo cuando Nara está dentro de su rango real y nunca queda enterrado en terreno sólido `#`. | Verificación estática de coordenadas contra cuadrícula del nivel + prueba de proximidad en navegador. |

---

## 3. Señalización de rutas y objetivos

| ID | Estándar verificable | Cómo se prueba |
|---|---|---|
| **CAL-RUT-01** | En los primeros 3 segundos de cualquier nivel, el jugador distingue hacia dónde avanzar mediante composición del terreno, faroles/guías y línea de visión, sin depender de flechas intrusivas ni texto obligatorio. | Revisión de primera pantalla (`x = 0..960 px`) de cada nivel. |
| **CAL-RUT-02** | En el mapa de campaña (Prompt 05), un jugador nuevo puede identificar en **< 5 segundos**: su nodo actual, los niveles completados, los disponibles, los bloqueados, las bifurcaciones/convergencias, los 4 jefes y los secretos descubiertos. | Prueba de legibilidad del mapa en `960×540` y `1280×720` con teclado y ratón/toque. |
| **CAL-RUT-03** | Las recompensas opcionales (reliquias `R`, desvíos secretos, fragmentos altos) se distinguen visualmente del camino principal hacia la puerta `D`, para que el jugador sepa cuándo se desvía por elección. | Revisión de trazado y marcadores visuales de `R` vs `F` vs `D`. |

---

## 4. Legibilidad de personajes, NPC y enemigos

| ID | Estándar verificable | Cómo se prueba |
|---|---|---|
| **CAL-PER-01** | **Doble codificación de emoción en Nara:** la emoción activa se lee simultáneamente por **color** (cabello + HUD) y por **forma/silueta** (peinado/efecto + icono en HUD), garantizando legibilidad incluso en escala de grises o fondos oscuros. | Revisión visual de los 4 estados de Nara sobre los 5 fondos de región (y prueba en escala de grises). |
| **CAL-PER-02** | Las cajas de colisión (*hitboxes*) de Nara, enemigos y proyectiles son ligeramente favorables al jugador (nunca mayores que el sprite visible) y se pueden inspeccionar activando `debugMode`. | Comprobación con `debugMode = true` sobre Nara, las 8 especies y los 4 jefes. |
| **CAL-PER-03** | Los enemigos terrestres siempre apoyan sus pies sobre superficie sólida y orientan su sprite en la dirección real de desplazamiento; el Recuerdo de Tomás usa su propio sprite diferenciado sin placa ni halo invasivo. | Prueba automatizada de soporte de suelo (`findGroundSupport`) y verificación visual de orientación. |

---

## 5. Ritmo de exploración y descanso

| ID | Estándar verificable | Cómo se prueba |
|---|---|---|
| **CAL-RIT-01** | Alternancia de intensidad: tras cada secuencia exigente (tramo de saltos encadenados, puzle multi-emoción o sala de combate) existe una zona de respiro o checkpoint antes del siguiente pico. | Revisión de perfiles de nivel y distancia efectiva entre checkpoints (`C`). |
| **CAL-RIT-02** | La curva de dificultad respeta los 3 modos (`easy`, `normal`, `hard`) y no depende únicamente de multiplicar enemigos o daño de contacto para crear reto. | Comprobación de reglas de `DIFFICULTY` y distribución de obstáculos/enemigos por tramo. |
| **CAL-RIT-03** | Ningún tramo obliga a repetir más de ~20–30 segundos de terreno trivial tras morir; los combates con enemigos comunes permiten evitarse o resolverse con táctica emocional cuando el diseño no pida arena cerrada. | Playtest cronometrado entre checkpoints y validación de diseño de combate (Prompt 03). |

---

## 6. Integración de narrativa y gameplay

| ID | Estándar verificable | Cómo se prueba |
|---|---|---|
| **CAL-NAR-01** | **Cero contradicciones de canon:** 100% de textos visibles en prólogo, niveles, NPC, recuerdos, jefes, bestiario, lore y los 3 finales responden al canon confirmado (Tomás hospitalizado / Nara en sala de espera). | Búsqueda automatizada de términos prohibidos/desfasados + revisión editorial completa antes de release. |
| **CAL-NAR-02** | Los diálogos y recuerdos nunca bloquean indefinidamente el juego: todo estado narrativo (`story`, `cinematic`, `memoryCinematic`, `bossIntro`, `dialogue`) tiene salida explícita (avanzar + saltar/cerrar) y red de seguridad. | Prueba automatizada en navegador entrando y saliendo/saltando cada uno de los 5 estados narrativos. |
| **CAL-NAR-03** | Las mecánicas refuerzan la temática: cada emoción y cada jefe encarna un momento del arco de Nara sin que los diálogos se conviertan en tutoriales de botones. | Revisión cruzada entre `02_BIBLIA_NARRATIVA_Y_CANON.md` y el diseño de mecánicas (Prompt 03). |

---

## 7. Accesibilidad visual y de controles

| ID | Estándar verificable | Cómo se prueba |
|---|---|---|
| **CAL-ACC-01** | **Reasignación completa y persistente:** todas las acciones principales de P1 (y P2 en co-op local) pueden reasignarse con detección de conflictos, guardarse en `localStorage` y consultarse desde Pausa. *(Incluye resolver en Prompt 04 las teclas hoy fijas `E`, `I`/`Tab`, `P`.)* | Prueba de remapeo, conflicto, recarga y restauración por defecto en navegador. |
| **CAL-ACC-02** | **Confort sensorial y ayudas reales:** `shakeAmount = 0` elimina el 100% de la sacudida de cámara; `reduceFx = true` reduce partículas; `assistJump` amplía la ventana de salto; ninguna pantalla usa flashes estroboscópicos ni colores neón. | Prueba funcional con `shakeAmount = 0`, `reduceFx = true` y `assistJump = 100`. |
| **CAL-ACC-03** | **Legibilidad tipográfica y navegación completa por teclado:** se respeta la escala mínima de texto (≥ 12 px metadatos, ≥ 14 px controles, ≥ 16 px cuerpo, ≥ 19 px diálogo en escritorio) y todos los menús, mapa, inventario y tienda son operables con teclado y con foco visible. | Inspección de CSS computado + recorrido completo solo con teclado (`Tab`, flechas, `Enter`, `Esc`). |
| **CAL-ACC-04** | **Ninguna información crítica depende solo del color:** estados de niveles, emociones, vida (corazones enteros/vendados/agrietados/vacíos) y jefes combinan icono/forma/texto con color. | Revisión visual de HUD, mapa y emociones en modo monocromo. |

---

## 8. Rendimiento y estabilidad en navegador

| ID | Estándar verificable | Cómo se prueba |
|---|---|---|
| **CAL-REN-01** | **0 errores de consola, 0 excepciones no capturadas y 0 solicitudes HTTP 404/fallidas** al arrancar, abrir todas las pantallas y cargar los 30 niveles en Chrome/Edge/Firefox modernos. | Suite automatizada en Chrome headless vía CDP (como la ejecutada en Prompt 01). |
| **CAL-REN-02** | Simulación estable a **60 FPS** en `960 × 540` lógico escalado en ventana estándar (`1280 × 720` / `1920 × 1080`), sin fugas de listeners al reiniciar niveles ni asignaciones descontroladas de partículas/buffers por frame. | Medición de `Game.fps` y conteo de partículas/nodos DOM tras 10 reinicios consecutivos de nivel. |
| **CAL-REN-03** | **Persistencia segura sin pérdida silenciosa:** guardar, recargar y migrar versiones futuras de `emoShift_v9_save` preserva progreso, reliquias, mejores tiempos, bestiario, lore y finales vistos, con manejo seguro si `localStorage` está lleno o bloqueado. | Pruebas automatizadas de guardado/recarga, migración desde versión anterior y `localStorage` corrupto. |

---

## 9. Consistencia entre arte, animación, audio e interfaz

| ID | Estándar verificable | Cómo se prueba |
|---|---|---|
| **CAL-CON-01** | **Un solo lenguaje pixel-art y una sola moneda/nomenclatura:** todos los paneles (HUD, Tienda, Mejoras, Inventario, Mapa, Créditos) comparten escala pixelada (`image-rendering: pixelated`), paleta mate sin degradados y los mismos nombres para emociones y moneda. | Revisión cruzada de textos DOM y estilos en todas las pantallas del juego. |
| **CAL-CON-02** | **Coherencia audiovisual:** cada acción principal del jugador (salto, aterrizaje, dash, cambio de emoción, golpe, daño, checkpoint, compra, abrir menú) tiene respuesta visual y sonora proporcionada y respetuosa de los controles de volumen (`volMusic`, `volSfx`). | Matriz de pruebas de game feel y verificación de niveles de ganancia en `02_audio.js`. |
| **CAL-CON-03** | **Sincronía absoluta entre desarrollo y publicación:** la versión publicada en GitHub Pages coincide bit a bit con los archivos de producción de la raíz validados en CI (`node --check` + validador de niveles). | Comprobación automática en workflow de despliegue. |
