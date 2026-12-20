# UNIFICACIÓN DE PERSONAJES Y NPCS — ESTÁNDAR NARA v2

**Módulos responsables:** `js/43_nara_rework.js`, `js/44_boss_and_npc_rework.js`, `js/32_brother_npc.js`, `js/45_social_world.js`  
**Pipeline de producción:** `tools/build_nara_v2.mjs` y `tools/build_unified_art.mjs`

## 1. Nara v2 (Referencia Maestra + Correcciones de esta fase)
- Celda `64 × 64`, `27` frames / `19` animaciones, `root = (32, 58)`, `drawScale = 0.85` (`39 px` visual de pie).
- **Correcciones aplicadas:**
  - **Wall-slide (`js/14_render.js`):** cuando `p.state === 'wall' && p.wallDir`, `renderFacing = -p.wallDir` y `renderX = sx - p.wallDir * 2`, de modo que la palma y la bota de apoyo descansan al ras del muro sin atravesar plataformas.
  - **Destellos nítidos (`js/43_nara_rework.js`):** se eliminaron los círculos translúcidos `ctx.arc` detrás de `halo`, `lantern`, `potion` y `shield` y se sustituyeron por destellos pixel-art de `1–2 px`.

## 2. Los 7 NPCs unificados a `64 × 64` (2 frames animados)
Todos los habitantes migraron de `48 × 48` estáticos a spritesheets `128 × 64` (`assets/char/npcs_v2/<id>.png`) con contorno `#141824`, biselado superior-izquierdo cálido, profundidad inferior-derecha fría y respiración viva de 2 frames sin halos ovalados borrosos:

| Personaje | Archivo unificado | Altura en celda `64×64` | Identidad visual y rol |
|---|---|---:|---|
| **Nara (Maestra)** | `nara_v2/nara_master_sheet.png` | `46 px` | Protagonista · referencia de proporción y densidad de píxel |
| **Proyección de Tomás** | `npcs_v2/tomas.png` | `50 px` | Memoria afectiva de Nara (no el hermano real del hospital); motas cálidas de recuerdo |
| **Don Aurelio** | `npcs_v2/relojero.png` | `51 px` | Relojero con boina, chaleco, monóculo y reloj de latón |
| **Lira** | `npcs_v2/lira.png` | `43 px` | Niña del farol con manto violeta y destello nítido de farol |
| **El Maquinista** | `npcs_v2/maquinista.png` | `53 px` | Guardián del umbral en gabardina oscura y linterna de señal |
| **Doña Carmen** | `npcs_v2/carmen.png` | `49 px` | Cuidadora del Refugio Central con lentes, delantal y libreta |
| **Mateo** | `npcs_v2/mateo.png` | `45 px` | Viajero joven con gorro ladrillo, suéter y morral |
| **Beto** | `npcs_v2/beto.png` | `50 px` | Técnico de casetes con banda frontal, chaleco y herramientas |
