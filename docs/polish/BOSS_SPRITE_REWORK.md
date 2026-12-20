# REDISEÑO VISUAL DE LOS 4 BOSSES — SPRITES PNG ANIMADOS COHESIVOS

**Módulos implementados:** `js/38_boss_animations.js`, `js/44_boss_and_npc_rework.js` (`BossRework`, conectado a `BOSS_PX_SPRITES.get`).  
**Regla cumplida:** Se conservaron intactos `Boss.w`, `Boss.h`, HP, fases, patrones y temporizaciones de `js/10_boss.js`.

| Jefe | Nivel | Recurso PNG real | Animación y efectos | Estados verificados (`6/6`) |
|---|---|---|---|---|
| **Eco Menor** (`menor`) | `L3` | `assets/bosses/eco-menor/{idle,attack,hurt,death}/frame_*.png` | Bucle real multi-frame de `idle` corregido en `38_boss_animations.js` (antes congelaba en rotación estática) + aura por fase y flash de impacto | `idle`, `prepare`, `attack`, `hurt`, `recover`, `defeat` |
| **Guardián del Silencio** (`guardian`) | `L6` | `assets/bosses/guardian/{idle,attack,hurt,death}/frame_*.png` | Bucle real multi-frame de `idle` + pulso de fase 2/3 y telegrafía de carga | `idle`, `prepare`, `attack`, `hurt`, `recover`, `defeat` |
| **Espejo Roto** (`espejo`) | `L9` | `assets/bosses/espejo/espejo_roto.png` (`96 × 96` nuevo en pixel-art 16-bit) | Relicario prismático de latón/plata con grietas luminosas, levitación, inclinación de ataque, flash de daño y desvanecimiento en derrota | `idle`, `prepare`, `attack`, `hurt`, `recover`, `defeat` |
| **La Voz Original** (`final`) | `L12` | `assets/bosses/la-voz-original/{idle,attack,hurt,death}/frame_*.png` | Bucle real multi-frame de `idle` + aura de fase y reacción visual de vulnerabilidad | `idle`, `prepare`, `attack`, `hurt`, `recover`, `defeat` |

**Resultado QA (`POL-T07`):** `24/24` combinaciones (`4 jefes × 6 estados`) renderizadas limpiamente con sprites PNG reales y capturas verificadas (`04_boss_unificado_L3.png` y `10_boss_espejo_roto.png`).
