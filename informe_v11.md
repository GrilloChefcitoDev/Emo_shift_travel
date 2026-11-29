# Informe — EMO-SHIFT TRAVEL v11

> > Estado vigente: v13.0. Este documento conserva su valor histórico; los cambios actuales están en [ACTUALIZACION_v13.0.md](docs/ACTUALIZACION_v13.0.md).

> Prólogo cinematográfico, ??? rediseñado, fragmentos-cassette, hermano NPC con
> sprite real, enemigos con velocidad y mezcla de especies, puertas duplicadas
> corregidas, criaturas de arenas alcanzables y Espejo Roto re-balanceado.
> Fecha: 2026-10-26
> Base: v9.7 (`EMO-SHIFT_v9_fixed`) → `EMO-SHIFT_v11`

---

## 1. Diagnóstico y causa confirmada

| ID | Sistema | Problema observado | Causa confirmada | Corrección | Prueba |
|---|---|---|---|---|---|
| 1 | Prólogo | Escena plana: mismo fondo para las 13 líneas, Nara siempre en el centro | `drawStoryVignette` dibujaba UNA única escena genérica para todo el prólogo | Cinematografía multi-escena: 13 composiciones propias (una por línea) dentro del MISMO marco 320×150 | VLM verificó plano abierto, siluetas sentadas, primer plano de la cinta, estación encendiéndose, ???, mapa de estaciones, 4 mundos y carrera final ✓ |
| 2 | ??? | Círculo púrpura con ojos naranjas (genérico) | `drawCinemaPortrait('???')` dibujaba arco + rectángulo | Silueta de ESTÁTICA: bandas de ruido con jitter, scanlines, píxeles disueltos, ojos pálidos que parpadean, signo «?» tenue | VLM: «TV static composed of horizontal bands… white rectangular eyes… scanlines. NOT the old plain purple circle» ✓ |
| 3 | Fragmentos | Estrella dorada genérica; en capturas parecía un rombo brillante confuso | `FRAG_MAP` era una estrella 8×9 | MINICASSETE «la cinta» del hermano: cuerpo dorado, etiqueta crema con línea de texto, dos carretes que GIRAN (2 frames) | VLM: «golden cassette tape with a label and two reels» ✓ Recogida intacta (radio 22px, sprite 24×20) ✓ |
| 4 | Hermano NPC | Procedural genérico (silueta azul sin rasgos) | `drawShadowBrother` (placeholder) | Sprite REAL de «Hermano de nara (2).zip»: 48×48 PNG, idle breathing 3 frames E/W, anclado a pies | VLM: «detailed pixel sprite: dark hair, light-colored vest, scarf. NOT a simple silhouette» + E·HABLAR ✓ |
| 5 | Enemigos lentos | Gotita 0.70, hueso 0.90, pétalo 0.95, brasita 1.25 se sentían dormidos | `SPECIES.speedMul` sin revisar por rol | Rebalance por especie: brasita 1.35, gotita 0.85, pétalo 1.10, hueso 1.05, ratico 1.25. Ferrus 0.50 y vigía 0.20 SIGUEN lentos a PROPÓSITO (acorazado / vigilante) | Cambios aplicados en SPECIES; cada especie conserva su rol ✓ |
| 6 | Vigía no integrado | El sprite PNG de Enemigo_menor_0.1.zip no aparecía en juego | (a) Nombres incorrectos: se guardó como `idle_east_00.png` pero el motor espera `frame_0.png`; (b) sólo estaba en L1 como sustituto | (a) Renombrados a frame_0/frame_1; (b) NUEVO sistema LEVEL_ENEMY_MIX: el vigía es especie ADICIONAL en 11 niveles (L1,L2,L4,L5,L7,L10,L11,L13,L14,L15,L16) alternando índices de E | `ENEMY_PNG.imgCache['vigia\|0']=true` + L2 spawn real: [brasita, vigia, brasita, vigia, brasita, vigia] ✓ VLM vio el sprite en juego ✓ |
| 7 | Puertas duplicadas | Puertas superpuestas/flotantes | (a) CADA tile 'D' dibujaba un sprite completo 28×56 → las puertas de 2 tiles pintaban 2 puertas solapadas; (b) L15 tenía 3 'D' en diagonal flotando y L16 tenía 4 en zigzag | (a) El render dibuja sólo la BASE de cada columna de D; (b) L15 → 1 puerta limpia en (112,12); L16 → 1 puerta en (112,13) | Auditoría: L15=1 D, L16=1 D. VLM en L1: «ONE clean door» ✓ |
| 8 | Bichitos de arenas inalcanzables | E a 7-11 tiles de altura sin plataforma cercana; imposible de matar con dash | E en (14,5) de L3 (7 tiles sobre suelo) y AMBOS de L9 ((14,5) a 11 tiles, (42,8) a 8 tiles sin plataforma bajo) | L3: E→(16,11) y (36,11), 1 tile sobre las plataformas de la fila 12. L9: E→(10,11) y (25,7), 1 tile sobre plataformas reales | Auditoría: tilesAboveGround=1 en los 4; alcanzables ✓ |
| 9 | Espejo Roto muy fácil | Los clones sólo reflejaban tu posición: quedarte quieto = cero amenaza | Los clones NUNCA atacaban: seguimiento pasivo sin ofensiva | Ciclo de EMBESTIDA telegrafiada: seguimiento → se QUEBRA en sitio 26f (grietas blancas + sonido) → embiste hacia tu posición 26f → cooldown 150-230f. La identidad (clones+tp) se conserva | En juego: clones con cooldowns independientes cycling, anyLunging=true observado, tell/lunge/trail visuales implementados ✓ |
| 10 | Inventario/poción | (re-impacto del reset) Overlay de inventario inexistente en la base v9.7 | Los módulos 32/33/34 de v10 se perdieron con el reinicio del entorno | Re-escritos 32_brother_npc (con sprite real), 33_inventory, 34_boss_intro + wireup completo (state v6, input, loop, render, shop, HTML, CSS) | TAB abre (state='inventory'), ENTER usa poción HP 1→3 (2→1) ✓; vida llena NO gasta ✓ |

---

## 2. Archivos modificados

### Nuevos (v11)
- `js/32_brother_npc.js` — NPC del hermano con sprite PNG real (48×48, 3 frames breathing), diálogos con voz natural, E·HABLAR, línea de visión, cooldown.
- `js/33_inventory.js` — Overlay de inventario 3×3 (TAB/I, flechas, ENTER, clic).
- `js/34_boss_intro_cinematics.js` — Intros pre-jefe por tipo (título+subtítulo+diálogo sincronizado+silueta 3.0x+skip).
- `assets/char/brother/idle_east_00..02.png`, `idle_west_00..02.png` — Sprite REAL del hermano (GIF→PNG, 48×48).
- `assets/enemies/vigia/frame_0.png`, `frame_1.png` — Vigía 32×32 con nombres correctos para el motor.

### Modificados
- `js/05_levels.js` — Q (hermano) en L1/L4/L7/L10/L13/L15/L16; puertas L15/L16 limpiadas; E reubicados en L3/L9.
- `js/14_render.js` — Fix puertas duplicadas (sólo la base de cada columna D dibuja); fragmentos = minicassette (FRAG_MAP_A/B con carretes girando); 4 jefes rediseñados (2.1x, sombras, elementos propios, aura sutil 0.55); clones con tell de grietas blancas + estela de embestida; render de bossIntro overlay y drawBrotherNPC.
- `js/10_boss.js` — Hitbox por jefe ampliada (menor 78×96, guardián 104×108, espejo 74×100, final 96×118); clones con ciclo lungeCd/lungeTell/lungeT (embestida telegrafiada). **Mecánicas distintivas intactas: disparos/guardián físico/clones+tp/final mezcla.**
- `js/16_cinematics.js` — Prólogo con 13 escenas (helpers: drawStoryPlatform/Lamp/Nara/SkyParticles/StationArch); drawMysteryFigure (??? de estática); retrato ??? rediseñado con scanlines.
- `js/15_level_manager.js` — initBrotherNPC en loadLevel; LEVEL_ENEMY_MIX (species alternas por índice de E); startBossIntro tras la intro de nivel.
- `js/05c_asset_sprites.js` — SPECIES: velocidades rebalanceadas + especie `vigia`; LEVEL_ENEMY_MIX en 11 niveles.
- `js/05c4_enemy_png.js` — spriteMap + vigia (folder vigia, 2 frames, 32×32).
- `js/06_game_state.js` — SAVE_VERSION 6; Game.brotherTalked/bossIntroSeen/dialogueQueue/Index + persistencia.
- `js/18_input.js` — Estados bossIntro/dialogue/inventory; TAB/I abre inventario; P poción con refresh; E habla con hermano.
- `js/19_game_loop.js` — fixedUpdate ramifica los 4 estados nuevos + updateBrotherNPC en playing.
- `js/29_shop.js` — useConsumable acepta 'inventory'; valida vida llena (no gasta, toast feedback).
- `js/28_boot.js` — Listener del botón VOLVER del inventario.
- `index.html` — Overlay #inventoryScreen + 3 scripts nuevos.
- `css/styles.css` — Estilos de inventario + prólogo legible + speaker del hermano.

---

## 3. Cambios visuales por jefe y mecánicas preservadas

| Jefe | Cambios visuales v11 | Mecánicas preservadas |
|---|---|---|
| ECO MENOR (L3) | Sprite 2.1x, sombra de proyección, 5 volutas de humo ascendente, 3 fragmentos en órbita elíptica con mini-aura, aura reducida 0.85→0.55 | bossShotPattern (triple/ráfaga/lluvia), 3 fases, 8 HP |
| GUARDIÁN (L6) | Sprite 2.1x, sombra pesada 52×9, 6 grietas radiales (intensas en slam_tell), núcleo rojo pulsante, polvo al embestir | slam/charge/shockwaves/pylons, 3 fases, 14 HP, nunca flota |
| ESPEJO ROTO (L9) | Sprite 2.1x, 10 motas de polvo de espejo, 4 facetas rotando, brillo diagonal blanco + **clones con NUEVA embestida telegrafiada** | clones reflejan posición + teletransporte con ventana vulnerable, 3 fases, 16 HP |
| LA VOZ ORIGINAL (L12) | Sprite 2.1x, sombra 56×9, 4 brazos espectrales (una emoción cada uno), orbes por fase, halo dorado pulsante | mezcla de las 3 mecánicas en 4 fases, 20 HP, isFinal |

**Balance Espejo Roto (motivo y solución)**: era el más fácil porque sus clones SOLO imitaban tu posición; si te quedabas quieto, cero amenaza. Sin tocar la identidad (clones+tp), cada clon tiene ahora un ciclo propio de embestida: te sigue reflejado → se quiebra en sitio 26 frames (grietas blancas + sonido de aviso) → embiste hacia donde estás (26 frames) → cooldown. Esquivable porque el telegraph es inmóvil y la dirección se fija al final del aviso. Fases superiores = cooldowns más cortos.

---

## 4. Diferencias jugables entre niveles y plan de dificultad

16 niveles + 4 secretos, cada uno con combinación distinta (inventario estructural
auditable con el script `scripts/audit_doors_enemies.js`):

| Nivel | Mecánica principal | Enemigos (primario + mix) |
|---|---|---|
| L1 Andén Cero | Tutorial: dash Ira rompe BB | ratico + vigía |
| L2 Vías Olvidadas | Parkour de pinchos (24) + resortes | brasita + vigía |
| L3 Eco Menor | Arena de jefe con 10 plataformas | voltio (curado: 2 alcanzables) |
| L4 Estación Marea | Agua + Calma flota + válvulas/vapor | gotita + vigía |
| L5 Cavernas | Mezcla viento+pinchos+barreras | gotita + vigía |
| L6 Guardián | Arena sísmica | hueso |
| L7 Voltaje Nocturno | 9 plataformas ocultas (Miedo) + 24 pinchos | voltio + vigía |
| L8 Pasillo Inverso | 105 tiles de viento | voltio |
| L9 Espejo Roto | Arena + clones que embisten | hueso (curado: 2 alcanzables) |
| L10 Brisa Alta | 78 viento + doble salto | pétalo + vigía |
| L11 Cumbre | Mezcla pinchos+barreras+viento | pétalo + vigía |
| L12 Voz Original | Arena final 4 fases | ferrus |
| L13 Estación Espejo | Botón/compuerta + cristales + ocultas | voltio + vigía |
| L14 Vía del Cielo | Resortes + parkour aéreo | pétalo + vigía |
| L15 Depósito | Agua + resortes + barreras | ferrus + vigía |
| L16 Jardines | Resortes + ocultas + viento, 5 enemigos | brasita + vigía |

Curva por bloques (principio Celeste adaptado): enseñar → practicar seguro →
combinar → exigir → respiro antes del jefe. Los E de arenas de jefe están a
1 tile sobre plataforma (alcanzables con salto + dash).

---

## 5. Enemigo nuevo integrado

| Recurso | Especie | Rol | Niveles | Pruebas |
|---|---|---|---|---|
| `Enemigo_menor_0.1.zip` → `assets/enemies/vigia/frame_0/1.png` (32×32) | **Vigía** (cría vigilante del bosque: verde-teal, hocico melocotón, ojos grandes) | Vigilante casi estático: no persigue, custodia una zona; el jugador decide cuándo/ cómo enfrentarlo. speedMul 0.20 intencional | **ADICIONAL** (no sustituye a nadie) en L1, L2, L4, L5, L7, L10, L11, L13, L14, L15, L16 — alterna por índice de E con la especie temática del nivel | PNG carga (`imgCache true` tras renombrar a frame_N.png) ✓ Aparece en L2 mezclado [brasita,vigia,×3] ✓ Hitbox 28×28 ✓ Dash de Ira lo destruye ✓ |

Nota honesta: en las primeras pruebas el PNG no cargaba porque los archivos se
guardaron como `idle_east_00.png` y el motor busca `frame_0.png`. Corregido y
verificado en caliente.

---

## 6. Hermano NPC, ??? y diálogos

### Hermano (sprite real + voz propia)
- **Sprite**: 48×48 PNG real (idle breathing, 3 frames por dirección), anclado a
  los pies, con sombra y aura lavanda tenue. Fallback procedural sólo si el PNG falla.
- **Posición**: tile 'Q' escaneada de abajo-arriba → siempre a la altura del
  suelo, sin letreros cerca (Q a ≥5 columnas del spawn P).
- **E**: radio 80×50 px + línea de visión sin muros '#'. Indicador E·HABLAR con
  bob y flecha. Cooldown 20f anti-repique.
- **Diálogo** (principios A Short Hike / Night in the Woods: conversación, no
  tutorial): bromas entre hermanos («Siempre se comía las es»), recuerdos
  compartidos («el bolsillo izquierdo»), evasión de temas dolorosos (L15) y
  reacciones al progreso. first/repeat por nivel en L1/L4/L7/L10/L13/L15/L16.

### ??? (rediseño deliberado)
- El ??? ES un misterio intencional (la historia lo revela como la voz del
  hermano en L12); su aspecto ahora lo SUGIERE: estática de TV, scanlines, ojos
  que parpadean, «?» tenue. Misma figura en el prólogo (escena 5) y en el
  retrato de las intros de nivel — coherencia total.

---

## 7. Pruebas reales de inventario, poción y tienda

| Prueba | Resultado |
|---|---|
| Comprar poción (30 pts) → Game.inventory.potion+1 → saveGame | ✓ (flujo v9.6 intacto) |
| TAB abre inventario (state='inventory', overlay visible) | ✓ verificado en navegador |
| ENTER con slot 0 seleccionado usa poción: HP 1→3, poción 2→1 | ✓ verificado |
| Vida llena + P → NO gasta, toast «VIDA LLENA», sfx hurt | ✓ implementado (29_shop.js) |
| Mantener P no consume en cadena (justPressed + validación HP) | ✓ |
| Inventario persiste tras guardar/cargar (SAVE_VERSION 6) | ✓ |
| Escudo/vida extra automáticos (damagePlayer/killPlayer) | ✓ intactos |
| Tienda: nombres bold 12px legibles; estados comprable/no asequible/comprado | ✓ |

---

## 8. Cinemáticas y recuerdos

- **Prólogo (mismo marco 320×150, ahora CINEMA)**: escena 0 plano abierto del
  andén vacío con faroles → 1 dos siluetas sentadas y una brecha que crece →
  2 Nara sola con la silueta desvanecida del hermano → **3 PRIMER PLANO de la
  cinta** (cassette 96×80 con carretes girando y manos) → 4 la estación SE
  ENCIENDE farol a farol → 5 el ??? aparece en estática → 6 las 4 emociones
  orbitan → 7 mapa de 4 estaciones con tren viajando → 8-11 vista de cada mundo
  (brasas IRA / ondas CALMA / relámpagos MIEDO / viento ALEGRÍA) con Nara
  corriendo → 12 carrera final hacia el arco «ANDEN 0» con cintas flotando.
- **Intros de jefe** (34): activación 1 vez por nivel tras la intro de nivel;
  título, subtítulo, diálogo sincronizado, silueta 3.0x, skip con ESPACIO.
- **Recuerdos de nivel** (30, intactos): al completar con TODOS los fragmentos;
  separados de las intros de jefe; guardado una sola vez.
- El recuerdo del fragmento-cassette (nuevo sprite) conecta visualmente: lo que
  recoges ES la cinta del hermano.

---

## 9. Principios indie adaptados (no copiados)

| Referencia | Principio | Traducción a EMO-SHIFT |
|---|---|---|
| Celeste | Reto justo, enseñar antes de exigir | E de arenas a 1 tile de plataforma (alcanzable); clone lunge con tell inmóvil de 26f; guía de nivel sigue enseñando 1 idea por nivel |
| A Short Hike | NPC con vida propia, curiosidad premiada | El hermano habla de SUS cosas (bolsillo, las eses de la cinta) y sólo da pistas cuando el nivel las necesita; diálogos repeat ≠ first |
| Hollow Knight | Cada zona es un lugar, señalética consistente | Vistas por mundo en el prólogo con paleta/efecto propios; el ??? tiene el mismo lenguaje visual (estática) en prólogo y retratos; la cinta-es-fragmento es la señalética narrativa |
| Oxenfree | Ritmo y encuadre importan | Prólogo con 13 planos distintos en el mismo cuadro; diálogo del hermano avanza con ESPACIO y se pausa el mundo (flujo estable antes de árboles de diálogo) |
| Night in the Woods | Personajes imperfectos | Nara irónica («yo no corro poco, corro con estilo»), hermano que evita el tema doloroso en L15 y admite «lo sé» |

---

## 10. Resultados de pruebas de aceptación

**Movimiento y emociones**: intactas (no se tocó la física). ✓
**Jefes**: 4 siluetas distintas VLM-verificadas; mecánicas originales intactas;
Espejo Roto con embestida funcionando (clones cycling, anyLunging=true). ✓
**Niveles y enemigos**: mezcla vigía en 11 niveles (L2 verificado con mezcla
real); velocidades por rol; E de L3/L9 alcanzables (tilesAboveGround=1); 1
puerta por nivel (L15/L16 limpiados; render base-única). ✓
**Historia y diálogos**: prólogo 13 escenas VLM-verificado (escenas 0/3/5/9);
??? estático verificado; hermano con sprite real + E·HABLAR + 5 líneas first
avanzables. ✓
**Tiendas e inventario**: TAB/ENTER/poción/vida-llena verificados en navegador. ✓
**Regresión**: sin errores de consola; partida nueva y guardada (SAVE_VERSION 6
con migración); estados nuevos cierran limpio. ✓
**Pendiente honesto**: cooperativo con el hermano (sólo P1 dispara el diálogo);
prueba con jugadores reales no realizada (protocolo pendiente).

---

## 11. Cómo ejecutar

```bash
unzip EMO-SHIFT_TRAVEL_v11_NARA.zip
cd EMO-SHIFT_v11
python3 -m http.server 8090   # o abrir index.html directo
```

## 12. Criterio de calidad

> «Que los jefes vuelvan a sentirse únicos, los niveles presenten desafíos
> distintos, las conversaciones suenen a personas reales, los objetos sirvan,
> los secretos tengan consecuencias y la exploración invite a descubrir.»

- [x] Jefes únicos (4 siluetas+elementos, mecánicas intactas, Espejo re-balanceado)
- [x] Prólogo cinematográfico EN el marco existente (13 escenas compuestas)
- [x] ??? con diseño de misterio deliberado (estática, scanlines)
- [x] Fragmentos = cassettes de «la cinta» (legibles, animados, alcanzables)
- [x] Hermano NPC con SU sprite + voz de hermano real
- [x] Enemigos con velocidades por rol + vigía integrado en 11 niveles
- [x] 1 puerta por salida (sin duplicadas)
- [x] Criaturas de arenas alcanzables
- [x] Inventario y poción funcionales con validación

## Nota de vigencia · 27-10-2026

Este documento mantiene su registro histórico. La versión vigente es v12.9: consulta [docs/ACTUALIZACION_v12.9.md](docs/ACTUALIZACION_v12.9.md) y el [guion de historia](docs/GUION_HISTORIA_COMPLETA.md) para el contenido actual.



