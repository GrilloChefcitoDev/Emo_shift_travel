# GUÍA DE COMPILACIÓN Y DESPLIEGUE (VERCEL, ITCH.IO Y GITHUB PAGES)

## 1. Fuente única de verdad
- **Fuente única editable:** raíz del repositorio (`index.html`, `404.html`, `site.webmanifest`, `css/`, `js/`, `assets/`).
- **Carpetas generadas (NO editar manualmente):**
  - `./build` — salida estática para **Vercel** y **GitHub Pages**.
  - `./dist/emo-shift-travel-itchio.zip` — paquete HTML5 listo para subir a **itch.io**.

---

## 2. Comandos reproducibles
```bash
# 1. Regenerar ./build desde la raíz y verificar hashes SHA-256
npm run build:web

# 2. Verificar sin modificar archivos que ./build coincide 1:1 con la raíz
npm run verify:build

# 3. Generar y validar el paquete ZIP HTML5 para itch.io
npm run package:itch

# 4. Probar localmente el artefacto de producción ./build
npx serve build
```

---

## 3. Despliegue en Vercel (`vercel.json`)
Configuración vigente en `vercel.json`:
- `"framework": null`
- `"buildCommand": "npm run build:web"`
- `"outputDirectory": "build"`
- Cabeceras de seguridad y embebido (`frame-ancestors` compatible con itch.io) y `Cache-Control: public, max-age=0, must-revalidate` en HTML/JS/CSS para evitar versiones viejas en caché tras desplegar.

**Pasos para el autor en Vercel:**
1. Subir (`git push` o carga al repositorio de GitHub conectado a Vercel) los archivos actualizados de la raíz y `vercel.json`.
2. Verificar en Vercel Project Settings que **Output Directory** no esté sobrescrito manualmente en el panel (o dejarlo en `build` / vacío para que lea `vercel.json`).
3. Ejecutar **Redeploy** (sin caché) y abrir la URL de producción.

---

## 4. Publicación en itch.io (HTML5 ZIP)
El script `scripts/package-itch.mjs` regenera `./build`, comprime el contenido directamente en `dist/emo-shift-travel-itchio.zip` con **`index.html` en la raíz del ZIP** (sin carpeta contenedora extra) y valida automáticamente los límites vigentes de itch.io:
- `index.html` presente en la raíz exacta del ZIP.
- Todas las rutas relativas y sensibles a mayúsculas/minúsculas.
- `< 1.000` archivos extraídos.
- `< 500 MB` descomprimidos.
- Todas las rutas `< 240` caracteres.
- Sin archivos de desarrollo, respaldos, `node_modules`, `docs/` ni ZIP históricos.

**Pasos para el autor en itch.io:**
1. Ir al dashboard del proyecto en itch.io → **Uploads** → subir `dist/emo-shift-travel-itchio.zip`.
2. Marcar **"This file will be played in the browser"**.
3. Configurar viewport recomendado: `960 × 540` px (con botón de pantalla completa activado).
4. Guardar y probar desde la vista previa de itch.io.

---

## 5. GitHub Pages
`.github/workflows/deploy-pages.yml` publica exactamente el contenido sincronizado desde la misma raíz/build sin copias divergentes.
