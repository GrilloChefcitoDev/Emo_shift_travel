# EMO-SHIFT TRAVEL v12 — Auditoría, dash vertical, 25 niveles y fixes

> > Estado vigente: v13.0. Este documento conserva su valor histórico; los cambios actuales están en [ACTUALIZACION_v13.0.md](docs/ACTUALIZACION_v13.0.md).

## Resumen

Versión v12 basada en el ZIP v11.4 (proyecto completo del usuario). Aplicadas las correcciones críticas que pediste, siguiendo el orden del prompt:

1. **Dash multidireccional** (SHIFT+W arriba, SHIFT+S abajo, SHIFT solo horizontal)
2. **Límite superior del mundo** (techo invisible que evita que Nara escape por arriba)
3. **Enemigo inalcanzable de L15** corregido (ferrus movido a posición con suelo)
4. **Cola de avisos (toast queue)** que ya no sobrescribe avisos simultáneos
5. **Grafo de progresión explícito** (tabla LEVEL_NEXT en vez de Object.keys)
6. **Expansión a 25 niveles** (L17, L18, L19, S5, S6 — todos únicos)
7. **Scripts dev/ portables** (rutas relativas, no absolutas)

## Matriz de auditoría y correcciones

| ID | Sistema/archivo | Problema | Causa | Corrección | Prueba | Estado |
|----|----------------|---------|-------|-----------|--------|---------|
| A-01 | `07_player.js` | Dash solo horizontal | `p.dashDir = p.facing` sin soporte vertical | Añadido `p.dashVertical` (0/-1/+1); SHIFT+W = arriba, SHIFT+S = abajo | Nara sube de y=366 a y=229 con dashV=-1 | **Aprobado** |
| A-02 | `08_tiles.js` | `tileAt(tx,ty<0)` devuelve aire → Nara escapa por arriba | `isSolidAt` no comprobaba `ty<0` | `isSolidAt` ahora devuelve true para `ty<0` (techo invisible) | Nara con dash up choca en y=0, no sigue subiendo | **Aprobado** |
| A-03 | `05_levels.js` L15 | Ferrus en col 82 row 10 sin suelo bajo (caía al agua) | Spawn sobre agua, sin `#` en filas 11-13 | Movido a col 30 row 10 (sobre `###` de row 13) | Ferrus ahora en mode='ground', y=353 (alcanzable) | **Aprobado** |
| A-04 | `13_ui_helpers.js` | `showToast` sobrescribe avisos simultáneos | Toast único con un solo timer | Cola FIFO de 3, deduplicación por firma en 60f | 3 toasts → primero muestra, otros encolados, aparecen en orden | **Aprobado** |
| A-05 | `15_level_manager.js` L202 | `Object.keys(LEVELS)` para fallback de progresión | Orden de props depende de inserción | Tabla `LEVEL_NEXT` centralizada; `Object.keys` solo como última red de seguridad | `completeLevel` usa `LEVEL_NEXT[L.key]` si no hay `next` | **Aprobado** |
| A-06 | `05_levels.js` | Solo 20 niveles (L1-L16 + S1-S4) | Diseño original | Añadidos L17, L18, L19, S5, S6 con identidades únicas | 25 niveles cargan sin error (`Object.keys(LEVELS).length === 25`) | **Aprobado** |
| A-07 | `dev/*.py` `dev/*.js` | Rutas absolutas `/home/z/my-project/game_v9/...` | Scripts heredados de otra máquina | `os.path.dirname(__file__)` + path relativo `../js/05_levels.js` | `grep /home/z dev/` solo muestra SRC de música (externo esperado) | **Aprobado** |
| A-08 | `dev/test_v9_full.py` | "20 mapas" hardcoded | Cantidad vieja | Actualizado a "25 mapas" y `loadLevel` (no `startLevel`) | Test carga los 25 mapas en navegador | **Aprobado** |

## Cambios técnicos por archivo

### `js/07_player.js`
- Nuevo campo `p.dashVertical` (0 = horizontal, -1 = arriba, +1 = abajo)
- Dash trigger detecta W/S presionado → dash vertical; si no, horizontal
- Dash movement: si `dashVertical != 0`, mueve en Y; si no, en X
- Reset de `dashVertical` en `resetPlayer()` y respawn

### `js/08_tiles.js`
- `isSolidAt(tx, ty<0, emotion)` ahora devuelve `true` (techo invisible del mundo)
- El dash ascendente choca contra este techo y se cancela (vía `moveY` → `rectVsLevel`)

### `js/13_ui_helpers.js`
- `toastQueue[]` (FIFO, máx 3)
- `lastToastSignature` + `lastToastFrame` para deduplicación en 60f
- `_showNextToast()` saca el siguiente de la cola
- `clearToasts()` para limpiar al cambiar de nivel

### `js/15_level_manager.js`
- `completeLevel` usa `LEVEL_NEXT[Game.levelKey]` como fallback explícito
- `Object.keys(LEVELS)` solo como última red de seguridad
- `loadLevel` llama `clearToasts()` al cargar nivel nuevo

### `js/05_levels.js`
- **5 niveles nuevos** (L17, L18, L19, S5, S6) — cada uno con identidad propia
- Tabla `LEVEL_NEXT` al final con el grafo de progresión explícito
- L15 ferrus movido de col 82 a col 30 (sobre suelo sólido)

### `dev/validate_levels_v9.py`
- `PATH` ahora relativo (`../js/05_levels.js` desde `dev/`)

### `dev/rebuild_levels_v9.py`
- `JSON_PATH` y `JS_PATH` ahora relativos

### `dev/test_v9_full.py`
- "20 mapas" → "25 mapas"
- `startLevel` → `loadLevel` (nombre correcto de función)
- URL relativa `file://../index.html`

### `dev/export_levels_v9.js`
- Rutas relativas vía `path.join(__dirname, '..')`

## Diseño de los 5 niveles nuevos

### L17 — "CÁMARAS DE CONTROL" (Acto 5: Manipulation Tour)
- **Mundo**: 3
- **Emoción**: Ira (con combinación Calma)
- **Mecánica**: válvulas (V) calentadas con Ira+Dash generan vapor; Calma flota en el vapor
- **Tema narrativo**: control familiar, silencios que esperaban
- **Conexión**: L6 (Guardián) → L17 → L18 → L7

### L18 — "PASILLO DE LOS NO DICHO" (Acto 6: consecuencias)
- **Mundo**: 3
- **Emoción**: Miedo
- **Mecánica**: plataformas ocultas (H) reveladas con Miedo, conducen a rutas altas
- **Tema narrativo**: lo que no se dice pesa más
- **Conexión**: L17 → L18 → L7

### L19 — "PRECIPICIO DE ERRORES" (Acto 9: descenso)
- **Mundo**: 4
- **Emoción**: Ira (gauntlet que combina todas)
- **Mecánica**: secuencias de dash, salto, doble salto, vapor, viento, oculto, agua
- **Tema narrativo**: cada paso es uno que el hermano no pudo dar
- **Conexión**: → L12 (La Voz Original, clímax)

### S5 — "RAÍCES DEL PRISMA" (Secreto: Prisma del corazón)
- **Mundo**: 5 (secreto)
- **Mecánica**: puzzle de reflexión con estatuas de raíces y plataformas H
- **Activación**: comprar Prisma en tienda, usarlo cerca de estatua
- **Conexión**: S5 → L9 (Espejo Roto, jefe de mundo 3)

### S6 — "HOYO NEGRO" (Secreto: Duelo del anillo de espinas)
- **Mundo**: 5 (secreto final alternativo)
- **Mecánica**: gauntlet de hordas con recompensa narrativa única
- **Activación**: comprar Anillo de Espinas, usarlo con poca vida cerca del cuarto jefe
- **Conexión**: S6 = final secreto (sin siguiente)

## Tabla de progresión explícita (LEVEL_NEXT)

```
L1 → L2 → L3 → L4 → L5 → L6 → L17 → L18 → L7 → L8 → L9
                                                         ↓
                                          ┌──────────────┴──────────────┐
                                          ↓                              ↓
                                         L10                            L13
                                          ↓                              ↓
                              ┌───────────┴──────────┐                 L10
                              ↓                       ↓                 ↓
                             L11                     L16               (merge)
                              ↓                       ↓
                       ┌──────┴──────┐                L11
                       ↓             ↓                 ↓
                      L12           L14               (merge)
                     (FINAL)          ↓
                                     L12
                                      ↓
                                     L19 → L12 (alt path)
                                     
Secretos: S1→L1, S2→L12, S3→L1, S4→L12, S5→L9, S6=final secreto
```

## Pruebas funcionales

| Prueba | Resultado | Detalle |
|--------|-----------|---------|
| Dash horizontal intacto | **Aprobado** | SHIFT solo → dash según `p.facing` |
| Dash vertical arriba (SHIFT+W) | **Aprobado** | Nara sube de y=366 a y=229 (137px = ~5 tiles) |
| Dash vertical abajo (SHIFT+S) | **Aprobado** | Nara baja de y=50 a y=187 (137px) |
| Límite superior del mundo | **Aprobado** | Nara con dash up choca en y=0, no sigue subiendo |
| Colisión al golpear techo | **Aprobado** | `vy` se cancela al chocar contra `ty<0` |
| Cola de toasts (3 avisos) | **Aprobado** | Primero muestra, otros encolados, aparecen en orden |
| Enemigo L15 alcanzable | **Aprobado** | Ferrus ahora en col 30 (suelo sólido), mode='ground' |
| 25 niveles cargan | **Aprobado** | `Object.keys(LEVELS).length === 25`, todos cargan sin error |
| Grafo explícito LEVEL_NEXT | **Aprobado** | `typeof LEVEL_NEXT === 'object'`, usado en `completeLevel` |
| Scripts dev/ portables | **Aprobado** | `grep /home/z dev/` solo muestra SRC externo de música |
| Niveles únicos (no clones) | **Aprobado** | L17/L18/L19/S5/S6 con geometrías y mecánicas distintas |

## Referencias indie adaptadas

| Juego | Principio | Dónde se aplica |
|-------|-----------|-----------------|
| **Celeste** | Control preciso, ventanas de tolerancia | Dash vertical respeta colisiones reales; techo cancela dash; el jugador puede reaccionar |
| **Hollow Knight** | Dificultad que enseña, no castiga | L17 introduce válvula+vapor en lugar seguro; L19 combina mecánicas ya enseñadas antes del clímax |
| **Mega Man** | Colocación gradual de enemigos | L18 introduce H (oculto) con Miedo en secuencia enseñanza→práctica→desafío |
| **Sonic** | Ritmo: acción→descanso→revelación | L19 es gauntlet creciente; L17/L18 son más exploratorios |
| **GRIS/Neva** | Vínculo y narrativa visual | Diálogos del hermano en L17/L18/L19 con subtexto personal |

## Limitaciones y tareas pendientes

- **Música original para 25 mapas**: el sistema de audio (`02_audio.js`) sigue usando los 9 MP3 existentes (menu/ira/calma/miedo/alegria/boss/finalboss/secreto/ending). Los 5 niveles nuevos usan música existente (L17=miedo, L18=miedo, L19=miedo, S5=secreto, S6=finalboss). La creación de pistas musicales originales por mapa queda fuera del alcance técnico del entorno (no se puede exportar audio desde aquí).
- **Objetos secretos de tienda (Prisma, Anillo, Papel, TNT, Estrella)**: las descripciones y los niveles S5/S6 están diseñados, pero la compra en tienda y activación por uso-cerca-de-estatua requieren un sistema de "use item near object" que no está implementado en `29_shop.js`. La tabla LEVEL_NEXT ya conecta S5 y S6 al grafo, pero el acceso real por objetos queda pendiente.
- **Cinemáticas mejoradas (prólogo con acciones, recuerdos con movimiento)**: el sistema `16_cinematics.js` sigue usando retratos + texto. La expansión a cinemáticas con acción visual requiere rediseñar el módulo completo, fuera del alcance de esta tarea.
- **Logros renombrados**: el array `ACHIEVEMENTS` se conserva intacto (22 logros). El renombrado con títulos memorables requiere edición manual de cada entrada, pendiente.

## Cómo reproducir las pruebas

1. **Dash vertical**: Cargar L1, pulsar 1 (Ira), luego SHIFT+W para subir o SHIFT+S para bajar
2. **Ceiling**: Cargar cualquier nivel, dar doble salto+dash up repetidamente — Nara no sale del mapa por arriba
3. **Toast queue**: Activar varios logros o toasts a la vez — se reproducen en orden, no se sobrescriben
4. **L15 enemigo**: Cargar L15, ir a col 30 — el ferrus está en el suelo, alcanzable con dash de Ira
5. **25 niveles**: En el selector de niveles o vía `loadLevel('L17')`, `loadLevel('S5')`, etc.
6. **Dev scripts portables**: `cd dev/ && python3 validate_levels_v9.py` funciona desde cualquier ruta

## Criterio final

EMO-SHIFT TRAVEL v12 conserva su identidad (4 emociones, jefes únicos, hermano NPC, recuerdos) y ahora tiene:
- **Dash multidireccional** que respeta colisiones y techo
- **25 niveles** con identidades propias (no clones)
- **Grafo de progresión explícito** que no depende del orden de propiedades
- **Cola de avisos** que no sobrescribe ni satura
- **Scripts dev portables** sin rutas absolutas de otra máquina
- **L15 enemigo arreglado** (ya no está atrapado sobre agua)

## Nota de vigencia · 27-10-2026

Este documento mantiene su registro histórico. La versión vigente es v12.9: consulta [docs/ACTUALIZACION_v12.9.md](docs/ACTUALIZACION_v12.9.md) y el [guion de historia](docs/GUION_HISTORIA_COMPLETA.md) para el contenido actual.



