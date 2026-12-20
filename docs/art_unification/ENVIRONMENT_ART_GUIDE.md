# GUÍA DE ARTE DE ESCENARIOS, TILESETS Y FONDOS PARALLAX

**Archivos actualizados:** `js/09_world_art.js` y `js/14_render.js`.

## 1. Reconstrucción del tileset de suelo (`drawGroundTile`, `28 × 28`)
- **Bug crítico eliminado:** se removieron las llamadas a `ctx.clearRect(px, py, 1, 1)` que perforaban agujeros transparentes en las piedras de los tiles sólidos `#`.
- **Acabado Terraria × Voxel 2D:**
  - Mampostería en 2 hiladas con mortero oscuro y **bisel superior iluminado** en cada bloque.
  - Piedras incrustadas 3-tonos con faceta superior-izquierda iluminada y sombra de engaste `#141824`.
  - Césped/musgo superior en 3 tonos con contorno superior `#141824`, oclusión oscura debajo del borde, mechones colgantes y briznas individuales.
  - Bordes laterales e inferior expuestos con contorno `#141824` y biselado direccional.
- **5 identidades regionales (`WORLD_TILE_PAL` + `WORLD_SCENE_PALETTE`):**
  1. Estación Central: mampostería cálido-pizarra con remaches de latón y musgo verde.
  2. Canales y Vapor: pizarra húmeda y musgo jade.
  3. Archivos y Espejos: cantería violácea y piedra tallada.
  4. Azoteas y Viento: terracota cálida y follaje dorado.
  5. Umbral y Rutas Secretas: basalto índigo con vetas doradas *kintsugi*.

## 2. Tiles interactivos y legibilidad de gameplay (`drawTile`)
- **Barreras frágiles (`B`):** contorno `#141824`, bisel superior-izquierdo cálido y grietas con pulso de brasa cuando Ira está activa.
- **Pinchos (`X`):** base metálica con advertencia en latón y `4` puntas biseladas en 2 facetas (sombra/luz) + contorno `#141824` y punta clara para lectura instantánea de peligro.
- **Fondos parallax (`cityDistrict`):** armonizados a la paleta índigo-pizarra + latón cálido de Nara v2 para que el personaje destaque con nitidez sin competir con colores fangosos.
