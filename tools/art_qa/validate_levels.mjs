#!/usr/bin/env node
/* ============================================================
   EMO-SHIFT TRAVEL — Automated Level, Lore & Progression Validator
   Audits all levels in js/05_levels.js + all lore fragments in
   js/38_lore_fragments.js for:
     • Exact inventory (campaign, bosses, secrets, regions)
     • Spawn (P) & Exit (D) presence + ground support under P
     • Reachability BFS from P to D (considering emotion tiles)
     • Lore fragments inside solid '#' tiles or out of bounds
     • Broken LEVEL_NEXT / next links
   ============================================================ */
import fs from 'fs';
import path from 'path';

const ROOT = process.cwd();
const levelsSrc = fs.readFileSync(path.join(ROOT, 'js', '05_levels.js'), 'utf8');
const loreSrc = fs.readFileSync(path.join(ROOT, 'js', '38_lore_fragments.js'), 'utf8');

const loadLevels = new Function('CFG', levelsSrc + '\nreturn { LEVELS, LEVEL_NEXT: typeof LEVEL_NEXT !== "undefined" ? LEVEL_NEXT : null };');
const { LEVELS, LEVEL_NEXT } = loadLevels({ TILE: 28 });

const loadLore = new Function('window', 'Game', 'saveGame', 'showToast', loreSrc + '\nreturn { LORE_FRAGMENT_CATALOG };');
const { LORE_FRAGMENT_CATALOG } = loadLore({}, {}, () => {}, () => {});

const keys = Object.keys(LEVELS);
const report = {
  totalLevels: keys.length,
  campaignCount: keys.filter(k => !LEVELS[k].isSecret).length,
  secretCount: keys.filter(k => LEVELS[k].isSecret).length,
  bossCount: keys.filter(k => LEVELS[k].isBoss).length,
  levels: [],
  loreIssues: [],
  linkIssues: [],
};

for (const k of keys) {
  const L = LEVELS[k];
  const data = L.data || [];
  const h = data.length;
  const w = h > 0 ? data[0].length : 0;
  const flat = data.join('');
  const cnt = ch => flat.split(ch).length - 1;

  let pPos = null, dPos = null;
  let irregularRows = 0;
  for (let y = 0; y < h; y++) {
    if (data[y].length !== w) irregularRows++;
    for (let x = 0; x < data[y].length; x++) {
      if (data[y][x] === 'P' && !pPos) pPos = { x, y };
      if (data[y][x] === 'D' && !dPos) dPos = { x, y };
    }
  }

  // Check if P has solid support within 4 tiles below
  let spawnGrounded = false;
  if (pPos) {
    for (let dy = 1; dy <= 4 && pPos.y + dy < h; dy++) {
      if (data[pPos.y + dy][pPos.x] === '#' || data[pPos.y + dy][pPos.x] === 'B') {
        spawnGrounded = true; break;
      }
    }
  }

  // Check connectivity BFS (passable = not '#')
  let exitReachable = false;
  if (pPos && dPos) {
    const vis = new Uint8Array(w * h);
    const q = [[pPos.x, pPos.y]];
    vis[pPos.y * w + pPos.x] = 1;
    while (q.length) {
      const [cx, cy] = q.shift();
      if (cx === dPos.x && cy === dPos.y) { exitReachable = true; break; }
      for (const [dx, dy] of [[1,0],[-1,0],[0,1],[0,-1]]) {
        const nx = cx + dx, ny = cy + dy;
        if (nx < 0 || ny < 0 || nx >= w || ny >= h) continue;
        if (vis[ny * w + nx]) continue;
        const ch = data[ny][nx];
        if (ch === '#' || ch === 'X') continue;
        vis[ny * w + nx] = 1;
        q.push([nx, ny]);
      }
    }
  }

  // Check LEVEL_NEXT links
  const rawNext = LEVEL_NEXT && LEVEL_NEXT[k]
    ? (Array.isArray(LEVEL_NEXT[k]) ? LEVEL_NEXT[k] : [LEVEL_NEXT[k]])
    : (L.next ? String(L.next).split(',').map(s => s.trim()).filter(Boolean) : []);
  const nextList = rawNext.flatMap(s => String(s).split(',').map(x => x.trim()).filter(Boolean));
  for (const nk of nextList) {
    if (nk && !LEVELS[nk]) report.linkIssues.push(`${k} -> missing ${nk}`);
  }

  const issues = [];
  if (!pPos) issues.push('MISSING_SPAWN_P');
  if (!dPos) issues.push('MISSING_EXIT_D');
  if (!spawnGrounded) issues.push('UNGROUNDED_SPAWN');
  if (!exitReachable) issues.push('EXIT_UNREACHABLE_BFS');
  if (irregularRows > 0) issues.push(`IRREGULAR_ROWS(${irregularRows})`);

  report.levels.push({
    id: k,
    world: L.world || 1,
    name: L.name,
    emotion: L.emotion || 'ira',
    isBoss: !!L.isBoss,
    bossType: L.bossType || null,
    isSecret: !!L.isSecret,
    size: `${w}x${h}`,
    tiles: {
      F: cnt('F'), R: cnt('R'), E: cnt('E'), C: cnt('C'),
      Q: cnt('Q'), W: cnt('W'), M: cnt('M'), B: cnt('B'),
      H: cnt('H'), J: cnt('J'), V: cnt('V'), X: cnt('X'),
    },
    next: nextList,
    issues,
  });
}

// Audit all Lore Fragments against exact 28px tile coordinates
for (const [fid, f] of Object.entries(LORE_FRAGMENT_CATALOG)) {
  const L = LEVELS[f.level];
  if (!L) {
    report.loreIssues.push({ id: fid, level: f.level, reason: 'LEVEL_NOT_FOUND' });
    continue;
  }
  const tx = Math.floor(f.x / 28);
  const ty = Math.floor(f.y / 28);
  const h = L.data.length, w = L.data[0].length;
  if (tx < 0 || ty < 0 || tx >= w || ty >= h) {
    report.loreIssues.push({ id: fid, level: f.level, x: f.x, y: f.y, tx, ty, mapSize: `${w}x${h}`, reason: 'OUT_OF_BOUNDS' });
    continue;
  }
  const tile = L.data[ty][tx];
  const below = ty + 1 < h ? L.data[ty + 1][tx] : '#';
  if (tile === '#' || tile === 'X') {
    report.loreIssues.push({ id: fid, level: f.level, x: f.x, y: f.y, tx, ty, tile, below, reason: `INSIDE_${tile === '#' ? 'SOLID' : 'HAZARD'}` });
  }
}

console.log(`LEVELS: ${report.totalLevels} (${report.campaignCount} campaign, ${report.secretCount} secret, ${report.bossCount} bosses)`);
console.log(`LINK_ISSUES: ${report.linkIssues.length}`, report.linkIssues);
console.log(`LORE_ISSUES: ${report.loreIssues.length}`);
for (const li of report.loreIssues) console.log('  LORE:', JSON.stringify(li));
const levelProblems = report.levels.filter(l => l.issues.length > 0);
console.log(`LEVEL_ISSUES: ${levelProblems.length}`);
for (const lp of levelProblems) console.log('  LEVEL:', lp.id, lp.issues);

// Print compact summary table
console.log('\n--- LEVEL SUMMARY ---');
for (const l of report.levels) {
  const t = l.tiles;
  console.log(
    `${l.id.padEnd(4)} W${l.world} ${l.emotion.padEnd(7)} ${l.size.padEnd(6)} ` +
    `F:${t.F} R:${t.R} E:${t.E} C:${t.C} Q:${t.Q} W:${t.W} M:${t.M} B:${t.B} H:${t.H} J:${t.J} V:${t.V} X:${t.X}` +
    (l.isBoss ? ` [BOSS:${l.bossType}]` : '') +
    (l.isSecret ? ' [SECRET]' : '') +
    ` | ${l.name}`
  );
}
