# REDISEÑO DE SPRITES DE PERSONAJES — NARA, 7 NPC Y ACCESORIOS PNG (ESTILO 16-BIT UNIFICADO)

**Módulos implementados:** `js/43_nara_rework.js`, `js/44_boss_and_npc_rework.js`, `js/16_cinematics.js`, `js/07_player.js`, `js/32_brother_npc.js`, `js/45_social_world.js`.  
**Nota de herramienta:** `LibreSprite` no está instalado en este equipo; los sprites faltantes (6 NPC, 5 accesorios y el jefe Espejo Roto) se produjeron en pixel-art 16-bit con contorno oscuro y procesamiento de transparencia *nearest-neighbor* (`imageSmoothingEnabled = false`) igualando exactamente la escala y el arte original `48 × 48` de Nara y Tomás.

## 1. Nara (`js/43_nara_rework.js` + `assets/char/`)
- Usa los **sprites PNG originales pixel-art `48 × 48` del autor** en `assets/char/` (`idle`, `walk`, `run`, `jump`, `fall`, `dash`, `crouch`, `hurt`, etc.), con animación real de **respiración de 4 frames en `idle`** (`fps: 4.5, n: 4, loop: true`) en vez de imagen congelada.
- **17 estados de animación/pose soportados** con squash/stretch sutil y pivote fijo en los pies (`hitW = 18, hitH = 26`, sin alterar colisiones): `idle`, `walk`, `run`, `brake`, `turn`, `jump`, `ascend`, `djump`, `fall`, `land`, `dash`, `crouch`, `hurt`, `recover`, `interact`, `talk`, `victory`.
- **Personalización modular real con PNG (`assets/char/accessories/`):**
  - Variantes de atuendo y bufanda con recoloreo cacheado sobre el PNG real (`default`, `explorer`, `longcoat`, `winter`, `cosmic`).
  - **5 accesorios PNG independientes** con versiones `east` y `west` anclados dinámicamente por estado a la cabeza de Nara (`cap`, `beanie`, `flower`, `crown`, `halo`):
    - `assets/char/accessories/cap_{east,west}.png`
    - `assets/char/accessories/beanie_{east,west}.png`
    - `assets/char/accessories/flower_{east,west}.png`
    - `assets/char/accessories/crown_{east,west}.png`
    - `assets/char/accessories/halo_{east,west}.png`

## 2. Los 7 NPC con sprites PNG cohesivos (`NPCRework` en `js/44_boss_and_npc_rework.js`)
Todos los habitantes comparten la misma escala `48 × 48`, línea base de pies (`footY = 46`) y estética 16-bit de Nara:
1. **Proyección de Tomás** (`tomas`): usa los **3 frames PNG animados originales** en `assets/char/brother/idle_{east,west}_00..02.png` con halo cálido sutil de memoria y motas ámbar/aguamarina. Proporción ajustada también en cinemáticas (`js/16_cinematics.js`, escala `2.85` junto a Nara `2.5`).
2. **Don Aurelio** (`relojero`): `assets/char/npcs/relojero_{east,west}.png` (boina, chaleco, monóculo y reloj de latón).
3. **Lira** (`lira`): `assets/char/npcs/lira_{east,west}.png` (manto violeta con capucha y farol ámbar con brillo sutil).
4. **El Maquinista Silencioso** (`maquinista`): `assets/char/npcs/maquinista_{east,west}.png` (gabardina de tránsito, gorra de visor y lámpara de señal).
5. **Doña Carmen** (`carmen`): `assets/char/npcs/carmen_{east,west}.png` (lentes redondos, moño canoso, delantal y libreta de objetos perdidos).
6. **Mateo** (`mateo`): `assets/char/npcs/mateo_{east,west}.png` (suéter parchado, gorro ladrillo y morral).
7. **Beto** (`beto`): `assets/char/npcs/beto_{east,west}.png` (chaqueta técnica, banda frontal y herramientas).

## 3. Coherencia con enemigos
Los 10 enemigos (`8` clásicos + `centella` + `centinela`) mantienen lectura clara, anillos de telegrafía y paletas armonizadas en `js/14_render.js`.
