# ANÁLISIS DE CAUSA RAÍZ — BUG DEL AGUA + CALMA (2ª HABILIDAD)

## 1. Síntomas reportados y reproducidos con mediciones
Al tocar tiles de agua (`'W'`) en niveles como `L4` (Estación Marea) con **Calma** (2ª habilidad, tecla `2`):
1. **Caída severa de fluidez / FPS percibidos:** de `60 Hz` en tierra seca a **`31–35 Hz` efectivos** (43–49 % de los ticks de simulación congelados).
2. **Animaciones de flotar y caminar bugueadas:** `36–40` cambios bruscos de estado (`idle/run ↔ fall`) y `36–39` flips de `p.grounded` cada 2 segundos.
3. **Aumento del costo por frame (`avgMs`):** de `14.18 ms` en tierra a `17.57–19.45 ms` en agua.

## 2. Causas raíz verificadas en el código

### Causa raíz 1 (CRÍTICA — congelamiento infinito de `hitStop` y oscilación de `grounded`):
En `js/07_player.js`:
1. Las coordenadas de tiles `ptx0, ptx1, pty0, pty1` se calculaban en las **líneas 480–481 ANTES de ejecutar `moveX()` y `moveY()`** (líneas 512–513).
2. Porque `'W'` NO es sólido en `isSolidAt()` (`js/08_tiles.js` L39–55), en el **Frame N** cuando Calma ajusta `p.y = ty * CFG.TILE - p.h` (borde exacto superior del agua) y `p.grounded = true`:
   - En el **Frame N+1**, a la línea 481 `p.y + p.h - 1` vale `ty * 28 - 1` → fila `ty - 1` (**aire sobre el agua**).
   - Luego `moveY()` aplica gravedad (`+0.18 px`), metiendo los pies dentro de `'W'`, **pero el bucle de agua (L619) sigue recorriendo los `pty0..pty1` viejos (hasta `ty - 1`)**, por lo que **NO detecta ningún tile `'W'`**.
   - El Frame N+1 termina con **`p.grounded = false`** y `p.state = 'fall'`.
3. En el **Frame N+2**, `wasGrounded` es `false`, `pty1` por fin incluye `'W'`, la línea 623 vuelve a subir `p.y` a la superficie y la **línea 625 (`if (!wasGrounded && !_waterLandedThisFrame)`) dispara `triggerHitStop(3)`** congelando `fixedUpdate()` durante **3 frames completos (50 ms)** en bucle infinito cada 2 ticks!

### Causa raíz 2 (ALTA — falta de máquina de estados de agua + amortiguación multiplicada por tile):
1. En `js/07_player.js` L619–636, la rama `else` (agua sin Calma) aplicaba `p.vx *= 0.85; p.vy *= 0.6;` **dentro del bucle `for(ty) for(tx)`**, multiplicando el frenado `2×` a `4×` según cuántos tiles `'W'` solapara la hitbox.
2. No existían estados explícitos de agua (`inWater`, `waterFloating`, `waterSurfaceY`, `wasInWater`, `wasFloating`) ni un estado visual de flotación (`float`) separado de `fall` y `walk`/`run`.
3. Al caminar sobre agua con Calma, `p.grounded` alternaba `true/false` impidiendo una transición limpia entre flotar quieto, caminar/deslizarse sobre el agua y volver a tierra firme.

### Causa raíz 3 (MEDIA — trabajo redundante por tick en agua y escaneo completo de mapa):
1. `updateFearFade()` (`js/08_tiles.js` L362–394) recorría la matriz completa de todo el nivel (`rows × cols`) **en cada tick** incluso cuando nadie usaba Miedo ni había fade activo.
2. `drawTile()` para `'W'` (`js/14_render.js` L353–366) ejecutaba `7` llamadas `Math.sin()` + `fillRect()` por cada tile visible de agua por frame (350+ llamadas en pantallas con lagos en `L4`/`L5`/`L15`).

## 3. Plan de corrección limpia
1. Recalcular la caja de tiles **después** de `moveX`/`moveY` e incluir la fila de superficie bajo los pies (`waterFootTy = Math.floor((p.y + p.h + 1) / CFG.TILE)`) con una **única resolución por tick** (nunca multiplicada por número de tiles).
2. Introducir campos explícitos de máquina de estados de agua en `makePlayer()` / `resetPlayer()`: `inWater`, `waterFloating`, `waterSurfaceY`, `wasInWater`, `waterHitStopCd` (cooldown mínimo de `20` ticks para que el `hitStop` de aterrizaje sobre agua en Calma ocurra **solo 1 vez al caer desde el aire**, jamás en bucle!).
3. Diferenciar limpiamente los estados de animación: `'float'` (flotando/deslizándose en Calma sobre agua con balanceo sereno) / `'swim'` (sumergido sin Calma) vs `'idle'` / `'walk'` / `'run'` / `'fall'` en tierra firme, sin reinicio de contador de animación cuando el estado se mantiene.
4. Optimizar `updateFearFade()` con *early-exit* cuando `fade === 0 && _lastFearFade === 0`, y reducir `drawTile('W')` a 2 franjas limpias con fase compartida por frame (misma estética o superior a fracción del costo CPU).
