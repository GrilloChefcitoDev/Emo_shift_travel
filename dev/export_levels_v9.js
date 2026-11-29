#!/usr/bin/env node
// Exporta LEVELS de 05_levels.js a JSON para el validador Python.
const fs = require('fs');
const path = require('path');
const src = fs.readFileSync(path.join(__dirname, '..', 'js', '05_levels.js'), 'utf8');
eval(src.replace('const LEVELS', 'globalThis.LEVELS'));
const out = {};
for(const [k, v] of Object.entries(LEVELS)){
  out[k] = {
    name: v.name, subtitle: v.subtitle || '', emotion: v.emotion,
    music: v.music || v.emotion, world: v.world || 1,
    isBoss: !!v.isBoss, bossType: v.bossType || null, isFinal: !!v.isFinal,
    isCampaignFinal: !!v.isCampaignFinal,
    isSecret: !!v.isSecret, next: v.next || null,
    intro: v.intro || [], tip: v.tip || '',
    data: v.data,
  };
}
fs.writeFileSync(path.join(__dirname, '..', 'scripts', 'levels_v9.json'), JSON.stringify(out, null, 1));
console.log('exportados', Object.keys(out).length, 'niveles');
