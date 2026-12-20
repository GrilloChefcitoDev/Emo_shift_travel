# INVENTARIO Y CLASIFICACIÓN DE ASSETS — EMO-SHIFT TRAVEL

**Política aplicada (Objetivo 7):** Ningún recurso original del autor ni archivo histórico ZIP fue eliminado de la raíz. Cada familia de recursos fue auditada y clasificada.

---

## 1. Tabla maestra de activos
| Recurso / Carpeta | Tipo | Cantidad aprox. | Clasificación | Estado y motivo |
|---|---|---|---|---|
| `assets/ui/logo.png` (`1408×768`) | Identidad / Logo | 1 | **Conservar** | Logo oficial de EMO-SHIFT TRAVEL por Grillo Studio; protagonista único del menú principal. |
| `assets/logos/favicon-64.png`, `apple-touch-icon.png` | Iconos web | 2 | **Conservar** | Usados en `index.html`, `404.html` y `site.webmanifest`. |
| `assets/logos/logo-landscape.png`, `logo-256.png` | Logos secundarios | 2 | **Archivar** | Retirados del DOM para evitar duplicidad de logos en menú y cinemáticas; preservados en disco. |
| `assets/fonts/Silkscreen-Regular.ttf`, `Silkscreen-Bold.ttf` | Tipografía | 2 | **Conservar** | Fuente pixel-art principal (Jason Kottke, SIL OFL 1.1), acreditada en Créditos. |
| `assets/ui/hearts/heart-*.svg` | HUD pixel-art | 5 | **Conservar** | Estados de salud (`whole`, `bandaged`, `cracked`, `critical`, `empty`). |
| `assets/char/*.png` (Nara PNGs) | Sprites Nara | ~60+ | **Adaptar** | Conservados como base y extendidos con recoloración pixel-exacta de atuendos/bufandas + anclaje de gorros (`js/05c3_nara_png.js`). |
| `assets/char/brother/idle_*.png` | Sprites NPC | 6 | **Adaptar** | Base del Eco de Tomás y almas del Andén con diferenciación cromática e insignias (`js/32_brother_npc.js`). |
| `assets/enemies/*.png` | Sprites enemigos | 8 especies | **Adaptar** | Conservados con halo de legibilidad + añadidos renderizadores pixel-art nativos para `centella` y `centinela` (`js/14_render.js`). |
| `assets/bosses/` | Sprites jefes | 4 jefes | **Conservar** | Renderizados con `js/35_boss_sprites.js` y `js/38_boss_animations.js`. |
| `assets/musica/*.mp3` | Música | 11 pistas | **Conservar** | Composiciones originales del proyecto (Google Flow Music / autor) con crossfade y limitador (`js/02_audio.js`). |
| `EmoShiftTravel_v13.28.zip` | Respaldo histórico | 1 | **Archivar** | Intacto en la raíz; excluido de `build/` y del ZIP de itch.io. |
| `docs/redesign/*` | Docs ciclo anterior | ~25 | **Archivar** | Conservados como trazabilidad histórica; la documentación vigente de producción es `docs/rebuild/`. |

---

## 2. Licencias y atribuciones
- **Arte original, guion y código:** © Grillo Studio / Jhon Didier Urbano Hernandez.
- **Tipografía Silkscreen:** Jason Kottke — SIL Open Font License 1.1 (`assets/fonts/`).
- **Audio:** Pistas en `assets/musica/` atribuidas al proyecto / Google Flow Music (sin música protegida de terceros ni referencias a series con derechos de autor).
- **Pendiente exclusivo del autor:** completar el registro de licencias de cualquier recurso puntual descargado previamente de itch.io antes de monetizar comercialmente.
