# 03 — Matriz de Diseño de las Cuatro Emociones

**Fecha:** 2026-12-19  
**Principio rector:** Las cuatro emociones (**Ira**, **Calma**, **Miedo** y **Alegría**) son la identidad mecánica de EMO-SHIFT TRAVEL. Cada una tiene un rol insustituible, limitaciones reales y sinergias limpias con las otras tres —**nunca** cuatro botones intercambiables ni una emoción claramente superior para todo.

*(Nota de nomenclatura: siguiendo la aprobación de `DEC-01`, la 2.ª emoción se unifica visiblemente como **CALMA · MAREA**, coherente con su id interno `calma` y el manual vigente.)*

---

## 1. Resumen comparativo de identidad mecánica

| Emoción | Tecla | Verbo central | Color guía y forma de cabello | Qué abre en el mundo | Qué riesgo / límite impone |
|---|---|---|---|---|---|
| **IRA** *(Brasa)* | `1` | **Romper / Impulsar** | Terracota `#E0684A` · cabello erizado con chispas | Dash ofensivo (4 dir.), rompe `B`, calienta `V`, daña enemigos y jefes, genera ola sobre `W`. | Compromiso de trayectoria, `CD 26 f`, 1 dash en aire, se hunde en agua, enardece a *Brasita*/*Ferrus*. |
| **CALMA** *(Marea)* | `2` | **Sostener / Flotar** | Verde azulado `#6FB3A9` · cabello lacio largo | Camina sobre agua `W`, caída lenta controlable, activa vapor de `V` caliente, calma a *Brasita*/*Ferrus*. | Sin ataque directo ni dash, movilidad vertical limitada en seco, caída lenta expone a proyectiles si no se corta. |
| **MIEDO** *(Voltaje)* | `3` | **Revelar / Prever** | Lavanda apagado `#9C8AC4` · cabello recogido tembloroso | Revela plataformas ocultas `H` (con persistencia de 400 ms al salir), desestabiliza/revela especies evasivas y anuncia peligros ocultos. | Sin movilidad extra propia; mantener Miedo demasiado tiempo sin cambiar impide aprovechar impulsos de Ira/Alegría. |
| **ALEGRÍA** *(Brisa)* | `4` | **Elevar / Encadenar** | Ocre / musgo `#C9B86E` · cabello suelto ondulado | Doble salto aéreo (recargable en suelo/resorte), asciende en corrientes `^`, evapora/esquiva *Gotita* y desorienta voladores. | Sin defensa ni rotura de obstáculos; el doble salto se consume 1 vez por vuelo y exige buena lectura de aterrizaje. |

---

## 2. Especificación profunda por emoción (9 ejes obligatorios)

### 2.1 IRA · *Brasa* (`1`)
1. **Fantasía y lenguaje visual:** empuje decidido, calor que abre paso a través de lo bloqueado. Cabello terracota erizado, estela de brasas mate al hacer dash y anillo de impacto cálido al romper barreras.
2. **Habilidad principal:** **Dash de Ira (`Shift`)** en 4 direcciones cardinales (`←`, `→`, `W`, `S`), `10` ticks de duración (+ mejora `dashRange`), `26` ticks de enfriamiento (- mejora `cooldown`), con límite de **1 dash en aire** hasta tocar suelo, pared o resorte.
3. **Habilidades secundarias e interacciones:**
   - Rompe barreras carmesí `B` (con hit-stop de `50 ms` y sacudida controlada).
   - Calienta válvulas `V` mediante dash (duración de calor `300 ticks = 5 s`).
   - Daña y derrota enemigos comunes (con 4 ticks de gracia contra daño mutuo de contacto) y daña jefes/pilares/clones.
   - Dispara la **Ola Mineral** al hacer dash sobre agua `W` (impulso vertical `1.5×`).
   - Bono de velocidad terrestre contenido (`1.06×`, reducido desde `1.12×` para evitar dominancia pasiva).
4. **Limitaciones y riesgos:**
   - No tiene doble salto, no flota en agua ni revela `H`.
   - El dash compromete dirección durante al menos `4` ticks: un dash descuidado lanza a pinchos o al vacío.
   - Ciertas criaturas (*Brasita*, *Ferrus*) **resuenan con Ira** y se vuelven más rápidas/agresivas si Nara se acerca cargada con Ira.
5. **Enseñanza sin depender solo de texto:** en `L1`, una barrera `B` roja con grietas bloquea un tramo corto sobre suelo seguro; la silueta del cabello de Nara y un destello sutil en `B` cuando Ira está activa invitan a embestir con `Shift`.
6. **Obstáculos y puzles que resuelve:** barreras `B`, válvulas `V` (fase 1), pilares de silencio (`L6`), clones (`L9`), combate directo y saltos horizontales de precisión con dash.
7. **Combinaciones con otras emociones:**
   - **Ira → Calma (Vapor):** calentar `V` con dash y cambiar a `2` para elevarse en la columna.
   - **Calma → Ira (Ola Mineral):** posicionarse sobre agua `W` con Calma, cambiar a `1` y pulsar dash para lanzarse a repisas elevadas.
   - **Miedo → Ira:** revelar `H`, cruzar y cambiar a `1` para romper `B` en el extremo (aprovechando los 400 ms de solidez de `H`).
8. **Cómo se evita que sea superior:** reducir el bono de carrera (`1.12× → 1.06×`), limitar a 1 dash aéreo, dar enfriamiento claro (`26 f`) y hacer que enemigos/terrenos castiguen el dash ciego (agua, plataformas `H`, *Brasita* enfurecida, ataques de jefe).
9. **Comunicación de estado:** ranura `1` iluminada en HUD, barra vertical `cd-ira` visible al enfriar, chispa breve en Nara al estar listo el dash, sonido grave al cambiar y estela de 8 frames de la emoción previa.

---

### 2.2 CALMA · *Marea* (`2`)
1. **Fantasía y lenguaje visual:** respiración honda, sostener el peso sin hundirse y transformar el impulso en equilibrio. Cabello verde azulado lacio largo, ondas suaves bajo los pies en agua `W` y partículas descendentes lentas al planear.
2. **Habilidad principal:** **Superficie sobre agua `W` + Caída lenta controlada** (`SLOW_FALL_CALMA = 1.7 px/tick`, reduciéndose a `1.48 / 1.26 / 1.04` con la mejora `slowFall` corregida).
3. **Habilidades secundarias e interacciones:**
   - Activa columnas de **vapor ascendente** sobre válvulas `V` previamente calentadas con Ira (hasta 6 tiles de altura).
   - Ralentiza y calma criaturas reactivas (*Brasita*, *Ferrus*), abriendo paso pacífico sin combatir.
   - Aterrizaje confirmado sobre `W` con micro hit-stop táctil (`3 ticks = 50 ms`) y ondas minerales.
4. **Limitaciones y riesgos:**
   - No puede hacer dash ni dañar enemigos ni jefes directamente.
   - Mientras planea lento en el aire, Nara es un blanco más predecible frente a proyectiles enemigos si el jugador no alterna de emoción.
   - No tiene doble salto propio.
5. **Enseñanza sin depender solo de texto:** en `L4` (Estación Marea), un estanque amplio con fondo seguro (sin muerte) muestra ondas azul-jade cuando Calma está activa; al tocarlo en otra emoción Nara se frena y hunde ligeramente, mientras con `2` camina firme sobre la superficie.
6. **Obstáculos y puzles que resuelve:** canales de agua `W`, descensos con pinchos laterales donde hace falta control horizontal fino, puzles de caldera/vapor `V`, y paso seguro frente a enemigos enfurecidos.
7. **Combinaciones con otras emociones:**
   - **Ira + Calma (Caldera de vapor):** calentar `V` → activar Calma → subir por vapor.
   - **Calma → Ira (Ola Mineral):** caminar sobre `W` → cambiar a `1` + dash para rebote vertical alto.
   - **Alegría → Calma (Planeo extendido):** doble salto para ganar altura máxima y cambio a `2` en el ápice para planear largas distancias horizontales.
8. **Cómo se evita que sea superior o pasiva:** sin daño ni movilidad explosiva, sirve para sostener, cruzar y preparar la siguiente acción; se vuelve indispensable en agua, planeos de precisión y calderas.
9. **Comunicación de estado:** ranura `2` en jade mate, cambio de postura/caída suave con trazos de bruma bajo los pies, sonido acuoso/armónico en `emotionGain` y ondas claras en `W`.

---

### 2.3 MIEDO · *Voltaje* (`3`)
1. **Fantasía y lenguaje visual:** atención aguda hacia lo que normalmente se evita mirar; percibir grietas, peligros y estructuras invisibles. Cabello lavanda recogido con ligero temblor, pulso sutil de detección y materialización de bloques fantasma `H`.
2. **Habilidad principal:** **Visión de lo oculto**: vuelve sólidas y visibles las plataformas fantasma `H` dentro de la escena (con radio visual ampliable por `revealRadius`), y mantiene **persistencia de `400 ms` (`24 ticks`)** de solidez con desvanecimiento visual progresivo al cambiar a otra emoción.
3. **Habilidades secundarias e interacciones:**
   - Cuando Miedo está inactivo, los bordes inferiores de `H` emiten 3–4 partículas de polvo ocre/carbón en visión periférica para indicar que "hay algo ahí".
   - Al soltar Miedo abre la **ventana de combo `Miedo → Alegría` (`8 ticks`)**: si Nara activa Alegría y hace doble salto dentro de la ventana, obtiene **`+30%` de impulso** con armónico sonoro de quinta (`comboState = 'connect'`).
   - Reactividad enemiga: revela/desestabiliza ecos sigilosos (*Voltio* aterriza, enemigos sombríos se exponen).
   - **Propuesta de enriquecimiento en Prompt 03 (sin complejidad extra):** con Miedo activo, los **cristales frágiles (`Y`)** muestran su grieta con mayor claridad y aguantan **`+15 ticks` (`0.25 s`) extra** antes de romperse, reforzando la fantasía de "leer lo frágil con cuidado".
4. **Limitaciones y riesgos:**
   - No otorga velocidad, dash, planeo ni salto extra.
   - Cambiar de emoción demasiado pronto sobre un puente largo de `H` consume los `24 ticks` de gracia y deja caer a Nara.
   - *Voltio* y ciertas criaturas eléctricas resuenan con Miedo.
5. **Enseñanza sin depender solo de texto:** en la primera sala de `H` (`L7` o tramo designado), el polvo cayendo del vacío marca una línea horizontal obvia sobre un foso seguro; activar `3` hace aparecer el puente completo con hit-stop de `50 ms` al pisarlo por primera vez.
6. **Obstáculos y puzles que resuelve:** puentes fantasma `H`, rutas secretas ocultas (`S1`, `S3`, `S5`), secuencias con cristales `Y` y combos aéreos hacia repisas altas.
7. **Combinaciones con otras emociones:**
   - **Miedo → Alegría (Salto Resonante +30%):** cruzar `H`, saltar, cambiar a `4` y ejecutar doble salto potenciado dentro de los 8 ticks de ventana.
   - **Miedo → Ira:** cruzar un tramo `H` y hacer dash contra una barrera `B` o enemigo antes de que expire el fade de 400 ms.
   - **Miedo → Calma:** revelar una plataforma `H`, saltar y cambiar a `2` para descender planeando con precisión.
8. **Cómo se evita que sea situacional o aburrida:** la persistencia de 400 ms, el combo `+30%` con Alegría y la extensión sutil sobre cristales `Y` convierten a Miedo en un verdadero trampolín de combos aéreos, no solo en una "llave de puentes invisibles".
9. **Comunicación de estado:** ranura `3` en lavanda mineral, bordes de `H` con opacidad proporcional a `fearFade` (1→0), pulso visual y nota grave de advertencia si la ventana de combo expira (`comboState = 'break'`).

---

### 2.4 ALEGRÍA · *Brisa* (`4`)
1. **Fantasía y lenguaje visual:** ligereza, impulso ascendente y fluidez aérea. Cabello ocre ondulado en movimiento con brillo dinámico suave, anillos de brisa al ejecutar doble salto y estela ligera en corrientes `^`.
2. **Habilidad principal:** **Doble salto aéreo** (`DOUBLE_JUMP_VEL = -9.8`, escalable con `upgrades.doubleJump` sin tocar el salto normal) + **aprovechamiento de corrientes de viento ascendentes (`^`)**.
   - **Corrección crítica:** `usedDoubleJump` **siempre se recarga al aterrizar en suelo sólido/agua-Calma y al pisar resorte `J`**.
3. **Habilidades secundarias e interacciones:**
   - Encadena el combo **Miedo → Alegría** (`+30%` altura en el doble salto).
   - Evapora/vuelve intangible momentáneamente a *Gotita* o desorienta voladores según tabla de reactividad del Bestiario.
   - En corrientes `^`, eleva suavemente hasta `WIND_BOOST = -6.8`.
4. **Limitaciones y riesgos:**
   - Sin capacidad ofensiva (no rompe `B`, no daña enemigos ni jefes).
   - Un solo doble salto por vuelo: gastarlo temprano sobre un abismo deja a Nara sin recurso de rescate salvo cambiar a Calma (planeo) o Ira (1 dash aéreo).
   - En zonas con techos bajos y pinchos superiores, un doble salto impulsivo puede lanzar contra peligro.
5. **Enseñanza sin depender solo de texto:** una repisa elevada (~5 tiles) acompañada de hojas subiendo en corriente `^` enseña de inmediato que el salto normal no basta y que `4` abre el espacio vertical.
6. **Obstáculos y puzles que resuelve:** escaladas verticales, fosos anchos, corrientes `^`, cadenas de resortes `J`, esquiva aérea de ondas de choque de jefes (`L6`, `L12`) y alcance de reliquias opcionales `R`.
7. **Combinaciones con otras emociones:**
   - **Miedo → Alegría:** salto resonante `+30%` desde `H`.
   - **Alegría → Calma:** doble salto para altura máxima + planeo horizontal largo.
   - **Alegría → Ira:** doble salto para ponerse a la altura de un enemigo volador o jefe flotante (`L3`, `L12`) y conectar dash de Ira en el aire.
8. **Cómo se evita que sea superior:** no combate, no atraviesa barreras ni agua, y su poder vertical está equilibrado con el límite de 1 uso por aterrizaje.
9. **Comunicación de estado:** ranura `4` en ocre/musgo, anillo de brisa al gastar el doble salto, destello sutil en los pies/cabello al recargarse en suelo o resorte, y sonido ascendente claro (`djump`).

---

## 3. Matriz de sinergias entre emociones (sin árboles de habilidades)

| Combinación | Secuencia de acciones | Efecto mecánico | Valor en diseño |
|---|---|---|---|
| **Ira → Calma** | Dash de Ira en válvula `V` → cambiar a Calma (`2`) | Columna de vapor sube hasta 6 tiles. | Puzle ambiental clásico de cooperación entre dos estados opuestos. |
| **Calma → Ira** | Posarse en agua `W` con Calma → cambiar a Ira (`1`) + Dash | **Ola Mineral**: cancela dash y lanza hacia arriba `1.5×` salto. | Recompensa la lectura creativa en niveles acuáticos (`L4`, `L5`, `L15`, `L11`). |
| **Miedo → Alegría** | Soltar Miedo (`3`) → activar Alegría (`4`) + Doble Salto en ≤ 8 ticks | **Salto Resonante (`+30%`)** + armónico sonoro. | Eleva el techo de habilidad en plataformas aéreas y secretos. |
| **Alegría → Calma** | Doble salto en Alegría → cambiar a Calma (`2`) al bajar | **Planeo largo** sobre fosos anchos o peligros terrestres. | Permite cruzar tramos exigentes con calma y precisión. |
| **Alegría → Ira** | Doble salto / corriente `^` → cambiar a Ira (`1`) + Dash | **Intercepción aérea** contra enemigos voladores, barreras altas o jefes flotantes. | Da sentido espacial al combate contra `Eco Menor` y `La Voz Original`. |

---

## 4. Regla de disponibilidad emocional (corrección de `[OBS-11]`)

El análisis de los 30 mapas reales reveló un conflicto crítico si se mantiene el bloqueo estricto actual (`W1=Ira`, `W2=+Calma`, `W3=+Miedo`, `W4=+Alegría`):
- `L2` (W1) tiene un cartel que menciona doble salto (`Alegría`).
- `L8` (W3) contiene `6` tiles de viento `^` (`Alegría`).
- `S1` (`42` tiles `H`) y `S3` (`7` tiles `H`) se desbloquean tras `L6` (W2), cuando `Miedo` aún no estaría desbloqueado.

Por ello se plantean dos reglas limpias en [03_DECISIONES_DE_GAMEPLAY_PENDIENTES.md](03_DECISIONES_DE_GAMEPLAY_PENDIENTES.md) (`GP-01`):
- **Propuesta A (Recomendada — Desbloqueo narrativo coherente):**
  - `L1` arranca con **Ira**; al completar `L1` o entrar a `L2` se mantiene foco en Ira (ajustando el texto del cartel de `L2` para no prometer doble salto aún).
  - `W2` (`L4`) desbloquea **Calma** (con notificación corregida).
  - `W3` (`L7`/`L17`) desbloquea **Miedo** — y **los secretos `S1`/`S3` solo se ofrecen tras haber desbloqueado Miedo** (o al completar `L7`), y `L8` no exige `^` para el camino crítico.
  - `W4` (`L10`) desbloquea **Alegría**.
- **Propuesta B (Libertad total desde L1):** las 4 emociones disponibles desde `L1` (tal como asume `MANUAL_COMPLETO_DEL_JUEGO.md`), enseñando una por capítulo mediante diseño de nivel y carteles.
