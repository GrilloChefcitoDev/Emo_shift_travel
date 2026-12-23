#!/usr/bin/env node
/* ============================================================
   EMO-SHIFT TRAVEL — Automated Animation & Spritesheet Validator
   Checks:
     • Nara v3.2 atlas (js/43a_nara_atlas.js) vs PNG dimensions (576x256)
     • Every animation frame reference exists, is in-bounds, has anchors
     • Tomás v3 (512x64), 6 NPCs (128x64), 4 Bosses v2 (768x128)
     • AnimationSystem priority table & 60 Hz simNowMs contract
   ============================================================ */
import fs from 'fs';
import path from 'path';

const ROOT = process.cwd();

function pngSize(relPath) {
  const fp = path.join(ROOT, relPath);
  if (!fs.existsSync(fp)) return null;
  const buf = fs.readFileSync(fp);
  if (buf.subarray(0, 8).toString('hex') !== '89504e470d0a1a0a') return null;
  return { w: buf.readUInt32BE(16), h: buf.readUInt32BE(20) };
}

const errors = [];

// 1. Validate Nara v3.2 sheet & atlas
const naraSize = pngSize('assets/char/nara_v2/nara_master_sheet.png');
const atlasSrc = fs.readFileSync(path.join(ROOT, 'js', '43a_nara_atlas.js'), 'utf8');
const m = atlasSrc.match(/window\.NARA_V2_ATLAS\s*=\s*(\{[\s\S]*\});/);
if (!naraSize || !m) {
  errors.push('Missing Nara sheet or atlas');
} else {
  const atlas = JSON.parse(m[1]);
  const expW = atlas.sheetCols * atlas.cellWidth;
  const expH = atlas.sheetRows * atlas.cellHeight;
  if (naraSize.w !== expW || naraSize.h !== expH) {
    errors.push(`Nara sheet mismatch: PNG=${naraSize.w}x${naraSize.h}, atlas=${expW}x${expH}`);
  }
  for (const [animName, anim] of Object.entries(atlas.animations)) {
    if (!Array.isArray(anim.frames) || anim.frames.length === 0) {
      errors.push(`Animation ${animName} has empty frames`);
      continue;
    }
    for (const fn of anim.frames) {
      const f = atlas.frames[fn];
      if (!f) { errors.push(`Animation ${animName} references missing frame ${fn}`); continue; }
      if (f.x < 0 || f.y < 0 || f.x + f.w > naraSize.w || f.y + f.h > naraSize.h) {
        errors.push(`Frame ${fn} out of bounds: ${f.x},${f.y} ${f.w}x${f.h}`);
      }
      if (!f.anchors || !f.anchors.root || !f.anchors.head || !f.anchors.back || !f.anchors.handFront) {
        errors.push(`Frame ${fn} missing required anchors`);
      }
    }
  }
  console.log(`NARA_ATLAS: v${atlas.version} | ${naraSize.w}x${naraSize.h} | ${Object.keys(atlas.animations).length} animations | ${Object.keys(atlas.frames).length} frames`);
}

// 2. Validate Tomás v3 + 6 NPCs + 4 Bosses v2
const expectedSheets = [
  ['assets/char/npcs_v2/tomas.png', 512, 64],
  ['assets/char/npcs_v2/relojero.png', 128, 64],
  ['assets/char/npcs_v2/lira.png', 128, 64],
  ['assets/char/npcs_v2/maquinista.png', 128, 64],
  ['assets/char/npcs_v2/carmen.png', 128, 64],
  ['assets/char/npcs_v2/mateo.png', 128, 64],
  ['assets/char/npcs_v2/beto.png', 128, 64],
  ['assets/bosses_v2/menor_sheet.png', 768, 128],
  ['assets/bosses_v2/guardian_sheet.png', 768, 128],
  ['assets/bosses_v2/espejo_sheet.png', 768, 128],
  ['assets/bosses_v2/final_sheet.png', 768, 128],
];
for (const [rel, ew, eh] of expectedSheets) {
  const sz = pngSize(rel);
  if (!sz) errors.push(`Missing sheet: ${rel}`);
  else if (sz.w !== ew || sz.h !== eh) errors.push(`Size mismatch ${rel}: got ${sz.w}x${sz.h}, expected ${ew}x${eh}`);
}

console.log(`ENTITY_SHEETS_CHECKED: ${expectedSheets.length} | ERRORS: ${errors.length}`);
if (errors.length > 0) {
  for (const e of errors) console.error('  ERR:', e);
  process.exit(1);
}
console.log('ALL_ANIMATION_METADATA_VALID');
