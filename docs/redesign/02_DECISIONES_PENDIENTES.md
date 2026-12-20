# 02 — Registro de Decisiones Confirmadas y Pendientes

**Fecha:** 2026-12-19  
**Regla del proyecto:** Ninguna decisión creativa o técnica irreversible que no pueda deducirse sin ambigüedad se inventa en silencio. Aquí se separan las decisiones ya ratificadas por el autor de las contradicciones/opciones que requieren confirmación antes de implementar cambios.

---

## 1. Decisiones ya confirmadas por el autor (cerradas)

| ID | Decisión confirmada | Motivo / Evidencia | Impacto |
|---|---|---|---|
| **DEC-OK-01** | **La raíz del repositorio (`index.html`, `js/`, `css/`, `assets/`) es la única fuente de verdad.** | Confirmado explícitamente por el autor tras el Prompt 01; es superconjunto verificado de `build/`. | Todo trabajo futuro se hará en la raíz y `./build` pasará a generarse de forma reproducible desde la raíz. |
| **DEC-OK-02** | **Canon narrativo oficial: Tomás está hospitalizado y vivo; Nara espera noticias en el hospital.** | Confirmado explícitamente por el autor (rechazando la versión antigua presente en `js/16_cinematics.js` y `docs/GUION_HISTORIA.md` v13.14 donde Nara estaba en coma). | `02_BIBLIA_NARRATIVA_Y_CANON.md` queda congelada con este canon; `js/16_cinematics.js` y 4 restos en `js/30_memory_cinematics.js` se reescribirán en la fase narrativa. |

---

## 2. Decisiones pendientes que requieren confirmación del autor

### DEC-01 — Nombre visible de la 2.ª emoción: **Calma** vs **Tristeza** *(Impacta Prompt 03, 04 y 05)*
- **Contradicción detectada:**
  - En `MANUAL_COMPLETO_DEL_JUEGO.md`, `docs/VISION_DEL_JUEGO_v13.9.md`, `docs/GUION_HISTORIA_COMPLETA.md`, `CORE_LOOP_REUNION.md`, `js/08_tiles.js`, `js/20_screens.js` (guía de pausa) y el propio enunciado del paquete de prompts, la 2.ª emoción se llama **CALMA** (id interno `calma`).
  - Sin embargo, en `index.html` (menú principal), `js/01_config.js` (`EMOTION_INFO.calma.name = 'TRISTEZA · MAREA'`), `js/07_player.js` (toast de desbloqueo), `js/33_inventory.js` y `js/36_enemy_sprites.js` aparece como **TRISTEZA** (con comentario `v13.20: Tristeza alias de Calma`).
- **Opciones:**
  - **Opción A (Recomendada): Unificar el nombre visible como `CALMA` (subtítulo `MAREA`).** Mantiene coherencia total con el manual vigente, el canon (`GUION_HISTORIA_COMPLETA.md`), los controles en pausa, el código interno (`calma`) y su fantasía mecánica (flotar sobre agua, desacelerar caída, equilibrar vapor).
  - **Opción B:** Unificar el nombre visible como **`TRISTEZA`** en toda la UI, manual, pausa y diálogos (conservando `calma` solo como clave técnica interna para no romper guardados).
- **Recomendación:** **Opción A (`CALMA`)**, salvo que el autor prefiera deliberadamente el cuarteto clásico *Ira / Tristeza / Miedo / Alegría*.

---

### DEC-02 — Disponibilidad de las 4 emociones en campaña: **Desbloqueo por capítulo** vs **Disponibles desde el inicio** *(Impacta Prompt 03 y 04)*
- **Contradicción detectada:**
  - El código actual (`js/07_player.js:1251-1272`) **bloquea emociones por capítulo (`world`)**: W1 solo Ira; W2 +Calma/Tristeza; W3 +Miedo; W4 +Alegría (y tiene un bug que impide mostrar el toast de desbloqueo).
  - El manual vigente (`MANUAL_COMPLETO_DEL_JUEGO.md`), `VISION_DEL_JUEGO_v13.9.md` (que lo deja como pregunta abierta) y el validador BFS (`validate_levels_v9.py`) asumen o permiten que Nara use las 4 emociones libremente (y `L2` ya tiene resorte/cartel de doble salto de Alegría en W1, donde Alegría está actualmente bloqueada!).
- **Opciones:**
  - **Opción A (Recomendada): Desbloqueo progresivo rápido durante el tramo inicial (o por capítulos revisados), asegurando que ningún nivel pida ni enseñe una emoción todavía bloqueada.** Por ejemplo: `L1` enseña Ira, `L2` introduce una segunda emoción o desbloqueo por acto coherente con los mapas reales (corrigiendo `L2` y el bug de notificación).
  - **Opción B:** **Las 4 emociones disponibles desde `L1`**, dejando que el diseño de niveles introduzca una a la vez mediante el espacio y los carteles (estilo *Celeste*/puzle abierto), habilitando combos y secretos desde el principio.
- **Recomendación:** **Opción A si se quiere arco narrativo de aprendizaje guiado** (pero ajustando qué niveles enseñan cada emoción para eliminar la contradicción actual de `L2`), o **Opción B** si se prioriza la libertad inmediata y el diseño actual de los 30 mapas. **Requiere decisión del autor antes de redactar el Prompt 03.**

---

### DEC-03 — Moneda y economía: **Estrellas Corazón ★** vs **PTS**, y unificación de precios *(Impacta Prompt 03–04 y UI)*
- **Contradicción detectada:**
  - La raíz (`index.html`, `25_upgrades.js`, `29_shop.js`) renombró la moneda visible a **Estrellas Corazón (`★`)** mientras `MANUAL_COMPLETO_DEL_JUEGO.md` y `build/` hablan de **Puntos de Memoria (`PTS`)**.
  - Además, las mismas mejoras tienen precios escalados en Menú Mejoras (`UPGRADES`: `50/100/200`, `80/160/300`) y precio plano más barato en la Tienda in-level (`SHOP_ITEMS`: `80`, `120`).
- **Opciones:**
  - **Opción A (Recomendada):** Conservar **Estrellas Corazón (`★`)** como nombre visible (más cálido y coherente con el tono del juego; `Game.memoryPoints` sigue igual en guardado) y **unificar el precio escalado** en una sola tabla para Mejoras y Tienda (o reservar la Tienda in-level solo para consumibles/cosméticos y el menú para mejoras).
  - **Opción B:** Volver al término **Puntos de Memoria (`PTS`)** en toda la interfaz, unificando igualmente la tabla de precios.
- **Recomendación:** **Opción A** (conservar `Estrellas Corazón ★` y unificar la tabla de costes).

---

### DEC-04 — Registro lingüístico de diálogos *(Impacta fase narrativa posterior)*
- **Contradicción detectada:**
  - `docs/GUION_HISTORIA_COMPLETA.md`, `js/05_levels.js` y `js/32_brother_npc.js` usan un **español cercano y sobrio** (*tú*, sin jerga marcada).
  - `js/16_cinematics.js` (en el guion viejo rechazado) usaba **voseo y jerga colombiana informal** (*"parce"*, *"mi reina"*, *"vaina"*, *"chibato"*, *"carajo"*).
- **Opciones:**
  - **Opción A (Recomendada):** Mantener el **español cercano, íntimo y sobrio** de `GUION_HISTORIA_COMPLETA.md` y `32_brother_npc.js`, permitiendo guiños cotidianos naturales (mandarinas, bus de barrio) sin jerga estridente que rompa el tono en escenas delicadas.
  - **Opción B:** Incorporar deliberadamente un habla regional colombiana cálida y consistente en todos los personajes (sin groserías ni clichés).
- **Recomendación:** **Opción A**, por coherencia con el 90% del material narrativo ya alineado (`05_levels.js`, `32_brother_npc.js`, `GUION_HISTORIA_COMPLETA.md`).

---

### DEC-05 — Sistemas añadidos en v13.28–v13.30: **Bestiario, Fragmentos de Lore, Combo HUD y QTE del prólogo** *(Impacta Prompt 03–04)*
- **Contexto:** Estos cuatro subsistemas llegaron en los commits recientes de la raíz, pero presentan deuda técnica o encaje desigual:
  - **Bestiario (`37_bestiary.js`)** y **Fragmentos de Lore (`38_lore_fragments.js`)**: no persisten al recargar y 18/19 fragmentos de lore tienen coordenadas erróneas (3 dentro de piedra `#`, 15 flotando).
  - **Combo HUD (`comboHud`)**: refuerza combate arcade/estrellas, aunque el juego no busca convertir cada tramo en combate obligatorio.
  - **QTE del prólogo (`storyQte`)**: contradice la regla de `VISION_DEL_JUEGO_v13.9.md` y `MEJORA_CINEMATICAS` de no añadir barras de progreso/interrupciones en cinemáticas.
- **Opciones:**
  - **Opción A (Recomendada):** **Conservar y sanear** Bestiario (arreglando persistencia), **conservar el concepto de Lore ambiental** solo tras recolocarlo sobre tiles válidos y con persistencia, **hacer opcional/discreto el Combo HUD** (o reevaluarlo en Prompt 03 para que no fuerce combate) y **retirar/simplificar el QTE del prólogo** para priorizar una escena emocional limpia.
  - **Opción B:** Conservar los cuatro sistemas tal como están y dedicar esfuerzo de implementación a corregir todos sus bugs.
  - **Opción C:** Posponer Bestiario y Lore ambiental hasta después del rediseño de niveles para no mantener sistemas secundarios rotos durante Prompts 04–05.
- **Recomendación:** **Opción A** (conservar lo que aporta valor narrativo real —Bestiario y Lore saneados— y simplificar elementos que chocan con el tono contemplativo).

---

### DEC-06 — Marca "Clarity" en `index.html` y licencias de recursos de terceros *(Impacta limpieza y publicación)*
- **Hallazgo:**
  - `index.html` muestra `assets/logos/logo-landscape.png` (`alt="Clarity Logo"`) sobre el logo principal y `assets/logos/logo-256.png` como marca de agua en cinemáticas, aunque los créditos y la documentación solo indican **Grillo Studio · Jhon Didier Urbano Hernandez**.
  - Además, `README.md` y `MANUAL_COMPLETO_DEL_JUEGO.md` advierten que algunos recursos externos de `itch.io` aún no tienen autor/licencia registrados.
- **Opciones:**
  - **Opción A (Recomendada):** Confirmar si **Clarity** es una marca/sello propio del autor que debe mantenerse (y documentarlo en créditos) o si debe retirarse en la fase de UI; y mantener abierto el inventario de licencias de `itch.io` antes de publicar públicamente.
- **Recomendación:** Confirmación directa del autor.

---

### DEC-07 — Automatización de `./build` en CI y limpieza de archivos obsoletos *(Impacta publicación)*
- **Contexto:** Confirmada la raíz como fuente de verdad, falta autorización para:
  1. Actualizar `.github/workflows/deploy-pages.yml` con un script Node nativo (`npm run build:web`) que genere `./build` automáticamente con validación previa, evitando que GitHub Pages siga sirviendo `v13.29`.
  2. Archivar o eliminar en una etapa controlada los archivos no usados (`js/05_sprites_data.js`, `js/05b_assets_data.js`, `js/presskit.js`, `assets/music/`, `test_write.txt`) y excluir `source_archives/` y `screenshots/` del paquete publicado.
- **Recomendación:** Aprobar **1)** antes del Prompt 04 para garantizar que toda prueba y publicación coincida con la raíz, y ejecutar **2)** solo cuando el autor dé luz verde explícita.
