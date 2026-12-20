# GUÍA DE RETRATOS Y EXPRESIONES — `96 × 96` UNIFICADOS

**Directorio de producción:** `assets/portraits/` (`19` archivos PNG)  
**Motor de resolución:** `UnifiedPortraits` en `js/44_boss_and_npc_rework.js`  
**Integración activa:** Diálogo en juego (`#subBar` en `js/32_brother_npc.js`), Cinemáticas (`#cinemaText` en `js/16_cinematics.js`) y Diario del Andén (`js/41_narrative_choices.js`).

## 1. Estándar común de retrato (`96 × 96` px)
- **Marco común:** borde exterior `#141824` (`3 px`), filete interior de latón o acento temático del personaje (`2 px`) y `4` remaches pixel-art biselados en las esquinas.
- **Fondo interior:** placa pizarra profunda con banda superior plana de luz ambiental (cero degradados borrosos).
- **Renderizado en UI:** `image-rendering: pixelated` a `60 × 60 px` (diálogo en juego), `68 × 68 px` (cinemáticas) y `52 × 52 px` (tarjetas del Diario).

## 2. Hoja de 8 expresiones de Nara (`assets/portraits/nara_*.png`)
Derivadas directamente de `assets/char/nara_v2/nara_portrait.png` con selección automática por contexto de diálogo (`UnifiedPortraits.detectNaraExpression`):
1. `nara_neutral.png` — mirada curiosa y serena.
2. `nara_alegre.png` — sonrisa cálida, rubor y destello dorado.
3. `nara_triste.png` — cejas inclinadas, lágrima aguamarina y gesto contenido.
4. `nara_enfadado.png` — cejas firmes al entrecejo y chispa coral.
5. `nara_asustado.png` — cejas tensas, boca pequeña y gota fría.
6. `nara_sorprendido.png` — cejas altas, boca abierta y signo `!`.
7. `nara_determinado.png` — mirada enfocada y gesto decidido.
8. `nara_confundido.png` — ceja asimétrica, boca pensativa y signo `?`.

## 3. Retratos de NPCs (`7`) y Bosses (`4`)
- **NPCs:** `npc_tomas.png`, `npc_relojero.png`, `npc_lira.png`, `npc_maquinista.png`, `npc_carmen.png`, `npc_mateo.png`, `npc_beto.png`.
- **Jefes:** `boss_menor.png`, `boss_guardian.png`, `boss_espejo.png`, `boss_final.png`.
