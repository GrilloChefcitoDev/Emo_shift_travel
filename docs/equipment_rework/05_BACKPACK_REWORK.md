# 05 — Rediseño de la Mochila de Viaje

- **Asset fuente:** generado de forma reproducible por `tools/rebuild_nara_equipment.mjs` → `assets/char/nara_v2/accessories/backpack.png` (`12×17 px`) e icono `assets/char/nara_v2/icons/backpack.png` (`32×32 px`).
- **Perspectiva y volumen:** perfil 3/4 esbelto con paleta de 4 tonos de cuero cálido (`#3d2219`, `#5c3324`, `#854c35`, `#b36e4c`, `#d4956a`), hebilla de latón (`#e8c468`) y manta enrollada superior sujeta físicamente con dos correas oscuras integradas a la tapa.
- **Unión física:** borde derecho ajustado detrás de la columna (`offsetX: 3, offsetY: -1, pivotX: 11, pivotY: 8`) + correa intercalada sobre el hombro en Capa 2 (`_drawBackpackStrap`).
- **Movimiento secundario:** ligero asentamiento con peso físico según estado (`walk`, `run`, `dash`, `jump`, `fall`, `land`, `crouch`), `0` vibración en reposo.
