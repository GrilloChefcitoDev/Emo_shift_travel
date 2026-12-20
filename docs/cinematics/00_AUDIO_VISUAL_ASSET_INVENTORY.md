# EMO-SHIFT TRAVEL — Inventario de Recursos Audiovisuales para Cinemáticas

## 1. Sprites y retratos activos reutilizados (estándar Nara v2)

| Recurso | Ruta | Uso en cinemáticas | Estado |
|---|---|---|---|
| **Nara v2 Master Sheet** | `assets/char/nara_v2/nara_master_sheet.png` + `js/43_nara_rework.js` | Prólogo, intros de nivel, intros/outros de jefe, recuerdos, finales, créditos | **Activo y aprobado** |
| **8 Retratos de Nara (`96×96`)** | `assets/portraits/nara_{neutral,alegre,triste,enfadado,asustado,sorprendido,determinado,confundido}.png` | Diálogos, prólogo, intros de jefe, recuerdos, finales | **Activo y aprobado** |
| **Recuerdo de Tomás v2 (`512×64`, 8 poses)** | `assets/char/npcs_v2/tomas.png` | Prólogo, cinemáticas, recuerdos, NPC en niveles (reemplaza `drawShadowBrother` legacy) | **Activo y aprobado** |
| **4 Retratos de Tomás (`96×96`)** | `assets/portraits/npc_tomas{,_alegre,_preocupado,_nostalgico}.png` | Prólogo, diálogos, interludios, finales | **Activo y aprobado** |
| **Otros 6 NPCs v2 (`128×64`) + Retratos (`96×96`)** | `assets/char/npcs_v2/{relojero,lira,maquinista,carmen,mateo,beto}.png` + `assets/portraits/npc_*.png` | Refugios, decisiones, Diario del Andén | **Activo y aprobado** |
| **4 Bosses v2 (`768×128`, 6 estados) + Retratos (`96×96`)** | `assets/bosses_v2/{menor,guardian,espejo,final}_sheet.png` + `assets/portraits/boss_*.png` | Intros de jefes, outros de jefes, recuerdos de jefes, combate | **Activo y aprobado** |

## 2. Música y diseño sonoro (`js/02_audio.js`)

| Clave | Recurso / Síntesis | Función cinematográfica |
|---|---|---|
| `menu` | `assets/musica/menu.mp3` | Menú principal y prólogo inicial |
| `ira`, `calma`, `miedo`, `alegria`, `secreto` | `assets/musica/*.mp3` | Regiones y transiciones de estado emocional |
| `boss`, `finalboss` | `assets/musica/boss.mp3`, `finalboss.mp3` | Intros y combates de jefes |
| `ending` | `assets/musica/ending.mp3` | Outros finales (`A`, `B`, `C`) y créditos |
| SFX sintetizados WebAudio | `bossArrival`, `bossPhase`, `memoryThread`, `rebuild`, `resonance`, `frag`, `doorOpen`, `menu`, `menuSelect`, `signRead` | Puntuación rítmica de golpes, revelaciones, QTE y transiciones (con control anti-duplicación) |
