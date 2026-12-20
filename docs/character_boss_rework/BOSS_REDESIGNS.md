# EMO-SHIFT TRAVEL — Rediseño Visual Integral de los 4 Bosses Principales

**Estado:** COMPLETADO Y VERIFICADO EN RUNTIME  
**Estándar artístico:** Pixel art de alto detalle con volumen facetado (Terraria × Voxel 2D), contorno consistente `#141824`, escala uniforme por frame (`768 × 128 px` = 6 celdas de `128 × 128 px` por jefe) y retratos `96 × 96 px` enmarcados para intros y diálogos.

---

## 1. Inventario y preservación estricta de combate

| Nivel | ID código | Nombre oficial | Hitbox preservada (`w × h`) | HP máx. | Anclaje visual | Spritesheet v2 (`768×128`) | Retrato (`96×96`) |
|---|---|---|---:|---:|---|---|---|
| `L3` | `menor` | **Eco Menor** | `78 × 96` *(intacta)* | `12` *(intacto)* | Centro flotante (`1.18×`) | `assets/bosses_v2/menor_sheet.png` | `assets/portraits/boss_menor.png` |
| `L6` | `guardian` | **Guardián del Silencio** | `104 × 108` *(intacta)* | `16` *(intacto)* | Pies al suelo (`1.18×`) | `assets/bosses_v2/guardian_sheet.png` | `assets/portraits/boss_guardian.png` |
| `L9` | `espejo` | **Espejo Roto** | `74 × 100` *(intacta)* | `12` *(intacto)* | Centro flotante (`1.18×`) | `assets/bosses_v2/espejo_sheet.png` | `assets/portraits/boss_espejo.png` |
| `L12` | `final` | **La Voz Original** | `96 × 118` *(intacta)* | `24` *(intacto)* | Hem/suelo (`1.18×`) | `assets/bosses_v2/final_sheet.png` | `assets/portraits/boss_final.png` |

> **Regla cumplida:** Ninguna hitbox, vida máxima, patrón de ataque, fase ni telegráfico en `js/10_boss.js` fue alterado.

---

## 2. Identidad visual y 6 estados animados por jefe

Todos los jefes implementan el mapa completo de 6 estados en `BossRework` (`js/44_boss_and_npc_rework.js`) y `bossVisualMotion()` (`js/38_boss_animations.js`):
- **Frame 0 (`idle`):** Postura base con identidad y peso propios.
- **Frame 1 (`prepare` / `*_tell`):** Anticipación clara previa al disparo, embestida, sismo, resonancia o teletransporte.
- **Frame 2 (`attack` / `charge` / `slam`):** Ejecución de ataque con lectura direccional.
- **Frame 3 (`hurt`):** Retroceso y fractura/descarga al recibir daño (`hurtUntil = 420 ms`).
- **Frame 4 (`recover`):** Postura vulnerable expuesta durante la ventana de castigo (`VULNERABLE · DASH DE IRA`).
- **Frame 5 (`defeat`):** Secuencia visual de disolución/colapso centrada sobre el jefe.

### 2.1 L3 — Eco Menor (`menor`)
- **Silueta y materiales:** Espectro acústico con máscara cerámica agrietada, halo-diapasón de bronce resonante, caja torácica luminosa color ámbar y manto rasgado en violeta-pizarra.
- **Lectura en combate:** Halo encendido en `prepare`, proyección de onda acústica dorada en `attack`, postura vencida en `recover`, fragmentación de máscara en `defeat`.
- **Capturas:** [Antes](file:///c:/Users/jeiro/Documents/Carpincho%20Emo%20shift/Emo_shift_travel/docs/character_boss_rework/screenshots/before/before_L3_eco_menor.png) · [Después](file:///c:/Users/jeiro/Documents/Carpincho%20Emo%20shift/Emo_shift_travel/docs/character_boss_rework/screenshots/after/after_L3_eco_menor.png)

### 2.2 L6 — Guardián del Silencio (`guardian`)
- **Silueta y materiales:** Coloso blindado con yelmo-campana de bronce, placas de piedra pizarra agrietadas, emblema de campana pectoral, visor cian y guanteletes sísmicos. Siempre pisa el suelo.
- **Lectura en combate:** Puños alzados con vapor en `prepare`, impacto sísmico bicentrado en `attack`, fracturas luminosas en `hurt`, rodilla al suelo con compuerta pectoral abierta exponiendo el núcleo en `recover`, colapso sentado en `defeat`.
- **Capturas:** [Antes](file:///c:/Users/jeiro/Documents/Carpincho%20Emo%20shift/Emo_shift_travel/docs/character_boss_rework/screenshots/before/before_L6_guardian.png) · [Después](file:///c:/Users/jeiro/Documents/Carpincho%20Emo%20shift/Emo_shift_travel/docs/character_boss_rework/screenshots/after/after_L6_guardian.png)

### 2.3 L9 — Espejo Roto (`espejo`)
- **Silueta y materiales:** Gran espejo ornamental de latón envejecido y volutas de obsidiana, cristal agrietado con vetas doradas *kintsugi*, núcleo prismático violeta y dos esquirlas orbitantes.
- **Lectura en combate:** Esquirlas cargadas en `prepare`, barrido cristalino cian/violeta en `attack`, esquirlas desplazadas en `hurt`, prisma atenuado e inclinado en `recover`, estallido simétrico en fragmentos alrededor de una estrella central en `defeat`. Además se eliminó la asignación de `<canvas>` por frame del antiguo `_renderEspejo`, usando caché estática por `(estado, dirección)`.
- **Capturas:** [Antes](file:///c:/Users/jeiro/Documents/Carpincho%20Emo%20shift/Emo_shift_travel/docs/character_boss_rework/screenshots/before/before_L9_espejo.png) · [Después](file:///c:/Users/jeiro/Documents/Carpincho%20Emo%20shift/Emo_shift_travel/docs/character_boss_rework/screenshots/after/after_L9_espejo.png)

### 2.4 L12 — La Voz Original (`final`)
- **Silueta y materiales:** Figura soberana del umbral con yelmo coronado, túnica índigo y ribetes de latón, gran halo de reloj de estación con números romanos y dos carretes de casete en bronce, más cuatro cintas luminosas con los colores de Ira, Calma, Miedo y Alegría.
- **Lectura en combate:** Brazos abiertos y halo ardiendo en `prepare`, arco prismático cuatricolor en `attack`, descargas doradas en `hurt`, cabeza inclinada mostrando corazón relojero expuesto en `recover`, disolución serena en cuatro haces emocionales en `defeat`.
- **Intros de jefe (`js/34_boss_intro_cinematics.js`):** Se reemplazó el antiguo cuadro plano de `26 × 26` del hablante por el retrato `96 × 96` real de `UnifiedPortraits` (`boss_*` / `nara_*`) junto al nuevo sprite `128 × 128`.
- **Capturas:** [Antes](file:///c:/Users/jeiro/Documents/Carpincho%20Emo%20shift/Emo_shift_travel/docs/character_boss_rework/screenshots/before/before_L12_voz_original.png) · [Después combate](file:///c:/Users/jeiro/Documents/Carpincho%20Emo%20shift/Emo_shift_travel/docs/character_boss_rework/screenshots/after/after_L12_voz_original.png) · [Después intro L12](file:///c:/Users/jeiro/Documents/Carpincho%20Emo%20shift/Emo_shift_travel/docs/character_boss_rework/screenshots/after/after_boss_intro_L12.png)
