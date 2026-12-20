# EMO-SHIFT TRAVEL — Continuidad Narrativa y Corrección de Canon

**Canon vinculante (Sección 1 del Prompt Maestro):**
1. **Tomás real** está vivo y hospitalizado recibiendo atención médica profesional tras una crisis que puso su vida en peligro.
2. **Nara** está despierta en el mundo real esperando noticias sobre él (Nara **NO** está en coma ni fue atropellada).
3. **El Andén Cero** es el mundo interior de Nara, construido con recuerdos, emociones, miedos, vínculos y preguntas sin resolver.
4. La figura que acompaña a Nara dentro de El Andén Cero es el **Recuerdo de Tomás** (`PROYECCIÓN DE TOMÁS`): una proyección afectiva nacida de los recuerdos y cariño de Nara. No es el Tomás real, no viaja desde el hospital y no conoce automáticamente el estado presente del hospital.
5. El Andén Cero **no** es una cura mágica para Tomás ni resuelve automáticamente la realidad hospitalaria.

---

## Registro exacto de contradicciones detectadas y corregidas

| Archivo | Ubicación previa | Contradicción detectada | Corrección aplicada |
|---|---|---|---|
| `js/16_cinematics.js` | `STORY_INTRO` (L471–487) | Decía que Nara fue atropellada y quedó en coma, y que Tomás le puso auriculares en su camilla | Reescrito a 12 beats canónicos: Tomás hospitalizado tras una crisis; Nara espera en la sala de espera con la cinta de infancia, pulsa PLAY y entra a El Andén Cero donde conoce al Recuerdo de Tomás |
| `js/16_cinematics.js` | `showFinalCinematic` (L392–433) | Los 3 finales (`A`, `B`, `C`) despertaban a Nara en una camilla del hospital con auriculares puestos | Reescritos fielmente al canon: Nara regresa desde su mundo interior a la sala de espera real (Final A), hace una pausa honesta en el umbral (Final B), o entra a la habitación de Tomás con límites claros y voz propia (Final C), sin prometer curas mágicas |
| `js/41_narrative_choices.js` | `HOSPITAL_INTERLUDES` (L15–43) | Mostraba a Tomás hablando a una Nara inconsciente en la Habitación 304 | Reescritos como interludios reales de Nara en la sala de espera del hospital junto a su cinta y avisos breves del pasillo, diferenciando el hospital real de la proyección interior |
| `js/41_narrative_choices.js` | `showContentWarning` (L146) y `openFinalThresholdDecision` (L288–305) | Mencionaba "un accidente que deja a Nara en coma" y "despertar en el hospital" | Actualizado a "la hospitalización de un familiar cercano tras una crisis que puso su vida en peligro" y opciones fieles al canon |
| `js/30_memory_cinematics.js` | `MEMORIES_BY_LEVEL` (`L1`, `L14`, `L19`, `L20`) | Referencias a "junto a mi cama", "el accidente" y "Tomás sostiene mis auriculares" | Corregidas al canon de espera hospitalaria y memoria compartida |
| `js/05_levels.js` | `L1.intro` (L92) | Decía "Tomás la puso en tus auriculares en el hospital" | Corregido: Nara trajo la cinta al hospital y su melodía abre el recuerdo de Tomás |
| `js/34_boss_intro_cinematics.js` | `BOSS_INTROS.espejo` (L45–46) | Hablaba de "la tarde de la lluvia, la avenida, el ruido / Un accidente no es un castigo" | Corregido: la tarde del aviso del hospital, la culpa infundada y el miedo a no haber llegado antes |
| `js/32_brother_npc.js` | `BROTHER_DIALOGUES.L20` (L190–191) | Mencionaba "haber cruzado esa calle / el accidente" | Corregido: culpa por la crisis familiar y los silencios de casa |
