# EMO-SHIFT TRAVEL — Sistema de NPC y Diálogos Reactivos (Prompt 09)

**Etapa:** Prompt 09 — Expansión de NPC, diálogos reactivos y presencia narrativa in-level  
**Fecha:** 2026-12-19  
**Decisión aplicada:** `DP-03` Opción A — El **Recuerdo de Tomás** es el único NPC jugable dentro del Andén Cero (respetando la intimidad del mundo interior), mientras Mamá y Tía Clara permanecen en las escenas marco del hospital (`16_cinematics.js` y `30_memory_cinematics.js`).

---

## 1. Cobertura completa de apariciones (`11/11` niveles)

Cada nivel con tile `'Q'` en [js/05_levels.js](file:///c:/Users/jeiro/Documents/Carpincho%20Emo%20shift/Emo_shift_travel/js/05_levels.js) dispone ahora de diálogo `first` y `repeat` en [js/32_brother_npc.js](file:///c:/Users/jeiro/Documents/Carpincho%20Emo%20shift/Emo_shift_travel/js/32_brother_npc.js):

| Tramo | Nivel | Estado previo | Estado Prompt 09 | Rol narrativo / mecánico |
|---|---|---|---|---|
| I · Andén | `L1` | Activo | Conservado | Presentación del Recuerdo de Tomás y sus límites (Tomás real está en el hospital). |
| II · Marea | `L4` | Activo | Conservado | Recuerdo del charco y uso de Calma. |
| II · Marea | `L15` | Activo | Conservado | Depósito de agua y combinación Ira + Calma en válvulas. |
| III · Espejos | `L7` | Activo | Conservado | Aprender a mirar con Miedo sin huir. |
| III · Espejos | `L13` | Huérfano (sin `'Q'`) | **Activado (`Q` colocado)** | Reflexión sobre versiones y cristales frágiles. |
| IV · Cumbre | `L10` | Huérfano (sin `'Q'`) | **Activado (`Q` colocado)** | Brisa Alta y confianza en el doble salto de Alegría. |
| IV · Cumbre | `L16` | Activo | Conservado | Jardín de vuelta y resortes. |
| IV · Cumbre | `L11` | Ausente | **Nuevo (`Q` + diálogo)** | Cruce de 3 caminos antes del cierre; libertad de elegir ritmo. |
| V · Cierre | `L20` | Ausente | **Nuevo (`Q` + diálogo)** | Sala de espera; soltar la culpa y aceptar apoyo de tía Clara. |
| V · Cierre | `L24` | Ausente | **Nuevo (`Q` + diálogo)** | Despedida serena antes de `L12`; reafirma que el presente pertenece a los dos hermanos reales. |
| Secreto | `S5` | `'Q'` sin diálogo propio | **Nuevo diálogo propio** | El mapa de las gotas en la tubería (fiel a `GUION_HISTORIA_COMPLETA.md`). |

---

## 2. Reglas técnicas y canónicas verificadas
- **Límites del Recuerdo de Tomás:** ninguna línea sugiere que el Recuerdo conozca el estado presente de Tomás en el hospital ni que el recorrido cure su crisis.
- **Control reasignable:** la interacción con `'Q'` se dispara mediante `Controls.wasJustPressed('p1', 'interact', justPressed)` en `js/18_input.js` (`E` por defecto, reasignable).
- **Persistencia:** `Game.brotherTalked` persiste en `emoShift_v9_save` y se limpia correctamente en `resetAllProgress()`.
