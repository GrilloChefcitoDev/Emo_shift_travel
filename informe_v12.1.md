# EMO-SHIFT TRAVEL v12.1 — ZIP Unificado con TODAS las actualizaciones

> > Estado vigente: v13.0. Este documento conserva su valor histórico; los cambios actuales están en [ACTUALIZACION_v13.0.md](docs/ACTUALIZACION_v13.0.md).

## Resumen

Este ZIP unificado combina **todas las actualizaciones pedidas anteriormente** en un solo proyecto coherente. Parte de la base v11 (con brother NPC, inventario, boss intros) y aplica todas las correcciones y mejoras de v11.1, v11.3, v11.4 y v12.

## Lista completa de actualizaciones integradas

### De v11.1 — Fix animación caída + skin tienda + PRÓXIMAMENTE + sprites jefes
- ✅ **Fix animación de caída**: estado `fall` mapea al último frame de `jump` (no loopea)
- ✅ **Skin exclusiva de tienda**: LED animado, ranura de monedas, cartel "TIENDA", sombra reforzada
- ✅ **Personalización PRÓXIMAMENTE**: panel informativo con icono ◆ dorado pulsante
- ✅ **Sprites laterales E/W de jefes**: módulo `35_boss_sprites.js` con los 4 jefes procedurales
- ✅ **CSS**: `.coming-soon-panel` con `@keyframes csPulse`

### De v11.3 — Vigía con walk cycle real + redesign jefes 2 y 3
- ✅ **16 PNGs del Vigía** extraídos de los GIF del usuario (8 east + 8 west, 44×44, 200ms/frame)
- ✅ **Animación basada en tiempo real** (`performance.now()`) para especies direccionales
- ✅ **SPECIES.vigia** actualizada: h=44, hitW=22, hitH=28 (caja JUSTA del sprite)
- ✅ **ENEMY_PNG** extendido con flag `directional:true` para walk_east/west_NN.png
- ✅ **Guardián rediseñado**: coloso de piedra bajo y ancho (claramente distinto del Eco Menor)
- ✅ **Espejo rediseñado**: cristal humanoide alto y delgado (paleta hielo cian, no púrpura)

### De v11.4 — 7 enemigos comunes rediseñados
- ✅ **Módulo `36_enemy_sprites.js`**: sprites procedurales para 7 enemigos
- ✅ **Brasita**: carbón bajo y compacto con cresta de ceniza
- ✅ **Gotita**: agua asimétrica con núcleo descentrado
- ✅ **Voltio**: electromecánico angular con placas flotantes
- ✅ **Pétalo**: vegetal con tallo y hoja grande asimétrica
- ✅ **Ferrus**: centinela de chatarra pesado y ancho
- ✅ **Hueso**: criatura estrecha con máscara agrietada
- ✅ **Ratico**: cuadrúpedo bajo y alargado con cola
- ✅ **Vigía PROTEGIDO**: `if(species === 'vigia') return false;` nunca se sobrescribe

### De v12 — Dash vertical + ceiling + 25 niveles + fixes
- ✅ **Dash multidireccional**: SHIFT+W arriba, SHIFT+S abajo, SHIFT solo horizontal
- ✅ **Límite superior del mundo**: `isSolidAt(tx, ty<0)` devuelve true (techo invisible)
- ✅ **Enemigo L15 arreglado**: ferrus movido de col 82 (sobre agua) a col 30 (sobre suelo)
- ✅ **Cola de avisos (toast queue)**: FIFO de 3, deduplicación, `clearToasts()`
- ✅ **Grafo de progresión explícito**: tabla `LEVEL_NEXT` en vez de `Object.keys(LEVELS)`
- ✅ **25 niveles**: L17, L18, L19, S5, S6 con identidades únicas
- ✅ **Scripts dev/ portables**: rutas relativas (`os.path.dirname(__file__)`)

## Estructura del proyecto

```
EMO-SHIFT_v12/
├── index.html                           ← carga 35_boss_sprites.js y 36_enemy_sprites.js
├── css/styles.css                       ← .coming-soon-panel + @keyframes csPulse
├── js/
│   ├── 05c2_sprite_engine.js            ← v11.1: fall → último frame de jump
│   ├── 05c4_enemy_png.js                ← v11.3: directional:true + performance.now()
│   ├── 05c_asset_sprites.js             ← v11.3: SPECIES.vigia (h:44, hitW:22, hitH:28)
│   ├── 07_player.js                     ← v12: dashVertical + reset
│   ├── 08_tiles.js                      ← v12: isSolidAt(ty<0) = true (ceiling)
│   ├── 13_ui_helpers.js                 ← v12: toast queue + clearToasts()
│   ├── 14_render.js                     ← v11.1: shop skin + v11.4: ENEMY_PX_SPRITES + v11.1: BOSS_PX_SPRITES
│   ├── 15_level_manager.js              ← v12: LEVEL_NEXT + clearToasts on load
│   ├── 23_customize.js                  ← v11.1: PRÓXIMAMENTE
│   ├── 32_brother_npc.js               ← brother NPC con sprite PNG
│   ├── 33_inventory.js                  ← inventario 3×3
│   ├── 34_boss_intro_cinematics.js     ← intros de jefes
│   ├── 35_boss_sprites.js              ← v11.1: sprites procedurales E/W de 4 jefes
│   ├── 36_enemy_sprites.js             ← v11.4: sprites procedurales de 7 enemigos
│   └── 05_levels.js                     ← v12: 25 niveles + LEVEL_NEXT
├── assets/
│   ├── char/brother/                    ← 6 PNGs 48×48 (idle animado)
│   └── enemies/vigia/                   ← 16 PNGs 44×44 (walk_east_NN + walk_west_NN)
└── dev/                                 ← scripts portables (rutas relativas)
```

## Pruebas realizadas

| Prueba | Resultado |
|--------|-----------|
| 25 niveles cargan sin error | **Aprobado** |
| Jump → fall → idle (sin bucle) | **Aprobado** (st: jump → fall → idle al aterrizar) |
| Dash vertical arriba (SHIFT+W) | **Aprobado** |
| Dash vertical abajo (SHIFT+S) | **Aprobado** |
| Límite de techo (no escapa por arriba) | **Aprobado** |
| Vigía con 16 PNGs animados | **Aprobado** (16/16 cargados, directional:true) |
| Boss procedural (L3 Eco Menor) | **Aprobado** (sprite visible) |
| 7 enemigos procedurales | **Aprobado** (ENEMY_PX_SPRITES activo) |
| Shop skin (LED, ranura, TIENDA) | **Aprobado** |
| Customize PRÓXIMAMENTE | **Aprobado** (panel visible) |
| Toast queue (3 avisos encolados) | **Aprobado** |
| L15 enemigo alcanzable | **Aprobado** (ferrus en col 30, mode='ground') |
| LEVEL_NEXT grafo explícito | **Aprobado** |
| Scripts dev/ portables | **Aprobado** (sin rutas absolutas) |
| Brother NPC activo en L1 | **Aprobado** |

## Limitaciones pendientes (fuera del alcance técnico del entorno)

- **Música original por mapa**: el sistema usa los 9 MP3 existentes. La creación de pistas originales requiere herramientas de audio no disponibles.
- **Objetos secretos de tienda (Prisma, Anillo, etc.)**: los niveles S5/S6 están diseñados y conectados al grafo, pero el sistema "usar objeto cerca de estatua" requiere implementación adicional.
- **Cinemáticas con acción visual**: el módulo `16_cinematics.js` sigue usando retratos+texto.
- **Logros renombrados**: el array `ACHIEVEMENTS` se conserva intacto.

## Cómo verificar cada función

1. **Jump/fall fix**: Cargar L1, saltar con ESPACIO, observar que durante la caída Nara se queda en el último frame del salto
2. **Dash vertical**: Cargar L1, pulsar 1 (Ira), luego SHIFT+W o SHIFT+S
3. **Ceiling**: Cargar cualquier nivel, dar doble salto + dash up — Nara no sale del mapa
4. **Vigía**: Cargar L2, buscar al cuadrúpedo oscuro con marcas claras (animación walk 8 frames)
5. **Jefes procedurales**: Cargar L3/L6/L9/L12 — cada jefe tiene silueta y paleta distinta
6. **Enemigos procedurales**: Cargar L1 (ratico), L2 (brasita), L4 (gotita), L7 (voltio), L9 (hueso), L11 (pétalo)
7. **Shop skin**: Cargar L5, ir a la máquina (col 87) — LED, ranura, cartel TIENDA
8. **PRÓXIMAMENTE**: En menú, PERSONALIZAR → panel amarillo
9. **25 niveles**: En consola: `Object.keys(LEVELS).length` → 25
10. **Toast queue**: Activar varios avisos a la vez — se reproducen en orden

## Nota de vigencia · 27-10-2026

Este documento mantiene su registro histórico. La versión vigente es v12.9: consulta [docs/ACTUALIZACION_v12.9.md](docs/ACTUALIZACION_v12.9.md) y el [guion de historia](docs/GUION_HISTORIA_COMPLETA.md) para el contenido actual.


## Nota de vigencia · v12.3 · 27-10-2026

Correcciones posteriores: franjas horizontales fuera de la cinemática de recuerdo; enemigos terrestres alineados por los pies y lienzos de sprites ampliados cuando una fila excedía su marco; Espejo Roto con patrón alternado, cambios de flanco cercanos y menor vida; L19 rediseñado con checkpoints, saltos alcanzables y fragmentos en repisas. Ver `docs/ACTUALIZACION_v12.3.md`.

## Nota de vigencia · v12.4 · 27-10-2026

La antigua silueta humanoide del Vigía fue reemplazada por Farolín, una criatura terrestre original. Se corrigió el apoyo de los sprites PNG terrestres y se revisaron las ubicaciones de NPCs y enemigos en los 25 niveles; los voladores fuera del alcance del salto se reubicaron. Ver `docs/ACTUALIZACION_v12.4.md`.


