# 02 — Biblia Maestra de Diseño (GDD) de EMO-SHIFT TRAVEL

**Proyecto:** EMO-SHIFT TRAVEL  
**Estudio / Autoría:** Grillo Studio · Jhon Didier Urbano Hernandez  
**Versión de diseño:** Biblia Maestra v2.0 (Consolidación de renovación — Prompt 02)  
**Fuente de verdad técnica confirmada:** Raíz del repositorio (`index.html`, `js/`, `css/`, `assets/`)  
**Restricción de etapa:** Documento de diseño y alineación. **No modifica código, arte ni contenido del juego.**

---

## 1. El corazón del juego

### 1.1 Premisa en una frase
Mientras espera noticias de su hermano Tomás en un hospital, Nara atraviesa **El Andén Cero** —un mundo interior fantástico hecho de recuerdos, miedos y preguntas sin resolver— cambiando entre cuatro emociones que transforman cómo se mueve y cómo lee cada lugar.

### 1.2 Fantasía principal del jugador
Sentirse capaz de **reinterpretar un espacio hostil o cerrado cambiando de estado emocional**, convirtiendo la observación, la precisión y el ritmo en una forma de comprender el propio pasado sin huir de lo que duele.

### 1.3 Género y subgéneros
- **Género principal:** Plataformas 2D de acción y precisión (*side-scrolling platformer*).
- **Subgéneros:** Aventura narrativa intimista y exploración por campaña ramificada (con rutas alternativas, secretos y puzles ambientales ligeros).
- **Modalidad prioritaria:** Campaña individual (1 jugador). Se conserva el cooperativo local existente sin romperlo; el multijugador online experimental queda fuera de prioridad en esta etapa.

### 1.4 Público objetivo y experiencia deseada
- **Público:** Jugadores de indies 2D narrativos y de plataformas (14+ años, con aviso de temas sensibles) que valoran control preciso, atmósferas cuidadas e historias humanas honestas por encima de la complejidad artificial o la dificultad punitiva extrema.
- **Experiencia deseada:** Que cada tramo se sienta *hecho a mano, justo, legible y con peso emocional*; que superar un obstáculo o un jefe comunique una idea sobre el vínculo de Nara y Tomás sin interrumpir el juego con sermones.

---

## 2. Pilares de diseño (verificables)

| # | Pilar | Principio rector | Criterio de verificación |
|---|---|---|---|
| **P1** | **La emoción es una lente y una acción** | Cambiar entre Ira, Calma (o Tristeza, sujeto a confirmación), Miedo y Alegría nunca es cosmético: redefine simultáneamente la habilidad de Nara y cómo responde el entorno. | En todo nivel de campaña no-tutorial existe al menos una decisión espacial real donde elegir la emoción correcta habilita un paso, atajo o ventaja legible. |
| **P2** | **Control preciso, expresivo y justo** | Cada salto, dash, rebote y cambio de emoción debe sentirse nítido a `60 Hz` fijos, con margen justo de error (coyote/buffer) y reaparición rápida en checkpoint. | El jugador siempre puede explicar por qué acertó o falló; ningún peligro golpea sin aviso previo legible ni castiga con retrocesos largos. |
| **P3** | **Un mundo de recuerdos con identidad propia** | El Andén Cero se despliega en regiones fantásticas autónomas y reconocibles por arquitectura, silueta, material, paleta mate y vida ambiental —nunca estaciones genéricas repetidas. | Al ver una captura sin HUD de cualquier región, puede identificarse a qué zona del viaje pertenece antes de leer su nombre. |
| **P4** | **Narrativa integrada y emocionalmente honesta** | La historia de Nara y Tomás se cuenta con economía, respeto y gestos cotidianos (mandarinas, cintas, turnos, silencios), integrando escenario, NPC, recuerdos y gameplay sin convertir el sufrimiento en espectáculo ni en "cura mágica". | Ninguna escena rompe el canon confirmado, romantiza una crisis ni interrumpe el control sin propósito visual/narrativo claro y opción de avance/salto. |

---

## 3. Core loop principal y bucles secundarios

### 3.1 Core loop principal

```mermaid
flowchart LR
    A["1. EXPLORAR Y LEER<br/>Observar terreno, señales,<br/>peligros y huellas del lugar"] --> B["2. CAMBIAR DE EMOCIÓN<br/>Elegir Ira, Calma/Tristeza,<br/>Miedo o Alegría"]
    B --> C["3. EJECUTAR Y SUPERAR<br/>Plataformas, puzles ambientales,<br/>ecos o patrones de jefe"]
    C --> D["4. RECORDAR Y AVANZAR<br/>Recoger memoria, abrir salida<br/>y descubrir el siguiente tramo"]
    D --> A
```

1. **Explorar y leer:** Nara entra en un tramo con identidad visual clara, distingue apoyos, elementos interactivos, enemigos y rutas opcionales.
2. **Cambiar de emoción:** el jugador lee la regla del obstáculo (barrera, agua, vacío oculto, altura, enemigo o patrón de jefe) y selecciona la emoción adecuada (o encadena dos emociones).
3. **Ejecutar y superar:** combina movimiento preciso, salto, dash e interacción ambiental; los checkpoints permiten reintentar rápido sin perder el ritmo.
4. **Recordar y avanzar:** cruza la salida, vive un breve recuerdo conectado con el lugar y avanza por la campaña (o decide destino en una bifurcación).

### 3.2 Bucles secundarios
- **Bucle de exploración y campaña ramificada:** completar niveles abre rutas principales, desvíos alternativos (`L13`, `L14`, `L15`, `L16`, `L17–L18`, `L19–L24`) y 6 secretos (`S1`–`S6`) que enriquecen el contexto familiar y determinan los 3 finales (A, B y C).
- **Bucle narrativo y de memoria:** diálogos con el Recuerdo de Tomás (`Q`), recuerdos cinemáticos al terminar niveles, reliquias opcionales (`R`), entradas del Bestiario y fragmentos de lore ambiental (una vez saneados) completan las perspectivas faltantes de la historia.
- **Bucle de colección y progresión:** recoger fragmentos (`F`), completar niveles y logros otorga moneda de memoria (PTS / Estrellas Corazón ★, a unificar) para adquirir mejoras permanentes (alcance/recarga de dash, doble salto, caída lenta, visión de Miedo, vida máxima), consumibles (poción, escudo, vida extra) y cosméticos de Nara.
- **Bucle de dominio en encuentros de jefe:** leer el aviso (*telegraph*), esquivar el patrón, aprovechar la ventana de recuperación o contrajuego emocional y avanzar de fase.

---

## 4. Emociones que debe provocar la experiencia y factor diferencial

### 4.1 Arco emocional en el jugador
- **Curiosidad contenida** al entrar en lugares imposibles pero íntimos.
- **Tensión limpia y justa** en plataformas exigentes y combates de jefe (nunca frustración por injusticia o falta de claridad).
- **Claridad y alivio ("¡ajá!")** al encadenar emociones para cruzar un obstáculo que parecía imposible.
- **Ternura y calidez cotidiana** en los recuerdos pequeños (el bus, las mandarinas, las historias inventadas en la sala de espera).
- **Esperanza sobria y realista** al cierre: el juego no promete que todo esté resuelto, sino que deja abierta la posibilidad real de volver a hablar.

### 4.2 Qué hace único a EMO-SHIFT TRAVEL
1. **Cuatro emociones como gramática espacial viva:** no son cuatro "armas" ni filtros decorativos; cambian simultáneamente las capacidades de Nara, la física del escenario (agua sólida, plataformas ocultas, barreras, vapor, corrientes) y la respuesta de las criaturas.
2. **Un vínculo fraternal real tratado sin melodrama:** el acompañamiento del **Recuerdo de Tomás** tiene un límite honesto y conmovedor —solo sabe lo que Nara recuerda, no puede hablar por el Tomás real—.
3. **Estética pixel-art mineral, mate y cotidiana:** huye del neón y del dramatismo oscuro genérico; une lo fantástico-onírico con detalles latinoamericanos/cotidianos reconocibles (mandarinas, bus de barrio, cintas de casete, salas de espera).

---

## 5. Referencias de calidad indie premium (principios, nunca copias)

La calidad objetivo es la de un **indie premium 2D**: coherencia entre control, arte, audio, ritmo y escritura; nunca inflar sistemas para "parecer AAA".

| Referencia | Principio que se adopta | Qué sigue siendo 100% original de EMO-SHIFT TRAVEL |
|---|---|---|
| **Hollow Knight** | Lectura impecable del plano jugable frente al fondo, regiones con silueta/arquitectura/fauna propias y sensación de mundo conectado con secretos recompensados. | Escala por niveles de campaña ramificada (no metroidvania de mapa único continuo), paleta mate cotidiana, 4 emociones y tono íntimo familiar. |
| **GRIS** | Uso sensible del color, el encuadre y los cambios ambientales para expresar estados emocionales sin depender solo de texto explicativo. | Pixel-art nítido de 28 px con contornos oscuros, combate/acción activo con dash y jefes, y diálogos breves con personajes definidos. |
| **Ori and the Will of the Wisps** | Fluidez del encadenamiento entre movimiento, salto, impulsos y transiciones de animación que hacen que desplazarse sea gratificante por sí mismo. | Silueta chibi pixel-art original de Nara, paso fijo 2D clásico sobre Canvas y verbos acotados centrados en las 4 emociones. |
| **Celeste** | Claridad del plataformeo, *coyote time* y *jump buffer* medidos, reaparición veloz sin castigar el aprendizaje y trato humano de la vulnerabilidad personal. | Curva de dificultad accesible (no *precision hardcore*), campaña ramificada con 3 finales, economía ligera de tienda y mecánica de cambio emocional. |

---

## 6. Delimitación de alcance (Conservar / Mejorar / Rediseñar / Posponer / Eliminar)

Evaluación basada en el inventario real del Prompt 01 (coste, valor, riesgo y dependencias):

| Categoría | Sistemas / Elementos | Justificación (coste, valor, riesgo) |
|---|---|---|
| **CONSERVAR** | • Tecnología base (HTML/CSS/JS vanilla + Canvas `960×540`, tiles `28×28`, paso fijo `60 Hz`).<br>• Diseño base y sprites de Nara (tinte de pelo y personalización por recoloreo).<br>• Estructura de 24 niveles de campaña/ruta + 6 secretos + 4 jefes + 3 finales.<br>• Paleta mate mineral sin neón ni degradados y tipografía Silkscreen + sans legible.<br>• Cooperativo local (P1 + P2) sin regresiones.<br>• Guardado local compatible (`emoShift_v9_save`) y remapeo de controles (`emoShift_controls_v3`). | Alto valor ya construido; reemplazar el motor o la identidad visual destruiría trabajo sólido con altísimo riesgo. |
| **MEJORAR** | • Físicas de movimiento, salto, dash, sinergias emocionales y lectura de colisiones (Prompts 03–04).<br>• Combate, avisos de ataque y ritmo de enemigos y jefes.<br>• Persistencia del guardado (añadir migración real, `bestiaryData`, `loreFragmentsData`, `endingsSeen`, corregir `resetAllProgress`).<br>• Unificación de economía (precios de `UPGRADES` vs `SHOP_ITEMS`, nomenclatura de moneda).<br>• Corrección de `checkEmotionUnlockOnLevelComplete()` y saneamiento de los 19 fragmentos de lore.<br>• Flujo de publicación reproducible (raíz → `./build` en CI para GitHub Pages). | Resuelve fallos reales confirmados en auditoría con coste moderado y retorno inmediato en calidad percibida. |
| **REDISEÑAR POR COMPLETO** | • **Mapa de campaña / selector de niveles** (Prompt 05): jerarquía clara de ruta principal, bifurcaciones, convergencias, jefes, secretos y estado actual, resolviendo los cruces de `L19–L24`.<br>• **Textos del prólogo y cierres en `js/16_cinematics.js`** (en fase narrativa): sustituir por completo el guion obsoleto de "Nara en coma" por el canon aprobado (Tomás hospitalizado / Nara esperando).<br>• **Geometría jugable de los 30 escenarios** (etapa posterior a Prompt 05): pasar de layouts procedurales genéricos a tramos memorables y variados por región. | Estos tres frentes son los mayores cuellos de botella de claridad, coherencia narrativa y sensación de obra terminada. |
| **POSPONER** | • **Multijugador online (`37_online_multiplayer.js`, `server.js`, `server/relay.js`)**: mantener intacto como prototipo experimental sin ampliarlo.<br>• **Rediseño integral de arte final de sprites, menús secundarios (opciones, tienda, inventario, logros) y audio completo**: se ejecutarán en sus fases dedicadas posteriores.<br>• **Guardado en la nube / cuentas de usuario**: fuera de alcance. | Evita dispersar esfuerzo antes de estabilizar el gameplay, el canon y el mapa de campaña. |
| **ELIMINAR SOLO TRAS APROBACIÓN** | • Scripts no cargados (`js/05_sprites_data.js`, `js/05b_assets_data.js`, `js/presskit.js`).<br>• Audio duplicado sin uso (`assets/music/`).<br>• Archivo temporal `test_write.txt` y exclusión de `assets/bosses/source_archives/` y `assets/screenshots/` del paquete publicado.<br>• Copia manual commiteada de `build/` si se pasa a generación automática en CI.<br>• Marca "Clarity" en `index.html` si el autor confirma que no pertenece al juego. | Ninguno aporta valor en runtime, pero las reglas del proyecto exigen aprobación explícita antes de borrar cualquier recurso o carpeta. |

---

## 7. Vigencia documental del repositorio

| Documento existente | Estado | Rol a partir de Prompt 02 |
|---|---|---|
| `docs/redesign/01_*.md` y `docs/redesign/02_*.md` | **Vigente (Autoridad de renovación)** | Fuente maestra de arquitectura, canon, diseño y decisiones de la renovación. |
| `MANUAL_COMPLETO_DEL_JUEGO.md` (v13.26) | **Vigente parcial — Actualizar después** | Referencia útil de mecánicas y canon aprobado; desfasado en Estrellas Corazón, Bestiario, Lore, inventario de 3 pestañas y desbloqueo de emociones. |
| `docs/VISION_DEL_JUEGO_v13.9.md` | **Vigente (Base histórica del canon)** | Confirmado como base coherente del canon; consolidado y superado por `02_BIBLIA_MAESTRA_GDD.md`. |
| `docs/GUION_HISTORIA_COMPLETA.md` (v13.9) | **Vigente (Base narrativa del canon)** | Fuente narrativa primaria aprobada (Tomás en el hospital); consolidada en `02_BIBLIA_NARRATIVA_Y_CANON.md`. |
| `CORE_LOOP_REUNION.md` | **Vigente parcial — Referencia** | Resumen correcto del core loop; integrado en esta Biblia Maestra. |
| `docs/REFERENCIAS_Y_ARTE.md` | **Vigente parcial — Actualizar después** | Útil para reglas de pixel-art, Nara, especies y créditos de Silkscreen/itch.io; consolidado en `02_DIRECCION_DE_MUNDO.md`. |
| `README.md` y `CHANGELOG.md` | **Actualizar más adelante** | Están congelados en `v13.26`; actualizar tras completar hitos de implementación y publicación. |
| `docs/VISION_DEL_JUEGO.md` (sin sufijo) | **Obsoleto / En conflicto (Histórico)** | **Contradice el canon aprobado** (pone a Nara hospitalizada). No usar como referencia creativa. |
| `docs/GUION_HISTORIA.md` (v13.14) | **Obsoleto / En conflicto (Histórico)** | **Contradice el canon aprobado** (invierte quién está hospitalizado). Conservar solo como archivo histórico; no usar para guion. |
| `NARRATIVE_SECTION_COMPLETE.md` y `PART2_COMPLETE.md` | **Referencia histórica (con imprecisiones)** | Registran entregas v13.28–v13.29, pero contienen afirmaciones no verificadas (24 lore fragments cuando hay 19; 30 keepsakes cuando hay 21; ZIP v13.29 ausente). |
| `docs/MANUAL_ARCHIVO_PRE_v13.9.md`, `informe_v*.md`, `CAMBIOS_V9.1.md`, `docs/ACTUALIZACION_v12.*.md`, `docs/ACTUALIZACION_v13.*.md`, `PROMPT_UNITY_2D.md`, `PROMPT_MAESTRO_CREAR_EMO_SHIFT_TRAVEL.md` | **Archivo histórico** | Registro de evolución anterior; no gobiernan la renovación actual. |
