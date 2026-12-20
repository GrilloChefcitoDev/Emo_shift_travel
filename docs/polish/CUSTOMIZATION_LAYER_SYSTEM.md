# SISTEMA MODULAR DE PERSONALIZACIÓN POR CAPAS

**Módulos:** `js/43_nara_rework.js` (ensamblado de 6 capas), `js/23_customize.js` (guardarropa interactivo en vivo), `js/06_game_state.js` (persistencia de desbloqueos y selección).

## 1. Arquitectura de 6 capas compartidas
Todas las capas comparten exactamente la rejilla `32 × 36`, el contorno `#141824` y los anclajes dinámicos calculados en `NaraRework._pose(state, frame, facing)`:
- **Capa 0 (Trasera):** melena larga + cola de bufanda con física de onda y levantamiento al correr/caer/hacer dash.
- **Capa 1 (Cuerpo base):** piernas, botas, brazo trasero, cuello y rostro con parpadeo y expresiones.
- **Capa 2 (Atuendo — 8 siluetas reales):** `standard` (chaqueta + walkman en cadera), `longcoat` (gabardina de botones dorados), `shortjacket` (bomber corta), `vest` (chaleco de archivista + camisa), `hoodie` (sudadera con bolsillo y cordones), `berry` (vestido plisado), `station` (uniforme de estación), `starnight` (abrigo constelado).
- **Capa 3 (Cabello frontal):** flequillo y mechones teñidos con la emoción activa.
- **Capa 4 (Bufanda frontal — 7 diseños):** `default`, `red`, `blue`, `green`, `gold`, `purple`, `winter` + auriculares analógicos al costado del cuello.
- **Capa 5 (Accesorio de cabeza — 6 piezas ancladas a `headX, headY - 6`):** `none`, `cap`, `beanie`, `flower`, `crown`, `halo`.

## 2. Garantías verificadas
- Al agacharse (`crouch`), `headY` desciende 6 px y el accesorio desciende exactamente 6 px: **cero flotación**.
- Al girar al Oeste (`facing = -1`), todo el conjunto se voltea coherentemente: la visera de `cap` apunta siempre hacia adelante.
- Hitbox físico de Nara (`18 × 26`) permanece inalterado para todas las combinaciones.
- Todos los desbloqueos previos del jugador se conservan al migrar a `SAVE_VERSION = 11`.
