#!/usr/bin/env node
/**
 * EMO-SHIFT TRAVEL — Reproducible static build & syntax verification script
 * Fuente de verdad única: raíz del repositorio (index.html, css/, js/, assets/).
 * Uso:
 *   node scripts/sync-build.mjs --check-only   # verifica sintaxis de todos los JS cargados + server.js
 *   node scripts/sync-build.mjs                # verifica sintaxis y regenera ./build desde la raíz
 */
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');
const BUILD_DIR = path.join(ROOT, 'build');
const checkOnly = process.argv.includes('--check-only');

const STATIC_FILES = [
  'index.html',
  '404.html',
  'site.webmanifest',
  'LICENSE',
  'vercel.json',
];

const STATIC_DIRS = ['css', 'js', 'assets'];

// Directorios/archivos de desarrollo o comerciales no cargados en runtime (excluidos de ./build; intactos en raíz)
const EXCLUDED_BUILD_PREFIXES = [
  'assets/promo/',                                   // keyart de prensa
  'assets/logos/logo-comercial-banner.png',          // banner comercial 16:9 para página de tienda
  'assets/logos/logo-comercial-itchio-cover.png',    // portada 630x500 para página de itch.io
  'assets/logos/logo-landscape.png',                 // copia horizontal comercial
  'assets/logos/logo-emblema-transparente.png',      // emblema 1024px para press kit
];

function isExcludedFromBuild(relPosix) {
  return EXCLUDED_BUILD_PREFIXES.some(prefix =>
    prefix.endsWith('/') ? relPosix.startsWith(prefix) : relPosix === prefix
  );
}

function getLoadedScripts(indexHtmlPath) {
  const html = fs.readFileSync(indexHtmlPath, 'utf8');
  const scripts = [];
  const re = /<script\s+[^>]*src=["']([^"']+)["']/gi;
  let m;
  while ((m = re.exec(html)) !== null) {
    const src = m[1].split('?')[0];
    if (!/^https?:\/\//i.test(src)) scripts.push(src);
  }
  return scripts;
}

function verifyJsSyntax() {
  const indexPath = path.join(ROOT, 'index.html');
  const scripts = getLoadedScripts(indexPath);
  if (scripts.length === 0) {
    throw new Error('No se encontraron etiquetas <script src=...> en index.html');
  }
  const toCheck = [...scripts];
  if (fs.existsSync(path.join(ROOT, 'server.js'))) toCheck.push('server.js');

  for (const rel of toCheck) {
    const abs = path.join(ROOT, rel);
    if (!fs.existsSync(abs)) {
      throw new Error(`Script referenciado no existe: ${rel}`);
    }
    execFileSync(process.execPath, ['--check', abs], { stdio: 'pipe' });
  }
  console.log(`[check:js] OK — ${toCheck.length} archivos verificados (${scripts.length} cargados por index.html + server.js).`);
  return scripts;
}

function sha256File(filePath) {
  return crypto.createHash('sha256').update(fs.readFileSync(filePath)).digest('hex').slice(0, 12);
}

function syncBuild() {
  verifyJsSyntax();
  if (checkOnly) return;

  fs.mkdirSync(BUILD_DIR, { recursive: true });

  // Limpiar únicamente los directorios y archivos estáticos gestionados dentro de ./build
  let skippedCount = 0;
  for (const dir of STATIC_DIRS) {
    const dstDir = path.join(BUILD_DIR, dir);
    if (fs.existsSync(dstDir)) fs.rmSync(dstDir, { recursive: true, force: true });
    const srcDir = path.join(ROOT, dir);
    if (!fs.existsSync(srcDir)) throw new Error(`Directorio fuente faltante: ${dir}`);
    fs.cpSync(srcDir, dstDir, {
      recursive: true,
      filter: (srcPath) => {
        const rel = path.relative(ROOT, srcPath).replace(/\\/g, '/');
        if (!rel) return true;
        if (isExcludedFromBuild(rel) || isExcludedFromBuild(rel + '/')) {
          skippedCount++;
          return false;
        }
        return true;
      },
    });
  }

  for (const file of STATIC_FILES) {
    const src = path.join(ROOT, file);
    const dst = path.join(BUILD_DIR, file);
    if (!fs.existsSync(src)) throw new Error(`Archivo fuente faltante: ${file}`);
    fs.copyFileSync(src, dst);
  }

  // Verificar paridad SHA-256 en archivos clave
  for (const rel of ['index.html', 'js/01_config.js', 'js/07_player.js', 'js/19_game_loop.js']) {
    const hRoot = sha256File(path.join(ROOT, rel));
    const hBuild = sha256File(path.join(BUILD_DIR, rel));
    if (hRoot !== hBuild) {
      throw new Error(`Paridad fallida tras sincronización en ${rel}: root=${hRoot} build=${hBuild}`);
    }
  }

  console.log(`[build:web] OK — ./build regenerado desde la raíz (index.html sha256=${sha256File(path.join(BUILD_DIR, 'index.html'))}).`);
}

syncBuild();
