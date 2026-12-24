# 04 — Orden de Capas de Renderizado (`NaraRework.draw`)

Todas las capas comparten la transformación raíz única anclada en `(cx, footY)`:

1. **Capa 0 (`behind_body`):** Cuerpo de la mochila de viaje (perfil 3/4 con manta atada) + movimiento secundario sutil (`_getBackpackMotion`).
2. **Capa 1 (`body`):** Sprite base de Nara con tinte semántico 4-tonos (cabello emocional, bufanda, atuendo y detalles estructurales).
3. **Capa 2 (`over_torso`):** Correa de hombro de cuero con hebilla de latón (`_drawBackpackStrap`), ubicada sobre el hombro/chaqueta y siempre por debajo del cuello/bufanda.
4. **Capa 3 (`hit_flash`):** Destello limpio de impacto (`source-atop`).
5. **Capa 4 (`in_hand`):** Objeto sostenido en mano delantera (`cassette`, `potion`, `shield`, `lantern`, `note`).
6. **Capa 5 (`over_head`):** Accesorio de cabeza (`cap`, `beanie`, `flower`, `crown`, `halo`).
7. **Capa 6 (`debug`):** Overlay opcional de depuración QA (solo activo en modo dev/QA).
