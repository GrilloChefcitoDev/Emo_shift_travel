# EMO-SHIFT TRAVEL — Decisiones Pendientes del Autor (Post-Prompt 05)

**Fecha:** 2026-12-19  
**Regla:** Aquí figuran **únicamente** decisiones que todavía requieren confirmación explícita del autor. No se reabren decisiones ya confirmadas (`raíz = fuente de verdad`, `canon oficial = Tomás vivo en hospital / Nara espera noticias`, `CALMA` como 2.ª emoción, `Estrellas Corazón ★` con precios unificados, y `GP-01..GP-07` Opción A aprobadas en Prompts 02–04).

---

## 1. Decisiones abiertas que afectan a Prompt 07 (resolver primero)

### DP-01 — Minijuego QTE en el prólogo (`storyQte` en `js/16_cinematics.js`)
- **Contexto verificado:** `js/16_cinematics.js:457-476` mantiene una barra de sincronización (`SINCRONIZAR [E]`) durante el prólogo que otorga `+15 PTS DE MEMORIA` (aún con moneda antigua). Las guías de diseño (`02_BIBLIA_MAESTRA_GDD.md`, `VISION_DEL_JUEGO_v13.9.md`) recomiendan cinemáticas limpias sin interrupciones arcade.
- **Opciones:**
  - **Opción A (Recomendada):** **Retirar el QTE del prólogo** al reescribir `STORY_INTRO` en Prompt 07 para que la apertura en el hospital sea sobria, íntima y sin barras de tiempo.
  - **Opción B:** **Conservar el QTE como gesto interactivo sutil** (actualizando la recompensa a `+15 ★`) solo en el beat de reproducir la cinta.
- **Estado:** Pendiente de confirmación del autor antes de editar `js/16_cinematics.js` en Prompt 07.

---

## 2. Decisiones abiertas que afectan a Prompts 08–10 (antes de tocar niveles y arte)

### DP-02 — Coherencia de secretos `S1` y `S3` con el desbloqueo progresivo de Miedo
- **Contexto verificado:** `S1` (Habitación 0) y `S3` (Andén Negativo) se desbloquean al completar `L6` / 6 niveles (final del Capítulo 2, donde solo están disponibles **Ira** y **Calma**), pero sus mapas físicos en `js/05_levels.js` contienen `42` y `7` plataformas ocultas `H` (que requieren **Miedo**, desbloqueado en el Capítulo 3 / `L7`).
- **Opciones:**
  - **Opción A (Recomendada):** En **Prompt 08**, rediseñar `S1` y `S3` para que sean 100% superables con **Ira + Calma** (conservando su ancla en `L6`).
  - **Opción B:** Mover el desbloqueo de `S1` y `S3` al completar `L7` (cuando **Miedo** ya está activo), conservando las plataformas `H`.
- **Estado:** Pendiente de confirmación del autor antes de iniciar Prompt 08.

### DP-03 — Presencia de otros personajes del canon (Mamá y Tía Clara) en Prompt 09
- **Contexto verificado:** hoy solo `Recuerdo de Tomás` existe como NPC interactivo en niveles (`tile 'Q'`, `js/32_brother_npc.js`). Mamá y Tía Clara solo existen en el guion narrativo (`GUION_HISTORIA_COMPLETA.md`).
- **Opciones:**
  - **Opción A (Recomendada):** Mantener al **Recuerdo de Tomás** como único NPC jugable dentro del Andén Cero (ampliando sus apariciones a `L10, L13, L11, L20, L24`), y representar a **Mamá** y **Tía Clara** únicamente en las escenas marco del hospital (prólogo, recuerdos y epílogo), preservando la intimidad del mundo interior.
  - **Opción B:** Incorporar ecos breves o siluetas de recuerdo de Mamá en estaciones concretas (p. ej. `L15`/`L16`) además de Tomás.
- **Estado:** Pendiente de confirmación del autor antes de Prompt 09.

---

## 3. Decisiones abiertas que afectan a Prompts 10–12 (branding, limpieza y licencias)

### DP-04 — Marca "Clarity" en `index.html` y licencias de recursos de terceros *(heredada de `DEC-06`)*
- **Contexto verificado:** `index.html` muestra `assets/logos/logo-landscape.png` (`alt="Clarity Logo"`, L48–49) en el menú principal y `assets/logos/logo-256.png` (`alt="Clarity"`, L240–241) como marca de agua en cinemáticas, mientras los créditos solo indican **Grillo Studio · Jhon Didier Urbano Hernandez**. Además siguen sin registro completo los autores/licencias de algunos recursos externos de `itch.io`.
- **Pregunta concreta para el autor:**
  1. ¿**Clarity** es un sello propio que debe conservarse (y añadirse a créditos) o debe retirarse en Prompt 11?
  2. ¿Dispones de los enlaces/autores de los recursos de `itch.io` para cerrar el archivo de créditos/licencias en Prompt 10–12?
- **Estado:** Pendiente de respuesta directa del autor.

### DP-05 — Limpieza de archivos obsoletos y exclusión de no-runtime en `./build` *(heredada de `DEC-07` parte 2)*
- **Contexto verificado:** `./build` copia actualmente ~`7.8 MB` de archivos que el juego no carga en runtime (`assets/music/` con 2 MP3 duplicados de `assets/musica/` = `4.30 MB`, `assets/screenshots/`, `assets/promo/`, `assets/palettes/`, `assets/objects/`, `assets/sprites/`, `assets/icons/`, `assets/characters/`), además de 3 scripts no cargados (`js/05_sprites_data.js`, `js/05b_assets_data.js`, `js/presskit.js`) y `test_write.txt` en la raíz.
- **Opciones:**
  - **Opción A (Recomendada):** En Prompt 10/12, configurar `scripts/sync-build.mjs` para excluir de `./build` todo recurso no-runtime (reduciendo el peso publicado en GitHub Pages) y archivar/borrar en raíz únicamente los archivos obsoletos confirmados (`test_write.txt`, `assets/music/` duplicado, scripts sin carga), conservando intacto `EmoShiftTravel_v13.28.zip`.
  - **Opción B:** Solo excluirlos de `./build` sin borrar nada de la raíz.
- **Estado:** Pendiente de autorización explícita del autor antes de eliminar cualquier archivo.
