# 02 — Reporte de Causas Raíz

1. **Perspectiva incompatible de la mochila:** el sprite anterior (`16×19`) estaba proyectado de frente y sobresalía demasiado en horizontal, creando separación visual respecto al torso 3/4 de Nara.
2. **Ausencia de capa intercalada de correa:** al dibujarse toda la mochila únicamente en la capa trasera (`behind_body`), no había señal visual de sujeción sobre el hombro/chaqueta.
3. **Bulto superior sin atadura visible:** la manta enrollada superior carecía de correas oscuras de sujeción integradas a la solapa de cuero.
4. **Anclajes y sprites desiguales en otros implementos:** `beanie.png` y `cassette.png` tenían baja definición/silueta blanda, y `lantern.png` colgaba desde un `offsetY` demasiado bajo tocando la línea de suelo.
