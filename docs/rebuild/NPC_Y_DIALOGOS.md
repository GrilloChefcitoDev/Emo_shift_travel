# NPC, ALMAS PERDIDAS, DIÁLOGOS Y DIARIO

**Fuente en código:** `js/32_brother_npc.js` (sistema de 11 paradas `'Q'`), `js/41_narrative_choices.js` (interludios, decisiones, finales y Diario), `js/05_levels.js` (`applyP08LevelPolish` para despejar nichos NPC).

---

## 1. Las cuatro voces del Andén Cero (11 paradas `'Q'`)
1. **Eco de Tomás** (`L1`, `L4`, `L10`, `L20`, `L24`)
   - *Voz:* cercano, bromista a ratos, honesto sobre que es solo el eco que viaja con la cinta de Tomás desde el hospital.
   - *Reactividad:* añade comentarios según fragmentos, emociones desbloqueadas, jefes derrotados y bestiario (`integrateProgressDialogue`).
2. **Don Aurelio — El Relojero** (`L15`, `L13`)
   - *Voz:* pausado, metafórico con relojes y engranajes; atrapado intentando congelar una tarde buena del pasado.
   - *Reactividad:* su diálogo posterior cambia según la decisión tomada tras `L6` (`acompanar` vs `soltar`).
3. **Lira — La Pasajera sin Equipaje** (`L7`, `L16`)
   - *Voz:* cautelosa, atenta a los detalles invisibles; enseña que el miedo sirve para ver dónde pisar.
   - *Reactividad:* su diálogo posterior cambia según la decisión tomada tras `L9` (`acompanar` vs `espacio`).
4. **El Maquinista Silencioso** (`L11`, `S5`)
   - *Voz:* sobrio y sereno; explica las reglas del Andén Cero y nunca empuja a Nara hacia una elección.
   - *Rol clave:* aparece en el desenlace secreto (**Final C — La Frecuencia Verdadera**).

---

## 2. Reglas de interacción y legibilidad
- **Interacción explícita:** tecla `E` (reasignable) dentro de radio `80 × 50 px` con línea de visión libre; nunca secuestra controles de forma aleatoria.
- **Identificación visual inmediata:** cada alma proyecta un aura de color distinto y muestra su nombre real en el globo superior (`E · ECO DE TOMÁS`, `E · DON AURELIO`, `E · LIRA`, `E · EL MAQUINISTA`).
- **Velocidad de texto configurable:** `Opciones → Velocidad de texto` (`Lento`, `Normal`, `Rápido`) aplica a cinemáticas y se persiste en `Game.settings.textSpeed`.

---

## 3. Diario de Almas, Decisiones y Registro (`showJournalScreen`)
Accesible desde el Menú Principal (`DIARIO Y ALMAS`), muestra tres columnas en vivo:
1. **Almas conocidas:** fichas desbloqueadas al hablar con cada una de las 4 almas.
2. **Decisiones e interludios:** estado de las decisiones de Don Aurelio y Lira, interludios del hospital vistos y finales desbloqueados (`A`, `B`, `C`).
3. **Registro reciente de conversaciones:** historial persistido (`Game.dialogueLog`, hasta 40 entradas) en `SAVE_VERSION = 10`.
