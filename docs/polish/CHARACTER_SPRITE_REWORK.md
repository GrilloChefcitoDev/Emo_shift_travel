# REDISEÑO DE SPRITES DE PERSONAJES — NARA, 7 NPC Y 10 ENEMIGOS

**Módulos implementados:** `js/43_nara_rework.js`, `js/44_boss_and_npc_rework.js`, `js/07_player.js`, `js/32_brother_npc.js`, `js/45_social_world.js`.

## 1. Nara (`js/43_nara_rework.js`)
- Rejilla pixel-art unificada (`32 × 36`, contorno `#141824`, escala `1.18×`, `imageSmoothingEnabled = false`) anclada a los pies del hitbox físico (`18 × 26`, sin alterar colisiones).
- **16 estados animados distintos verificados** (`idle`, `walk`, `run`, `brake`, `turn`, `jump`/`ascend`, `djump`, `fall`, `land`, `dash`, `crouch`, `hurt`, `recover`, `interact`, `talk`, `victory`), con respiración viva, parpadeo automático, expresiones faciales y cola de bufanda animada.
- Integrado directamente en `NARA_PNG.tryDraw` para que Gameplay, Personalización, Cinemáticas y Retratos compartan exactamente la misma Nara.

## 2. Los 7 NPC con sprites propios (`NPCRework` en `js/44_boss_and_npc_rework.js`)
Ningún habitante reutiliza ya el sprite tintado de Tomás:
1. **Proyección de Tomás** (`tomas`): chaqueta abierta cálida, auriculares de la cinta al cuello, brillo suave de memoria y motas ámbar/aguamarina.
2. **Don Aurelio** (`relojero`): boina, bigote gris, chaleco y monóculo de latón con cadena de reloj de bolsillo.
3. **Lira** (`lira`): silueta infantil en manto violeta con capucha y farol ámbar encendido.
4. **El Maquinista Silencioso** (`maquinista`): gabardina oscura de tránsito, gorra de visor con insignia dorada y lámpara de señal.
5. **Mateo** (`mateo`): suéter parchado, gorro ladrillo y morral lateral de boletos.
6. **Doña Carmen** (`carmen`): lentes redondos, moño canoso, delantal crema y libreta de objetos perdidos.
7. **Beto** (`beto`): chaqueta técnica sin mangas, banda frontal, cinturón de herramientas.

## 3. Coherencia con enemigos
Los 10 enemigos (`8` clásicos + `centella` + `centinela`) comparten halo sutil de lectura, anillos de telegrafía y paletas armonizadas en `js/14_render.js`.
