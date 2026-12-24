# EMO-SHIFT TRAVEL — El Andén Cero

**Grillo Studio · Concepto, historia y dirección: Jhon Didier Urbano Hernandez**

Videojuego 2D HTML5 Canvas de plataformas, acción, exploración y aventura narrativa en español latinoamericano (`960 × 540` lógico, tiles `28 × 28 px`, simulación fija `60 Hz`).

En coma tras un accidente bajo la lluvia, Nara despierta en **El Andén Cero** —un umbral entre la mente, la vida y la muerte mantenido por la música de una cinta de casete que su hermano Tomás reproduce en sus auriculares en el hospital—. A lo largo de **24 niveles de campaña/ruta**, **6 niveles secretos**, **4 jefes**, **10 especies enemigas**, **4 almas perdidas** y **decisiones con consecuencias**, Nara domina **Ira**, **Calma**, **Miedo** y **Alegría** para reconstruir sus recuerdos y elegir entre **3 finales**.

---

## Ejecutar, compilar y publicar

La **raíz del repositorio** (`index.html`, `404.html`, `site.webmanifest`, `css/`, `js/`, `assets/`) es la **única fuente de verdad**. Nunca edites `./build` manualmente.

```bash
# Verificar sintaxis de todos los módulos JS cargados + server.js
npm run check:js

# Regenerar la salida estática ./build (usada por Vercel y GitHub Pages)
npm run build:web

# Generar y validar el paquete HTML5 ZIP para itch.io (dist/emo-shift-travel-itchio.zip)
npm run package:itch

# Probar localmente el servidor incluido
npm start
```

### Publicación
- **Vercel:** configurado en `vercel.json` (`framework: null`, `buildCommand: "npm run build:web"`, `outputDirectory: "build"`).
- **itch.io:** subir `dist/emo-shift-travel-itchio.zip` (`index.html` en la raíz del ZIP, rutas relativas, validación automática de límites itch.io).
- **GitHub Pages:** `.github/workflows/deploy-pages.yml` publica la misma build regenerada.

---

## Documentación de producción (`docs/rebuild/`)

La documentación técnica, narrativa, artística y de QA vigente se encuentra en `docs/rebuild/` (18 documentos maestros):
- [GDD Maestro](docs/rebuild/GDD_MAESTRO.md) · [Biblia Narrativa](docs/rebuild/BIBLIA_NARRATIVA.md) · [Guion Completo](docs/rebuild/GUION_COMPLETO.md)
- [Dirección Artística Pixel Art](docs/rebuild/DIRECCION_ARTISTICA_PIXELART.md) · [Inventario de Assets](docs/rebuild/INVENTARIO_DE_ASSETS.md)
- [Mapa del Mundo](docs/rebuild/MAPA_DEL_MUNDO.md) · [Grafo de Progresión](docs/rebuild/GRAFO_DE_PROGRESION.md) · [Level Design (30 niveles)](docs/rebuild/LEVEL_DESIGN.md)
- [Mecánicas de Emociones](docs/rebuild/MECANICAS_DE_EMOCIONES.md) · [Bestiario (10 especies)](docs/rebuild/BESTIARIO.md) · [Biblia de Jefes](docs/rebuild/BIBLIA_DE_JEFES.md)
- [NPC y Diálogos](docs/rebuild/NPC_Y_DIALOGOS.md) · [Guía UI/UX](docs/rebuild/UI_UX_GUIDE.md) · [Arquitectura Técnica](docs/rebuild/ARQUITECTURA_TECNICA.md)
- [Plan de Pruebas (27 checks)](docs/rebuild/PLAN_DE_PRUEBAS.md) · [Bug Tracker](docs/rebuild/BUG_TRACKER.md) · [Deployment](docs/rebuild/DEPLOYMENT.md) · [Changelog](docs/rebuild/CHANGELOG.md)

## Licencias y créditos
- **Tipografía Silkscreen:** Jason Kottke — SIL Open Font License 1.1 (`assets/fonts/`).
- **Audio:** pistas originales del proyecto en `assets/musica/`.
- © 2026 Grillo Studio.
