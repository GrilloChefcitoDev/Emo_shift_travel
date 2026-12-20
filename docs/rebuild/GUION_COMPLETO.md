# GUION COMPLETO Y ESTRUCTURA NARRATIVA — EMO-SHIFT TRAVEL

## 1. Prólogo interactivo (`STORY_INTRO`, 15 viñetas en `js/16_cinematics.js`)
1. **La Lluvia:** Infancia silenciosa y accidente en la avenida bajo la lluvia; Nara queda en coma.
2. **El Hospital:** Pulso del monitor; Tomás llega sin saber cómo alcanzarla.
3. **La Cinta:** Tomás le coloca los auriculares con su cinta original de infancia.
4. **El Vínculo:** La música atraviesa el silencio del monitor.
5. **El Andén Cero:** Nara despierta en el umbral liminal entre la mente, la vida y la muerte.
6. **Eco de Tomás:** El eco aclara sus límites: viaja con la música, no sustituye al hermano real ni sabe todo lo que guarda el andén.
7. **La Pregunta:** Nara pregunta si está muerta o aún puede volver.
8. **El Camino:** El andén no decide por ella; recordar lo doloroso y lo feliz le devolverá su decisión.
9–12. **Las Cuatro Emociones:** Ira (fuerza y límites), Calma (estabilidad y agua), Miedo (percepción de lo oculto), Alegría (impulso y ligereza).
13. **Almas Perdidas:** Otras almas habitan las estaciones; escucharlas cambiará su mirada.
14. **La Señal:** Voz lejana de Tomás desde el hospital.
15. **Comienzo:** Nara decide recorrer El Andén Cero y decidir por sí misma.

---

## 2. Interludios del Hospital (`HOSPITAL_INTERLUDES` en `js/41_narrative_choices.js`)
Breves escenas de 3 líneas tras completar cada jefe principal (sin interrumpir la exploración normal):
- **Tras `L3` (Eco Menor):** Tomás revisa los auriculares mientras la cinta gira en la cara A; una enfermera nota la estabilidad del monitor.
- **Tras `L6` (Guardián del Silencio):** Tomás da vuelta a la cinta a la cara B y confiesa que nadie debería cargar solo con los problemas de casa.
- **Tras `L9` (Espejo Roto):** Noche avanzada en el hospital; Tomás recuerda que el amor no decide por el otro, solo mantiene encendida la señal.

---

## 3. Decisiones narrativas con consecuencias (`NARRATIVE_DECISIONS` en `js/41_narrative_choices.js`)
1. **Decisión de Don Aurelio (tras `L6`):**
   - *Acompañar su recuerdo (`acompanar`):* Nara se detiene a escuchar su tarde perdida.
   - *Invitarlo a soltar el reloj (`soltar`):* Nara le propone dejar avanzar el tiempo aunque duela.
   - *Efecto:* Cambia los diálogos posteriores de Don Aurelio (`L13`/`L15`), se registra en el Diario y cuenta para desbloquear el Final C.
2. **Decisión de Lira (tras `L9`):**
   - *Caminar a su lado (`acompanar`):* Nara comparte el paso sobre los cables oscuros.
   - *Respetar su ritmo (`espacio`):* Nara le asegura que no tiene prisa por cruzar.
   - *Efecto:* Cambia los diálogos posteriores de Lira (`L7`/`L16`), se registra en el Diario y cuenta para desbloquear el Final C.

---

## 4. Jefes y arcos emocionales (`js/34_boss_intro_cinematics.js`)
- **`L3` Eco Menor:** El silencio aprendido para no estorbar en casa.
- **`L6` Guardián del Silencio:** El peso injusto de cargar con los problemas de los adultos.
- **`L9` Espejo Roto:** La culpa falsa inventada por el miedo tras el accidente.
- **`L12` La Voz Original:** La frontera final entre refugiarse en el umbral o volver a una vida imperfecta pero propia.

---

## 5. Los tres finales elegibles (`openFinalThresholdDecision` + `showFinalCinematic`)
Al derrotar a **La Voz Original** (`L12`), se abre el **Umbral Final** con decisiones reales:
- **Final A — Regresar a la vida (siempre disponible):** Nara sigue la melodía, despierta lentamente en el hospital junto a Tomás y comienza una recuperación real con apoyo.
- **Final B — Permanecer en el umbral (siempre disponible):** Nara reconoce honestamente que aún necesita respuestas; Tomás mantiene la cinta sonando sin apresurarla.
- **Final C — La Frecuencia Verdadera (Final Secreto):** Se desbloquea al cumplir condiciones de comprensión narrativa (`canUnlockSecretEndingC()`): al menos **1 decisión** con almas perdidas + al menos **1 nivel secreto** (`S1`–`S6`) o **2 rutas alternas** + haber hablado con al menos **2 almas** (o completar la ruta de comprensión `L22`–`L24` + `S1`). El Maquinista Silencioso y el Eco de Tomás cierran el umbral sin interferencias; Nara despierta con voz propia.
