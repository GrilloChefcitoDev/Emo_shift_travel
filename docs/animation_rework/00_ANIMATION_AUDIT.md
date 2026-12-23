# Auditoría y Causas Raíz de Animación — EMO-SHIFT TRAVEL (v3.2)

- **Respaldo previo:** `C:\Users\jeiro\.gemini\antigravity\brain\3ecd71fa-1ac4-4d61-85f5-10c2ff89d2b2\scratch\backup_pre_anim_rework_v10` (`60` archivos).
- **Fuente única de verdad:** raíz del repositorio (`index.html`, `js/`, `css/`, `assets/`).

## Causas raíz identificadas y resueltas
1. **Piernas sin alternancia visual en `walk`/`run`:** `walk_3/4` y `run_3/4` alternaban brazos pero mantenían el mismo sombreado de piernas, produciendo sensación de salto en una sola pierna. Corregido en `tools/repair_nara_sheet.mjs` (`v3.2`) con intercambio clásico 16-bit de profundidad pierna cercana/lejana preservando todas las botas apuntando hacia adelante.
2. **Mezcla de `walk` dentro del agua con Calma:** `07_player.js` conmutaba a `'walk'` al moverse sobre agua en Calma. Corregido en `js/47_animation_system.js`: `waterFloating` permanece estrictamente en `'float'` con inclinación suave de deslizamiento (`p.vx * 0.018`).
3. **Agachado (`crouch`) vibrando en reposo:** `p.crouchFrame` avanzaba incluso con `vx === 0`. Ahora mantiene `crouch_0` quieto y alterna `crouch_0`/`crouch_1` solo al desplazarse agachado (`|vx| > 0.25`).
4. **Dash cortado antes de recuperación (`dash_2`):** El mapeo temporal por `fps: 16` agotaba `dashTimer` antes de alcanzar `dash_2`. Ahora `AnimationSystem.getPlayerAnimTime(p)` normaliza `dashElapsed / dashTotal` para recorrer `dash_0 → dash_1 → dash_2` de forma determinista.
5. **Reloj de jefes ligado a `performance.now()`:** `js/38_boss_animations.js` avanzaba por reloj de pared, desincronizándose al pausar o cambiar FPS. Sustituido por `AnimationSystem.simNowMs()` (`Game.time * 1000 / 60`).
6. **Emisión de partículas dentro de `render()`:** `js/14_render.js` llamaba a `spawnParticle()` desde `drawEnemyCreature()`, duplicando efectos a 120 Hz. Protegido a máximo 1 emisión por tick de simulación (`Game.state === 'playing' && _lastTick !== Game.time`).
7. **Lógica de estados dispersa:** Centralizada en `js/47_animation_system.js` (`AnimationSystem`) con tabla explícita de prioridades, eventos de pisada sincronizados con frames de contacto (`idx === 0 || idx === 3`) y separación estricta de `drawCinematicActor`.
