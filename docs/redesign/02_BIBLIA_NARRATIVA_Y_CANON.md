# 02 — Biblia Narrativa y Canon de EMO-SHIFT TRAVEL

**Fecha:** 2026-12-19  
**Canon confirmado explícitamente por el autor:** Sí (ratificado tras el Prompt 01).  
**Fuentes primarias alineadas con el canon:** `docs/GUION_HISTORIA_COMPLETA.md` (v13.9), `docs/VISION_DEL_JUEGO_v13.9.md`, `MANUAL_COMPLETO_DEL_JUEGO.md` (v13.26), `README.md`, `js/05_levels.js` y `js/32_brother_npc.js`.

---

## 1. Principio rector del canon y registro del conflicto existente

### 1.1 Canon oficial confirmado
- **Tomás está vivo y hospitalizado**, recibiendo atención profesional después de una crisis que puso su vida en peligro.
- **Nara espera noticias de su hermano en la sala de espera del hospital**, junto a una bolsa de mandarinas que llevó su madre, un reloj y una máquina de café.
- Al reproducir una cinta vieja con la letra de Tomás que lleva en el bolsillo, el clic de la cinta se mezcla con el reloj y Nara entra en **El Andén Cero**: su propio mundo interior, formado por recuerdos, miedos y preguntas sin resolver.
- La figura que la acompaña es el **Recuerdo de Tomás**: nace de momentos compartidos, **no sustituye al Tomás real** ni conoce su estado presente.
- El viaje por el Andén Cero **no cura a Tomás** ni convierte a Nara en responsable de salvarlo; prepara a Nara para reconocer sus emociones, desmontar interpretaciones repetidas y abrir la posibilidad de volver a hablar con su hermano real.

### 1.2 Registro transparente del conflicto detectado en el repositorio
La auditoría identificó una rama narrativa alternativa/anterior en parte del repositorio que **invierte quién está hospitalizado** (presenta a **Nara en coma / hospitalizada tras un accidente** y a su hermano cuidándola) y mezcla un registro con jerga informal (*"parce"*, *"mi reina"*, *"vaina"*, *"carajo"*). **El autor rechazó explícitamente esa versión del código y confirmó el canon de la sección 1.1.**

| Fuente en el repositorio | Versión narrativa que contiene | Estado respecto al canon | Acción futura requerida |
|---|---|---|---|
| `docs/GUION_HISTORIA_COMPLETA.md` (v13.9) | Tomás hospitalizado; Nara espera | **Alineado (Canon base)** | Mantener como referencia narrativa primaria. |
| `docs/VISION_DEL_JUEGO_v13.9.md` | Tomás hospitalizado; Nara espera | **Alineado** | Consolidado en `02_BIBLIA_MAESTRA_GDD.md`. |
| `MANUAL_COMPLETO_DEL_JUEGO.md` (v13.26) y `README.md` | Tomás hospitalizado; Nara espera | **Alineado** | Conservar coherencia. |
| `js/05_levels.js` (intros + keepsakes) | Tomás hospitalizado; `RECUERDO DE TOMÁS` | **Alineado** | Completar keepsakes faltantes (9 niveles) en fase de contenido. |
| `js/32_brother_npc.js` | `RECUERDO DE TOMÁS`, tono sobrio | **Alineado** | Mantener y revisar coherencia al avanzar. |
| `js/30_memory_cinematics.js` | Mayormente alineado, con **3 menciones residuales de "accidente" y 1 "parce"** | **Parcialmente desfasado** | Limpiar los 4 restos en fase narrativa/cinemáticas. |
| `js/16_cinematics.js` (`STORY_INTRO` y `showFinalCinematic`) | **Nara en coma tras un accidente**; `PROYECCIÓN DEL HERMANO` + jerga | **EN CONFLICTO (Rechazado por el autor)** | **Reescribir por completo** en la fase de narrativa/cinemáticas para alinear prólogo y 3 finales al canon aprobado. |
| `docs/GUION_HISTORIA.md` (etiquetado v13.14) y `docs/VISION_DEL_JUEGO.md` | **Nara hospitalizada**; el hermano la cuida | **EN CONFLICTO (Rechazado por el autor)** | Marcar como archivo histórico obsoleto; no usar como referencia. |

---

## 2. Cronología de hechos confirmados

1. **Infancia compartida ("Lo que sí tuvimos"):** Nara y Tomás crecen muy unidos. Comparten viajes en bus de barrio después de las citas de mamá, mandarinas repartidas en gajos, monedas de transporte, historias inventadas sobre desconocidos en salas de espera y una cinta vieja que se traba.
2. **Tensión y violencia doméstica en casa ("La casa aprende a escuchar pasos"):** Durante su infancia, su madre sufre una relación violenta. Nara y Tomás aprenden a reconocer pasos tras una puerta cerrada y a bajar la voz. Mamá intenta protegerlos y, más adelante, la familia se aleja hacia una vida más segura, aunque quedan huellas: hipervigilancia, desconfianza hacia los silencios y hábito de cuidar a otros antes que a sí mismos.
3. **Enfermedad de la madre y sobrecarga ("Los días que no cabían en el calendario"):** Años después, mamá enferma. Citas médicas, cuentas, transporte y horarios ocupan la mesa familiar. Tomás asume turnos laborales y cuidados intentando no añadir carga a Nara; ella sigue en el colegio y ve ausencias, sillas vacías y mensajes sin respuesta sin conocer el agotamiento y la vergüenza de Tomás.
4. **Distanciamiento y silencio ("La llamada que quedó pendiente"):** Una discusión termina con una puerta cerrada y palabras sin terminar. Tomás se muda más cerca del trabajo y la atención de su madre. Nara interpreta el silencio como abandono; Tomás cree que protegerá a Nara ocultando sus propios problemas. Ambos esperan a que el otro llame primero.
5. **Presente — Crisis y hospitalización de Tomás:** Tomás atraviesa una crisis que pone su vida en peligro. **Está vivo** y recibe atención médica y profesional en el hospital. Mamá lleva mandarinas; Tía Clara acompaña cuando se la necesita.
6. **El viaje interior — Andén Cero (tiempo del juego):** Esperando en la sala de espera, Nara reproduce una cinta vieja escrita por Tomás. Entra en el Andén Cero y recorre sus recuerdos, miedos y acusaciones internas acompañada por el Recuerdo de Tomás hasta confrontar a los ecos y a **La Voz Original**.
7. **Epílogo — Fuera del Andén:** Nara vuelve a la sala de espera y le pide a Tía Clara que la acompañe a llamar a Tomás. Según las rutas y recuerdos recorridos (Finales A, B o C), la primera llamada abre una conversación sobria y sin apuro. La recuperación de Tomás continúa con profesionales, tiempo y red de apoyo.

---

## 3. Personajes principales y relaciones

| Personaje | Naturaleza y rol | Rasgos y relación clave |
|---|---|---|
| **Nara** | Protagonista (adolescente/joven). | Aprendió a sostener rutinas incluso cuando la casa no era segura. Le cuesta pedir ayuda y tiende a llenar los silencios ajenos con la peor hipótesis. Su arco no es volverse invulnerable, sino nombrar el dolor, reconocer límites y aceptar compañía. |
| **Tomás (real)** | Hermano mayor (en el hospital). | Vivo y bajo cuidado profesional tras una crisis grave. Asumió demasiada carga en silencio (trabajo, cuidados de mamá, culpa por ausentarse). Su historia no se reduce a una causa única ni a su crisis. |
| **Recuerdo de Tomás** | Guía dentro del Andén Cero (entidad de memoria de Nara). | Hecho con las bromas, gestos, viajes en bus y cariño que Nara conserva de su hermano. Es cálido, cercano y honesto sobre sus propios límites. |
| **Mamá** | Madre de Nara y Tomás. | Persona completa con humor, cansancio, afecto y autonomía. Sobrevivió una relación violenta protegiendo a sus hijos; luego atravesó una enfermedad y recibió apoyo para mejorar. |
| **Tía Clara** | Familiar cercana y práctica. | No es una salvadora mágica; es red de apoyo concreta que acompaña a Nara en el hospital y sostiene el puente para la primera llamada. |
| **Los Ecos (criaturas y 4 jefes)** | Manifestaciones del mundo interior de Nara. | **No son personas ni diagnósticos médicos.** Encarnan recuerdos no digeridos, temores e interpretaciones parciales repetidas hasta parecer verdad: *Eco Menor* (primer rechazo/ruido), *Guardián del Silencio* (la barrera de lo no dicho), *Espejo Roto* (acusaciones mutuas y versiones incompletas) y *La Voz Original* (la narrativa rígida de culpa/abandono que Nara aprendió a repetirse). |

---

## 4. Qué sabe y qué NO sabe el Recuerdo de Tomás

Esta distinción es **inalterable** y protege la honestidad emocional de la obra:

- **Qué SÍ sabe:**
  - Los juegos de infancia, los viajes en bus, el truco de repartir mandarinas, las bromas para aliviar las esperas y las frases de las cintas que Nara ya escuchó.
  - Los gestos y maneras de mirar de Tomás antes del distanciamiento.
  - Cómo acompañar a Nara a hacerse preguntas sin empujarla ni juzgarla.
- **Qué NO sabe (y nunca debe fingir saber):**
  - El estado médico presente de Tomás en el hospital ni si va a estar bien.
  - Qué pensaba o sentía el Tomás real en los días que no estuvieron juntos, más allá de lo que Nara conoce o descubre en las cintas.
  - Qué responderá Tomás cuando Nara lo llame en la vida real.
- **Límite de cierre:** al final del viaje, el Recuerdo de Tomás **se retira voluntariamente de hablar por el presente** porque ese lugar pertenece exclusivamente a los dos hermanos reales.

---

## 5. Qué representa el Andén Cero

- Es la **arquitectura simbólica de la memoria de Nara** mientras espera en el hospital: un espacio de tránsito entre lo vivido y lo que aún no tiene palabras.
- **NO es** la mente de Tomás, ni un purgatorio, ni una prueba mágica cuyo éxito determine la salud médica de Tomás.
- En el Andén Cero, **ninguna emoción debe destruir a las otras**:
  - **Ira** recuerda el límite legítimo (*"esto me dolió / esto no está bien"*).
  - **Calma / Tristeza** permite detenerse, sostener el peso y quedarse en el momento sin huir.
  - **Miedo** señala peligros y verdades evitadas que piden atención, sin gobernar todas las decisiones.
  - **Alegría** rescata los momentos buenos que existieron al lado del dolor sin negar lo difícil.

---

## 6. Tono, temas y límites éticos de representación

### 6.1 Tono
Íntimo, sobrio, cálido en los detalles cotidianos y esperanzador sin ingenuidad. Evita tanto el cinismo como los discursos terapéuticos artificiales o el melodrama grandilocuente.

### 6.2 Temas centrales
Vínculo fraternal, cuidado familiar y desgaste del cuidador, silencios y malentendidos, memoria imperfecta ("dos personas pueden recordar distinto sin mentir"), límites personales, pedir ayuda y aceptar una red de apoyo.

### 6.3 Límites estrictos de representación (líneas rojas)
1. **Crisis de Tomás:** nunca describir métodos de autolesión, nunca atribuir la crisis a una causa única simplista, nunca romantizarla y nunca mostrar procedimientos médicos invasivos ni el cuerpo de Tomás como espectáculo.
2. **Responsabilidad de Nara:** jamás sugerir que Nara causó la crisis, que pudo prevenirla sola o que su viaje interior / amor familiar "cura" a Tomás ni reemplaza la atención profesional.
3. **Violencia doméstica:** siempre fuera de campo; representada únicamente a través de puertas cerradas, pasos, objetos rotos después del hecho, rutinas de cuidado y sus huellas emocionales. Cero agresiones explícitas.
4. **Cierres realistas:** ningún final promete que todo se arregla de golpe; el triunfo narrativo es pequeño, humano y posible (*"podemos empezar con un hola"*).

---

## 7. Arco de Nara a lo largo de la campaña

| Tramo / Arco | Niveles de referencia | Movimiento interior de Nara |
|---|---|---|
| **Prólogo** | Sala de espera | Incertidumbre, silencio del hospital, encuentro con la cinta vieja. |
| **Tramo 1 · Umbral e impulso** | `L1–L3` (Eco Menor) | Resistencia inicial y rabia contenida; Nara entra en el Andén creyendo que debe atravesarlo todo a fuerza de empuje. |
| **Tramo 2 · Peso y silencio** | `L4–L6`, `L15` (Guardián del Silencio) | Aprende a sostener el peso sin hundirse; aparece la memoria del cuidado familiar y el muro de lo que nadie se atrevió a decir. |
| **Tramo 3 · Lo no dicho y los reflejos** | `L17–L18`, `L7–L9`, `L13` (Espejo Roto) | Confronta los mensajes sin respuesta y sus propias acusaciones; comprende que su recuerdo era real pero incompleto. |
| **Tramo 4 · Aire, memoria cotidiana y preparación** | `L10`, `L16`, `L11`, `L14`, `L19–L24` | Recupera los recuerdos pequeños (risas, patios, esperas compartidas); comprende que los momentos buenos conviven con los malos y que no tiene que resolverlo todo sola. |
| **Tramo 5 · Clímax y epílogo** | `L12` (La Voz Original) + Final A / B / C | Deja de obedecer la voz única que simplifica la historia; el Recuerdo de Tomás cede paso a la conversación real y Nara pide compañía a Tía Clara para llamar. |

---

## 8. Función narrativa de los recuerdos opcionales

- **Fragmentos de memoria (`F`) y escenas de recuerdo (`30_memory_cinematics.js`):** ofrecen micro-escenas cotidianas ligadas a cada nivel; reunir todos los fragmentos del nivel desbloquea la versión completa del recuerdo sin bloquear la historia principal para jugadores que solo desean avanzar.
- **Reliquias opcionales (`R` en `L22–L24`) y rutas alternativas (`L13`, `L14`, `L17–L18`, `L19–L24`):** añaden contexto de lo vivido por Tomás, Mamá y las conversaciones aplazadas; explorar ambas rutas + `S1` + las 3 reliquias habilita el **Final C** (más coral y compartido, no "mágicamente curativo").
- **Niveles secretos (`S1–S6`):** exploran rincones íntimos o simbólicos (`S1 Habitación 0`, `S4 La Última Cinta`, `S5 Raíces del Prisma`) y el derecho a probarse y parar sin culpa (`S6 Hoyo Negro` post-campaña).
- **Bestiario y fragmentos de lore ambiental (si se conservan tras confirmación):** deben funcionar estrictamente como memoria complementaria breve y coherente con el canon —nunca contradecirlo ni interrumpir el plataformeo—.

---

## 9. Reglas para diálogos y cinemáticas

1. **Brevedad y concreción:** frases cortas, habladas por personas reales; evitar monólogos largos y evitar que los personajes expliquen mecánicas de juego dentro de una conversación emocional (las ayudas de juego van en carteles/toasts aparte).
2. **La imagen habla primero:** mostrar un gesto, un objeto (mandarina, cinta, taza, puerta, teléfono) o un encuadre antes de lanzar el texto.
3. **Diálogo anclado al espacio:** las escenas pertenecen al lugar donde ocurren (hospital, bus, cocina, archivo, jardín, andén), no a un fondo vacío genérico.
4. **Respeto al ritmo del jugador:** toda cinemática o recuerdo debe poder avanzarse y saltarse con claridad, y ninguna escena debe quedarse congelada sin salida.
5. **Coherencia de registro:** mantener un español natural, cercano y sobrio en todo el juego (ver decisión abierta sobre localismos en `02_DECISIONES_PENDIENTES.md`).

---

## 10. Elementos inalterables sin autorización explícita del autor

- Identidad y roles canónicos de **Nara**, **Tomás (hospitalizado)**, **Recuerdo de Tomás**, **Mamá** y **Tía Clara**.
- Naturaleza del **Andén Cero** como mundo interior de Nara (no cura médica ni mente de Tomás).
- Los límites éticos de representación sobre crisis, hospitalización y violencia doméstica.
- El espíritu de los **3 finales** (paso pequeño, humano y acompañado hacia el diálogo real).
- El diseño base y silueta reconocible de Nara y las cuatro emociones nucleares.
