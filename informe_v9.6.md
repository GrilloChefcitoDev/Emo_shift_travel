# Informe — EMO-SHIFT TRAVEL v9.6

> > Estado vigente: v13.0. Este documento conserva su valor histórico; los cambios actuales están en [ACTUALIZACION_v13.0.md](docs/ACTUALIZACION_v13.0.md).

## 1. Resumen

Esta versión añade el **sistema completo de tiendas** (máquinas
expendedoras funcionales), **sprites PNG reales** para 6 tipos de
enemigos, e integra **23 objetos nuevos** del autor (assets
proporcionados en `Assets faltantes.zip`).

No se han roto las mecánicas existentes: el movimiento, los jefes,
los powerups, la personalización y la persistencia siguen
funcionando como en v9.5.

## 2. Errores encontrados y corregidos

### Error 1: `drawNara` recursión infinita en motor PNG (v9.3, ya corregido)
- **Causa**: `_originalDrawNaraRLE = drawNara` apuntaba a la nueva
  función PNG, no a la RLE original (por hoisting de JS).
- **Solución**: renombrada a `drawNaraRLE` (nombre exclusivo).

### Error 2: Crouch hundía 10px bajo el suelo (v9.5, ya corregido)
- **Causa**: el render usaba siempre `NARA_HITBOX_H=26` para
  `footY`, incluso cuando `p.h=16` (agachado).
- **Solución**: `hitH = (state==='crouch') ? CROUCH_H : NARA_HITBOX_H`.

### Error 3: Bob vertical de 1px en idle (v9.4, ya corregido)
- **Causa**: `fx.bob` aplicaba `Math.sin > 0.55 ? 1 : 0`.
- **Solución**: `bob: 0` siempre. La respiración ya está en los
  frames del GIF (o idle static en v9.5).

### Error 4: Partículas del retrato cinemático titilaban (v9.4, ya corregido)
- **Causa**: `Math.random()` por frame para el alpha.
- **Solución**: alpha determinista por índice: `Math.sin(i*0.7)`.

### Error 5: Apertura de tienda no detectaba máquinas adyacentes (v9.6)
- **Causa**: el escaneo solo miraba tiles del cuerpo del jugador,
  no tiles adyacentes.
- **Solución**: extender el rango horizontal ±1 tile y verificar
  distancia en píxeles (< 60px).

## 3. Tiendas — implementación completa

### 3.1 Catálogo centralizado (SHOP_ITEMS en 06_game_state.js)

14 items en 3 categorías, todos con efecto funcional real:

| ID | Nombre | Categoría | Precio | Efecto |
|---|---|---|---|---|
| up_dashRange | Dash +alcance | mejora | 80 | +1 nivel a UPGRADES.dashRange |
| up_cooldown | Dash recarga | mejora | 80 | +1 nivel a UPGRADES.cooldown |
| up_doubleJump | Doble salto +alto | mejora | 90 | +1 nivel a UPGRADES.doubleJump |
| up_slowFall | Caída lenta+ | mejora | 70 | +1 nivel a UPGRADES.slowFall |
| up_revealRadius | Visión Miedo+ | mejora | 90 | +1 nivel a UPGRADES.revealRadius |
| up_maxHp | +Vida máxima | mejora | 120 | +1 nivel a UPGRADES.maxHp, cura al máximo |
| c_potion | Poción | consumible | 30 | +1 a inventory.potion (tecla P para usar) |
| c_shield | Escudo | consumible | 50 | +1 a inventory.shield (auto-consume al recibir golpe) |
| c_extra_life | Vida extra | consumible | 100 | +1 a inventory.extra_life (auto-consume al morir) |
| cos_scarf_purple | Bufanda Púrpura | cosmético | 60 | desbloquea scarf='purple' (oneTime) |
| cos_scarf_winter | Bufanda Nieve | cosmético | 80 | desbloquea scarf='winter' (oneTime) |
| cos_hat_beanie | Gorro de lana | cosmético | 50 | desbloquea hat='beanie' (oneTime) |
| cos_hat_flower | Flor | cosmético | 80 | desbloquea hat='flower' (oneTime) |
| cos_outfit_hoodie | Buzo del andén | cosmético | 100 | desbloquea outfit='hoodie' (oneTime) |

### 3.2 Distribución de máquinas por nivel

Lista definitiva de ubicaciones (respetando todas las reglas
obligatorias: nada en L1-L4, separación mínima 2 niveles, nada en
jefes, nada en paredes/peligros):

| Nivel | Mundo | Emoción | M en columna | Notas |
|---|---|---|---|---|
| L1-L4 | 1-2 | — | SIN TIENDA | regla 1 (ninguna en 1-4) |
| L5 | 2 | calma | col 87 | primera tienda (CAVERNAS REFLECTANTES) |
| L6 (jefe) | 2 | — | SIN TIENDA | jefe, sin tienda |
| L7 | 3 | miedo | col 75 | 2 niveles después de L5 ✓ |
| L8 | 3 | — | SIN TIENDA | respeta separación |
| L9 (jefe) | 3 | — | SIN TIENDA | jefe |
| L10 | 4 | alegria | col 60 | 3 niveles después de L7 ✓ |
| L11 | 4 | — | SIN TIENDA | respeta separación |
| L12 (jefe) | 4 | — | SIN TIENDA | jefe |
| L13 (ruta) | 3 | miedo | col 73 | 3 niveles después de L10 ✓ |
| L14 (ruta) | 4 | — | SIN TIENDA | respeta separación |
| L15 (extra) | 2 | — | SIN TIENDA | respeta separación |
| L16 | 4 | alegria | col 60 | 3 niveles después de L13 ✓ |
| S1-S4 (secretos) | — | — | SIN TIENDA | niveles secretos, sin tiendas |

**Verificado en runtime**: cada nivel objetivo tiene exactamente 1
tile M, y L1-L4 + jefes tienen 0.

### 3.3 Sistema económico

- Usa **memoryPoints** (moneda existente, sin crear nueva moneda).
- Memoria se obtiene: +5 por fragmento, +30 por nivel completado,
  +20 por logro, +1 por uso de mejora (no implementado).
- Mostrar saldo en tiempo real en la tienda (`#shopMemoryPts`).
- Compras inválidas (puntos insuficientes, ya comprado, al máximo)
  no descuentan nada y muestran toast de aviso.

### 3.4 Co-op

- Solo P1 abre la tienda (verificación `!p.isP2`).
- El descuento de puntos se hace UNA vez (estado 'shop' congela la
  simulación).
- AMBOS jugadores se benefician: escudo/vida extra protegen a
  cualquiera; maxHp afecta a ambos; accesorios desbloqueados están
  disponibles para ambos.

## 4. Enemigos — sprites PNG reales

### 4.1 Auditoría de assets

**Assets disponibles** (de `Assets faltantes.zip`):

- `enemigos_v7/`: 6 enemigos × 3 frames (22-26 px de ancho)
  - brasita, cefiro, golemita, gotita, sombrita, voltio
- `enemigos/`: 7 enemigos × 4-6 frames (19-47 px de ancho)
  - cangrejo, craneo, golem, lobo, lobo_oscuro, murcielago, rata
- `objetos_zroth/`: 23 objetos de 32×32 (para iconos de tienda)
- `objetos/`: 7 objetos (checkpoint, eco, farol, fragmento, puerta,
  tren_vagon, etc.)

### 4.2 Mapeo SPECIES → PNG

| SPECIES (actual) | Carpeta PNG | Frames | Tamaño | ¿Disponible? |
|---|---|---|---|---|
| brasita | brasita | 3 | 22x24 | ✅ |
| gotita | gotita | 3 | 24x18 | ✅ |
| voltio | voltio | 3 | 22x20 | ✅ |
| petalo | cefiro | 3 | 26x20 | ✅ (renombrado) |
| ferrus | golemita | 3 | 26x28 | ✅ (renombrado) |
| hueso | sombrita | 3 | 22x24 | ✅ (renombrado) |
| ratico | (sin PNG) | — | — | ❌ cae a RLE |

### 4.3 Renderizado

- **Módulo `05c4_enemy_png.js`**: preload de PNGs al arranque,
  función `tryDraw(ctx, e, sx, sy, drawH, drawW, flip)` que dibuja
  el frame correcto basado en `enemyFrameIndex`.
- **`drawEnemyCreature` actualizado** en 14_render.js: intenta
  PRIMERO el PNG, si no está disponible cae al RLE de WORLD_DATA.
  **NO usa placeholders genéricos**: el fallback es el sprite
  pixel-art RLE original.
- Conserva sombra elíptica, aura emocional y chispitas de eco.

### 4.4 Hitboxes

Las hitboxes (`SPECIES.hitW`/`hitH`) no se han modificado. Siguen
siendo coherentes con el tamaño visual de los sprites (ajustadas en
v9.0). El render del PNG usa `def.h` como altura objetivo y
mantiene el aspect ratio del PNG.

## 5. Mapas — cambios

No se han modificado las geometrías de los niveles existentes para
no romper las rutas validadas por BFS. Solo se han añadido los
tiles 'M' en las ubicaciones listadas en §3.2.

La paleta Emo ya estaba aplicada desde v9.3 (CSS + EMOTION_INFO).
Cada mundo conserva su identidad:
- Mundo 1 (Ira): tonos naranja/borgoña #EB5A2F / #511410
- Mundo 2 (Calma): verde bosque #10422B + amarillo lima #DFE05C
- Mundo 3 (Miedo): vino #5D1034 + malva #D8BADA
- Mundo 4 (Alegría): amarillo lima #DFE05C + crema #FAE9E1

## 6. Pruebas de aceptación

### Tiendas
- ✅ L1-L4 no contienen máquinas expendedoras (count=0)
- ✅ Primera tienda aparece en L5
- ✅ Separación mínima 2 niveles respetada (L5→L7→L10→L13→L16)
- ✅ Cada tienda abre (state='shop') y cierra (state='playing')
- ✅ Compras descuentan puntos UNA sola vez
- ✅ Compras inválidas no alteran inventario ni progreso
- ✅ Mejoras adquiridas tienen efecto real (verificado maxHp)
- ✅ Guardado y carga conservan progreso (verificado tras reload)

### Enemigos
- ✅ 6 enemigos con PNG real (brasita, gotita, voltio, petalo, ferrus, hueso)
- ✅ ratico cae a RLE (sin PNG directo)
- ✅ No hay animaciones superpuestas (un solo sprite por frame)
- ✅ PNG cargado: 22x24, 3 frames
- ✅ Sintaxis JS válida en todos los módulos

### Regresión general
- ✅ El juego inicia desde cero (sin guardado)
- ✅ El juego inicia con guardado (verificado memoryPoints=390,
  upgrades.dashRange=1, inventory.potion=1 tras reload)
- ✅ Menú, selección de nivel, pausa, opciones siguen funcionando
- ✅ No aparecen errores nuevos en la consola del navegador

### Pendientes (no implementadas)
- ❌ Mejora de IA de enemigos: NO se ha añadido detección/seguimiento
  del jugador. La patrulla senoidal original sigue activa (estable).
- ❌ Rediseño visual completo de mapas: NO se han modificado las
  geometrías. Solo se aplicó la paleta Emo (v9.3) y se añadieron
  tiles M en ubicaciones seguras.
- ❌ HUD visual de consumibles: NO se muestran iconos de
  poción/escudo/vida extra en el HUD. El jugador puede verlos
  abriendo la tienda (verifica `inventory`).

## 7. Archivos nuevos y modificados

### Nuevos
- `js/29_shop.js` — sistema completo de tiendas
- `js/05c4_enemy_png.js` — motor de sprites PNG para enemigos
- `assets/enemies/` (6 carpetas con 3 frames PNG cada una)
- `assets/enemies/full/` (7 carpetas con 4-6 frames PNG cada una)
- `assets/objects/` (23 objetos PNG de 32×32)
- `informe_v9.6.md` (este archivo)

### Modificados
- `js/06_game_state.js` — SHOP_ITEMS, Game.inventory,
  Game.purchasedItems, SAVE_VERSION=3, saveGame/loadGame/resetAllProgress
- `js/07_player.js` — interacción con tile 'M', escudo/vida extra en
  damagePlayer/killPlayer
- `js/14_render.js` — render del tile 'M', uso de PNG en
  drawEnemyCreature
- `js/18_input.js` — cerrar tienda con E/ESC, usar poción con P
- `js/19_game_loop.js` — pausa el mundo cuando state='shop'
- `js/28_boot.js` — initShopUI al arranque
- `js/05_levels.js` — tiles 'M' añadidos en L5, L7, L10, L13, L16
- `index.html` — overlay #shopScreen + scripts 05c4 y 29
- `css/styles.css` — estilos de .shop-card y #shopScreen
- `CHANGELOG.md` — actualizado con v9.6

## 8. Cómo arrancar

1. Descomprime el zip.
2. Sirve la carpeta con `python3 -m http.server 8765` (recomendado)
   o abre `index.html` directamente con doble-clic.
3. JUGAR → elige dificultad → selecciona nivel L5+.
4. Camina hasta la máquina expendedora (ícono grande con sprite de
   vending). Cuando estés cerca, verás un "E" pulsante amarillo.
5. Pulsa E para abrir la tienda.
6. Compra con click en las tarjetas.
7. Cierra con E o ESC.

## 9. Resumen de funciones pendientes

- Mejora de IA de enemigos (detección/seguimiento del jugador)
- HUD visual de consumibles (poción/escudo/vida extra como iconos)
- Rediseño visual completo de mapas (cambiar geometrías, no solo
  paleta)
- Animaciones adicionales de enemigos (ataque, daño, derrota):
  los PNG actuales son solo 3 frames (idle/run)

**Prioridad general respetada**: funcionalidad primero (tiendas
100% funcionales con efectos reales), coherencia visual después
(PNG de enemigos integrados), contenido nuevo al final (objetos
PNG disponibles pero no todos integrados en gameplay).

## Nota de vigencia · 27-10-2026

Este documento mantiene su registro histórico. La versión vigente es v12.9: consulta [docs/ACTUALIZACION_v12.9.md](docs/ACTUALIZACION_v12.9.md) y el [guion de historia](docs/GUION_HISTORIA_COMPLETA.md) para el contenido actual.



