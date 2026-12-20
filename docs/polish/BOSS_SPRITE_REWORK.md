# REDISEÑO VISUAL DE LOS 4 BOSSES — ESTÉTICA ANALÓGICO-LIMINAL

**Módulo implementado:** `js/44_boss_and_npc_rework.js` (`BossRework`, conectado a `BOSS_PX_SPRITES.get`).  
**Regla cumplida:** Se conservaron intactos `Boss.w`, `Boss.h`, HP, fases, patrones y temporizaciones de `js/10_boss.js`.

| Jefe | Nivel | Nuevo diseño pixel-art unificado | Estados animados verificados (`6/6`) | Evolución por fase |
|---|---|---|---|---|
| **Eco Menor** (`menor`) | `L3` | Espectro de máscara de marfil/carbón, corona de frecuencia flotante, manto rasgado en tiras móviles y núcleo pectoral | `idle`, `prepare`, `attack`, `hurt`, `recover`, `defeat` | Fase 2–3 añaden nodos laterales de frecuencia y mayor pulso en núcleo |
| **Guardián del Silencio** (`guardian`) | `L6` | Coloso monolítico de piedra y latón de estación, visor horizontal encendido, puños sísmicos y compuerta torácica | `idle`, `prepare`/`charge`, `attack`, `hurt`, `recover`, `defeat` | La compuerta torácica se abre al quedar vulnerable o en Fase 2+ |
| **Espejo Roto** (`espejo`) | `L9` | Relicario prismático de cristal enmarcado en latón con grieta dorada (kintsugi), lente central y esquirlas orbitales | `idle`, `prepare`, `attack`, `hurt`, `recover`, `defeat` | Intensifica el lente central y órbita de fragmentos |
| **La Voz Original** (`final`) | `L12` | Director coronado del umbral con dial analógico tras la cabeza, corona de 3 agujas y 4 bandas emocionales en el pecho | `idle`, `prepare`, `attack`, `hurt`, `recover`, `defeat` | Enciende progresivamente las 4 bandas emocionales (Ira, Calma, Miedo, Alegría) |

**Resultado QA (`POL-T07`):** `24/24` combinaciones (`4 jefes × 6 estados`) renderizadas limpiamente sin frames congelados ni mezcla de estilos externos.
