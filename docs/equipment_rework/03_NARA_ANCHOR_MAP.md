# 03 — Mapa de Pivotes y Anclajes de Nara

- **Celda maestra:** `64 × 64 px` · **Origen raíz (suelo):** `(32, 58)` · **Hitbox física intacta:** `18 × 26` / `18 × 16`.
- **Anclajes anatómicos por frame (`js/43a_nara_atlas.js`):** `root`, `feet`, `pelvis`, `waist`, `torso`, `back` (`x = torso.x - 6`, estable ±1 px), `neck`, `head`, `handBack`, `handFront`.
- **Perfiles centralizados (`NaraRework.EQUIPMENT_PROFILES` en `js/43_nara_rework.js`):**
  - `backpack`: `anchor: 'back'`, `w: 12, h: 17, pivotX: 11, pivotY: 8, offsetX: 3, offsetY: -1, hasStrap: true`
  - `beanie`: `anchor: 'head'`, `w: 18, h: 12, pivotX: 9, pivotY: 10, offsetX: 0, offsetY: 5`
  - `cap`: `anchor: 'head'`, `w: 22, h: 14, pivotX: 10, pivotY: 11, offsetX: 1, offsetY: 4`
  - `flower`: `anchor: 'head'`, `w: 12, h: 12, pivotX: 6, pivotY: 6, offsetX: -5, offsetY: 5`
  - `crown`: `anchor: 'head'`, `w: 17, h: 12, pivotX: 9, pivotY: 10, offsetX: 0, offsetY: 3`
  - `halo`: `anchor: 'head'`, `w: 22, h: 9, pivotX: 11, pivotY: 6, offsetX: 0, offsetY: -4`
  - `cassette`: `anchor: 'handFront'`, `w: 9, h: 7, pivotX: 4, pivotY: 4, offsetX: 1, offsetY: -1`
  - `lantern`: `anchor: 'handFront'`, `w: 10, h: 13, pivotX: 5, pivotY: 2, offsetX: 1, offsetY: -2`
  - `shield`: `anchor: 'handFront'`, `w: 14, h: 16, pivotX: 7, pivotY: 8, offsetX: 1, offsetY: -1`
- **Flip izquierda/derecha:** aplicado una sola vez sobre el contexto raíz (`ctx2.scale(-1, 1)`), manteniendo la mochila siempre en la espalda y la correa en el hombro visible.
