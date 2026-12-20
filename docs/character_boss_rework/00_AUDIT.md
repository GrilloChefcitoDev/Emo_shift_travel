# AUDITORÍA PREVIA (FASE 0) — TOMÁS, 4 BOSSES Y BUG DEL AGUA

**Fecha:** 2026-12-20  
**Fuente de verdad confirmada:** raíz del repositorio (`index.html`, `js/`, `css/`, `assets/`).  
**Proceso de build verificado:** `node scripts/sync-build.mjs` (con `--check-only` para validación de sintaxis) y `npm run package:itch`.  
**Respaldo creado antes de editar:** `C:\Users\jeiro\.gemini\antigravity\brain\3ecd71fa-1ac4-4d61-85f5-10c2ff89d2b2\scratch\backup_pre_boss_tomas_water_v6\` (`40` archivos).

## 1. Estado real auditado de Tomás (Recuerdo de Tomás)
- **Módulos activos:** `js/32_brother_npc.js`, `js/44_boss_and_npc_rework.js`, `js/16_cinematics.js`.
- **Sprites anteriores:** `assets/char/brother/idle_{east,west}_00..02.png` (re-procesado a `assets/char/npcs_v2/tomas.png`), heredados de un sprite `48×48` antiguo con silueta tosca, solo 2 frames de respiración mínima, sin ciclo de caminar, sin poses de hablar/escuchar/señalar/preocupación y con un único retrato recortado del sprite pequeño (`assets/portraits/npc_tomas.png`).
- **Canon verificado (obligatorio):** Tomás real está vivo y hospitalizado; la figura en El Andén Cero es el **Recuerdo de Tomás** (presencia subjetiva y afectiva de Nara, no omnisciente ni fantasma de terror).

## 2. Estado real auditado de los 4 Bosses principales
| Nivel | ID real (`bossType`) | Nombre oficial | Hitbox (`js/10_boss.js`) | Arte previo auditado |
|---|---|---|---|---|
| `L3` | `menor` | **Eco Menor** | `78 × 96` (`12 HP`) | `assets/bosses/eco-menor/` (`48×48` antiguo, detalle bajo frente a Nara v2) |
| `L6` | `guardian` | **Guardián del Silencio** | `104 × 108` (`16 HP`) | `assets/bosses/guardian/` (`48×48` antiguo, detalle bajo) |
| `L9` | `espejo` | **Espejo Roto** | `74 × 100` (`12 HP`) | `assets/bosses/espejo/espejo_roto.png` (un solo frame estático inclinado por código) |
| `L12` | `final` | **La Voz Original** | `96 × 118` (`24 HP`) | `assets/bosses/la-voz-original/` (`48×48` antiguo, poco legible frente a Nara v2) |
- **Intros de jefes (`js/34_boss_intro_cinematics.js`):** dibujan al jefe mediante `BOSS_PX_SPRITES.get(type, ...)` y un emblema cuadrado plano en vez del retrato pixel-art del jefe/Nara.

## 3. Reproducción y hallazgo crítico del bug del agua + Calma (`2`)
- **Segunda habilidad identificada por código:** emoción **`calma`** (tecla `2` en `js/03_controls.js`, permite flotar sobre tiles `'W'` y amortiguar caída).
- **Prueba reproducible en `L4` (Estación Marea, tile `'W'` en `(47, 11)`):**
  - En tierra firme (`0_dry_land_baseline`): `0` ticks congelados, **`60 Hz`** reales, `0` cambios de estado, `avg = 14.18 ms`.
  - Flotando en agua con Calma (`2_water_calma_idle_float`): **`59/120` ticks congelados por `hitStop`**, **`31 Hz` efectivos (-48 %)**, **`39` flips de `grounded`** y **`40` oscilaciones `idle ↔ fall`** en 2 segundos (`avg = 17.57 ms`).
  - Caminando sobre agua con Calma (`3_water_calma_walk`): **`54/120` ticks congelados**, **`33 Hz` efectivos**, **`38` oscilaciones `run ↔ fall`**.
- **Capturas "Antes" archivadas:** `docs/character_boss_rework/screenshots/before/` (`before_L1_tomas.png`, `before_L3_eco_menor.png`, `before_L6_guardian.png`, `before_L9_espejo.png`, `before_L12_voz_original.png`).
