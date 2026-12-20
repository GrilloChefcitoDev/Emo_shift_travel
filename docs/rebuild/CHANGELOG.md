# CHANGELOG — RECONSTRUCCIÓN INTEGRAL DE EMO-SHIFT TRAVEL

## [Reconstrucción Integral — Fases 0 a 12] — 2026-12-20

### Narrativa, canon y decisiones (Fase 7)
- Unificado el **100 % del canon oficial (Sección 1)** en prólogo (`js/16_cinematics.js`), intros de niveles (`js/05_levels.js`), 30 recuerdos (`js/30_memory_cinematics.js`), 4 intros de jefes (`js/34_boss_intro_cinematics.js`) y diálogos NPC (`js/32_brother_npc.js`): Nara en coma tras ser atropellada, Tomás junto a su cama con auriculares y cinta original, El Andén Cero como umbral liminal.
- Creado `js/41_narrative_choices.js` con:
  - **3 interludios de hospital** (`L3`, `L6`, `L9`).
  - **2 decisiones narrativas** con impacto en diálogos posteriores y en el cierre (`L6` Don Aurelio, `L9` Lira).
  - **Umbral Final** tras `L12` con elección real entre **Final A (Regresar a la vida)**, **Final B (Permanecer en el umbral)** y **Final C Secreto (La Frecuencia Verdadera)**.
  - **Diario de Almas y Decisiones** accesible desde el Menú Principal.
- Convertidas las 11 paradas `'Q'` en **4 almas con voz e identidad visual propias**: Eco de Tomás, Don Aurelio, Lira y El Maquinista Silencioso.

### Arte pixel-art, mundo y personalización (Fase 2)
- Reemplazado por completo el aviso `"PRÓXIMAMENTE"` de `js/23_customize.js` por un **guardarropa funcional en vivo** con vista previa animada (`REPOSO/CORRER/SALTAR/DASH` × 4 emociones), compra y equipamiento persistente.
- Añadida recoloración pixel-exacta en caché y anclaje de gorros a la coronilla en `js/05c3_nara_png.js`.
- Eliminado el cuadrado opaco de los faroles (`js/09_world_art.js`), compactados los carteles guía y despejados los nichos de NPC (`applyP08LevelPolish` en `js/05_levels.js`).
- Añadido halo sutil de silueta en enemigos (`js/14_render.js`) para máxima legibilidad sobre fondos nocturnos.

### Combate, IA y nuevos enemigos (Fases 3–6)
- Añadidas **2 especies nuevas**: `centella` (atacante a distancia con proyectil cortable con dash de Ira) y `centinela` (élite de 3 HP con onda expansiva telegrafiada y recompensa `+20 ★`), distribuidas en niveles avanzados/alternos/secretos.
- Mejorada la IA modular y contrajuego emocional en `js/07_player.js` (`brasita` con telegrafía, `ferrus` con escudo frontal neutralizable por Calma, `farolin` con rebote potenciado + recarga de dash aéreo en Alegría, `hueso`/`voltio` frenados por Miedo).

### UI/UX, opciones y persistencia (Fases 8–9)
- Rediseñado el **Menú Principal** con fondo animado pixel-art (`#menuBgCanvas`), logo protagonista único (retirando logos Clarity duplicados), botón dinámico `CONTINUAR`, acceso directo a `MAPA DE CAMPAÑA`, `DIARIO Y ALMAS` y `BESTIARIO`.
- Añadida opción **Velocidad de texto** (`Lento / Normal / Rápido`) en `Opciones` (`js/21_options.js`, `js/16_cinematics.js`).
- Corregida la navegación por teclado y cierre `ESC` en Bestiario (`js/37_bestiary.js`, `js/18_input.js`) y Opciones.
- Actualizado guardado a **`SAVE_VERSION = 10`** (`js/06_game_state.js`) con migración sin pérdida desde versiones `v1`–`v9`.

### Documentación y publicación web (Fases 5, 11–12)
- Creada la suite completa de **18 documentos de producción** en `docs/rebuild/`.
- Preparado `vercel.json` para despliegue estático en Vercel (`./build`) y creado `scripts/package-itch.mjs` (`npm run package:itch`) para exportar y validar `dist/emo-shift-travel-itchio.zip`.
