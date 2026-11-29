# Informe — EMO-SHIFT TRAVEL v9.7

> > Estado vigente: v13.0. Este documento conserva su valor histórico; los cambios actuales están en [ACTUALIZACION_v13.0.md](docs/ACTUALIZACION_v13.0.md).

## 1. Problema corregido: animación idle/jump superpuesta

### Causa raíz
`rectVsLevel` usaba `p.y+p.h-1` (1px ARRIBA de los pies) como borde
inferior de colisión. Cuando el jugador estaba EXACTAMENTE sobre el
suelo (p.y+p.h == top de la tile del suelo), ese borde caía en la fila
del cuerpo, no en la del suelo → NO detectaba colisión → grounded=false
→ state='fall' (con vy=0.55 de la gravedad) → al siguiente frame
re-colisionaba → state='idle'. El estado alternaba entre 'idle' y 'fall'
cada 2 frames, causando que el sprite "titilara" entre idle y jump.

### Solución
Añadido un **ground sensor** en `updatePlayer` (07_player.js): después
de moveY, si el jugador NO está grounded, se comprueba si hay tile
sólido en la fila JUSTO DEBAJO de los pies (p.y+p.h). Si lo hay, se
marca grounded=true, vy=0 y se hace snap al suelo.

### Verificación
- Estado estable: `idle grounded=true vy=0` durante 5+ segundos ✓
- Walk estable: `run grounded=true` sin flicker ✓
- Jump→fall→idle: transición limpia al aterrizar ✓
- VLM confirmó: "no duplicated sprites, ghost images, or jump animations"

## 2. Paleta atmosférica (sin neón)

### Cambios
- **CSS** (`styles.css`): sustituidos los tonos saturados por:
  - Acento primario: dorado envejecido #C9A961 (antes lima #DFE05C)
  - Acento secundario: lavanda apagada #8E7CAE (antes malva #D8BADA)
  - Texto: marfil cálido #E8DDC4 (antes crema #FAE9E1)
  - Fondos: azul petróleo oscuro #0c1018 (antes #101116)
  - Ira: terracota #B5573A (antes naranja #EB5A2F)
  - Calma: verde salvia #5A8C7A (antes verde bosque #10422B)
  - Miedo: lavanda apagada #6E5A8E (antes vino #5D1034)
  - Alegría: dorado suave #C9A961 (antes lima #DFE05C)
- **EMOTION_INFO** (`01_config.js`): mismos colores aplicados al
  mundo (cielo, suelo, niebla, parallax, groundEdge).

## 3. Sombra del hermano — sprite procedural

### Implementación
- Nuevo módulo `05c5_shadow_brother.js` con sprite pixel-art procedural.
- Canvas 36×44, baseline 42. Colores: azul petróleo oscuro #1F2A38,
  contorno #0E1520, bufanda morada #5A4A7A, ojos marfil #E8DDC4.
- Animaciones: appear (fade-in + aura), idle (respiración sutil),
  walk (pasos), vanish (fade-out + partículas).
- Función global `drawShadowBrother(ctx, x, y, anim, frame, facing, alpha, scale, fx)`.

## 4. Cinemáticas de recuerdos

### Sistema
- Nuevo módulo `30_memory_cinematics.js`.
- Catálogo `MEMORIES_BY_LEVEL` con 16 entradas (L1-L16), cada una con:
  title, character (nara/shadow/jefe), bg, emotion, text, duration.
- Se activa al completar un nivel CON TODOS los fragmentos
  (`Game.fragmentsCollected >= Game.fragmentsTotal`).
- NO se reactiva si el recuerdo ya está desbloqueado
  (`Game.unlockedMemories[levelKey]`).
- Se puede saltar con ESPACIO/ENTER/ESC.
- Duración: 600-800 frames (10-13s).
- Estructura: fade-in (1s) → escena con personaje + partículas
  doradas → texto del recuerdo → fade-out.
- HUD oculto durante la cinemática.

### Persistencia
- `Game.unlockedMemories` añadido al blob de guardado (SAVE_VERSION=4).
- Validación al cargar. Migración legacy automática.

### Integración con completeLevel
- En `15_level_manager.js`, `completeLevel()` ahora comprueba:
  `allFrags && !memoryAlreadyUnlocked` → si true, lanza la cinemática
  antes de ir a showLevelSelect. Si false, comportamiento habitual.

## 5. Tabla de recuerdos por nivel

| Nivel | Título | Personaje | Frase |
|---|---|---|---|
| L1 | ANDÉN CERO | shadow | "No recordaba su voz. Pero nunca había olvidado cómo me esperaba." |
| L2 | VÍAS OLVIDADAS | nara | "Aquel día no perdimos el camino. Dejamos de caminar juntos." |
| L3 | ECO MENOR | eco_menor | "La primera vez que oí su silencio, supe que algo se había roto para siempre." |
| L4 | ESTACIÓN MAREA | nara | "Aprendí a flotar sobre lo que me hundía. Pero no era lo mismo sin él." |
| L5 | CAVERNAS REFLECTANTES | nara | "Cada reflejo era una versión de mí que todavía lo buscaba." |
| L6 | GUARDIÁN DEL SILENCIO | guardian | "El silencio no era vacío. Era lo que él no se atrevía a decirme." |
| L7 | VOLTAJE NOCTURNO | nara | "Lo oculto se revela solo cuando dejas de temer mirarlo." |
| L8 | PASILLO INVERSO | shadow | "Caminé en sentido contrario por mucho tiempo. Y él esperaba al final." |
| L9 | ESPEJO ROTO | espejo | "No todo lo que se rompe desaparece. A veces solo está esperando ser visto." |
| L10 | BRISA ALTA | nara | "Por primera vez, el recuerdo no dolía igual." |
| L11 | JARDINES COLGANTES | nara | "Había cosas que crecí sin ver, colgadas donde él las dejó para mí." |
| L12 | LA VOZ ORIGINAL | voz | "Al final, su voz y la mía eran la misma melodía, rota y reconstruida." |
| L13 | ESTACIÓN ESPEJO | nara | "Cada puerta exige una llave distinta. Pero yo era todas las llaves." |
| L14 | VÍA DEL CIELO | nara | "Confío en el viento. No porque me lleve a él, sino porque me lleva." |
| L15 | DEPÓSITO DE AGUA | shadow | "El agua que dormía aquí guardaba algo que él no quiso olvidar." |
| L16 | JARDINES COLGANTES | shadow | "Bajo el viento escondió plataformas. Solo el miedo me las reveló." |

## 6. Pruebas realizadas

### Animaciones
- ✅ Idle estable durante 5s (state='idle grounded=true' consistente)
- ✅ Walk/run estable sin flicker
- ✅ Jump→fall→idle al aterrizar (transición limpia)
- ✅ VLM: "no duplicated sprites, ghost images, or jump animations"

### Recuerdos
- ✅ completeLevel con todos los fragmentos → state='memoryCinematic'
- ✅ Cinematic visible (personaje + texto + atmósfera oscura)
- ✅ ESC salta la cinemática → state='menu' + levelSelect visible
- ✅ Recuerdo registrado: Game.unlockedMemories[levelKey]=true
- ✅ No se reactiva si ya desbloqueado
- ✅ Vuelve a selección de niveles

### Paleta
- ✅ CSS actualizado con tonos atmosféricos
- ✅ EMOTION_INFO actualizado

### Sintaxis
- ✅ Todos los JS pasan `node --check`

## 7. Archivos nuevos y modificados

### Nuevos
- `js/05c5_shadow_brother.js` — sprite procedural de la Sombra
- `js/30_memory_cinematics.js` — sistema de cinemáticas de recuerdos
- `informe_v9.7.md` — este informe

### Modificados
- `js/07_player.js` — ground sensor fix (idle/jump overlap)
- `js/01_config.js` — EMOTION_INFO con paleta atmosférica
- `js/06_game_state.js` — Game.unlockedMemories, SAVE_VERSION=4
- `js/14_render.js` — drawMemoryCinematic en render(), P2 aro visual
- `js/15_level_manager.js` — completeLevel lanza cinemática de recuerdo
- `js/18_input.js` — skip memory cinematic con ESPACIO/ENTER/ESC
- `js/19_game_loop.js` — fixedUpdate maneja state='memoryCinematic'
- `css/styles.css` — paleta atmosférica + #memoryCinematic transparente
- `index.html` — overlay #memoryCinematic + scripts 05c5 y 30

## 8. Pendientes

- Renovación visual completa de las cinemáticas EXISTENTES (intro,
  finales): no se han modificado en esta iteracción.
- Sprites dedicados para cada jefe en las cinemáticas de recuerdo
  (actualmente usan un placeholder circular).
- Mejora de IA de enemigos: no se ha modificado en esta versión.

## Nota de vigencia · 27-10-2026

Este documento mantiene su registro histórico. La versión vigente es v12.9: consulta [docs/ACTUALIZACION_v12.9.md](docs/ACTUALIZACION_v12.9.md) y el [guion de historia](docs/GUION_HISTORIA_COMPLETA.md) para el contenido actual.



