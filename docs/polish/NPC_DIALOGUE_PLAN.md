# PLAN DE NPC Y DIÁLOGOS — LAS 7 VOCES DE EL ANDÉN CERO

**Módulos:** `js/32_brother_npc.js` (11 paradas `'Q'`), `js/45_social_world.js` (5 refugios sociales), `js/41_narrative_choices.js` (decisiones y Diario).

| Personaje | Paradas | Tema humano y voz | Evolución / reactividad |
|---|---|---|---|
| **Proyección de Tomás** | `L1, L4, L10, L20, L24` | Cariño fraternal construido por la memoria de Nara; admite lagunas humanas y no sustituye al hermano real | Reacciona a fragmentos, emociones, jefes y bestiario |
| **Don Aurelio** | `L15, L13` (+ decisión `L6`) | Esperar disculpas que nunca llegan; límites y derecho a no perdonar a la fuerza | Su diálogo cambia según la decisión tras `L6` |
| **Lira** | `L7, L16` (+ decisión `L9`) | Miedo a perder recuerdos buenos si se suelta el dolor | Su diálogo cambia según la decisión tras `L9` |
| **El Maquinista Silencioso** | `L11, S5` (+ Final C) | Respeto sereno por la agencia de cada alma | Participa en el desenlace secreto si Nara escuchó y exploró |
| **Doña Carmen** | `L1, L20` | Objetos perdidos y robados sin permiso; escucha sin discursos morales | Da `+15 ★` en `L1`; acompaña junto a Beto en `L20` |
| **Mateo** | `L4, L10` | Crecer sin padres cambiando de hogares; humor seco y coleccionar boletos de sitios amables | Agradece en `L10` haber sido escuchado sin lástima |
| **Beto** | `L7, L20` | Desconfianza inicial tras promesas rotas y extorsión familiar | Baja la guardia entre `L7` y `L20` al sentir su ritmo respetado |

Todas las conversaciones quedan registradas automáticamente en `Game.dialogueLog` y desbloquean su ficha en el **Diario del Andén**.
