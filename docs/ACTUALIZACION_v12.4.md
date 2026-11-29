# EMO-SHIFT TRAVEL v12.4 — Farolín y rutas aterrizadas

> > Estado vigente: v13.0. Este documento conserva su valor histórico; los cambios actuales están en [ACTUALIZACION_v13.0.md](ACTUALIZACION_v13.0.md).

Revisión de criaturas y colocación de entidades · 27 de octubre de 2026

## Reemplazo del Vigía

La silueta humanoide que aparecía como enemigo fue retirada del juego y
reemplazada por Farolín: una criatura original, baja y terrestre, con cuerpo
musgoso, cuatro patas y una luz cálida. Se dibuja con pixel-art propio y dos
poses. El arte antiguo ya no está conectado al registro de enemigos.

## Anclaje y ubicaciones

- Los PNG terrestres ahora se dibujan desde la línea de los pies, no desde una
  coordenada superior interpretada como centro; esto evita que parezcan flotar.
- Se auditaron los 25 mapas: los siete NPCs, los 88 puntos de aparición de
  enemigos y los marcadores de checkpoints y faroles tienen una superficie de
  apoyo.
- Se normalizaron 45 filas con anchos irregulares para que los 25 mapas tengan
  una cuadrícula uniforme de 120 columnas.
- Se revisaron válvulas, resortes, tiendas, botones, interruptores y puntos de
  aparición; no tienen marcadores suspendidos sobre aire.
- Se bajaron los voladores fuera del alcance normal de salto en L6, L7 y L8.
- El Farolín de L14 ahora aparece sobre una plataforma alcanzable.
- Faroles y checkpoints que estaban sobre huecos se trasladaron a suelo o a
  plataformas próximas.

La comprobación fue estática sobre los mapas y el código. No se ejecutó una
partida completa. Nara y su movimiento permanecen intactos.


