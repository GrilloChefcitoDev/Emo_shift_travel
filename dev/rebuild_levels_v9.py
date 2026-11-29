#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Normaliza + valida los niveles (JSON exportado por Node) y REGENERA
05_levels.js completo y limpio. Genera el JS con comentarios por nivel.
"""
import io, json, re, sys
from collections import deque

import os
HERE = os.path.dirname(os.path.abspath(__file__))
JSON_PATH = os.path.join(HERE, '..', 'scripts', 'levels_v9.json')
JS_PATH   = os.path.join(HERE, '..', 'js', '05_levels.js')
W, H = 120, 18
SOLID_LIKE = ('#', 'W', 'X')

def normalize_level(data):
    out = []
    for y in range(H):
        row = data[y] if y < len(data) else ''
        if len(row) < W:
            tail = row[-1] if row else '.'
            pad = tail if tail in SOLID_LIKE else '.'
            row = row + pad * (W - len(row))
        else:
            row = row[:W]
        out.append(row)
    return out

# ---------------------------------------------------------------- BFS
def build_solver(data):
    Hh, Ww = len(data), len(data[0])
    def get(x, y):
        if x < 0 or x >= Ww or y < 0 or y >= Hh: return '.'
        return data[y][x]
    def solid_base(x, y, abil):
        t = get(x, y)
        if t == '#': return True
        if t == 'B' and 'dash' not in abil: return True
        if t == 'H' and 'miedo' not in abil: return True
        if t == 'Y' and 'crystal' not in abil: return True
        if t == 'G' and 'gate' not in abil: return True
        return False
    def reachable(start, abil):
        seen = set([start]); q = deque([start])
        while q:
            x, y = q.popleft()
            below = get(x, y+1)
            inside_wind = get(x, y) == '^'
            on_ground = solid_base(x, y+1, abil) or below in ('W','Y','G','B','H','J')
            moves = []
            # v9: dentro de la corriente (^) y con ALEGRÍA subes desviando
            if inside_wind and 'alegria' in abil:
                for dx in (-3,-2,-1,0,1,2,3):
                    moves.append((x+dx, y-1))
            if on_ground:
                moves += [(x-1,y),(x+1,y)]
                max_dy = 7 if 'djump' in abil else 4
                for dy in range(0, max_dy+1):
                    for dx in range(-5, 6):
                        if dy == 0 and dx == 0: continue
                        moves.append((x+dx, y-dy))
                if below == 'J':
                    for dy in range(1, 8):
                        for dx in range(-3, 4):
                            if abs(dx) + dy <= 7: moves.append((x+dx, y-dy))
            else:
                moves += [(x+dx, y+1) for dx in (-2,-1,0,1,2)]
            if 'valve' in abil:
                for dx in (-1,0,1):
                    if get(x+dx, y) == 'V':
                        for dy in range(1, 6):
                            moves.append((x+dx, y-dy))
            for nx, ny in moves:
                if nx < 0 or nx >= Ww or ny >= Hh: continue
                if (nx,ny) in seen: continue
                if solid_base(nx,ny,abil): continue
                if solid_base(nx,ny-1,abil) and (nx,ny)!=start: continue
                seen.add((nx,ny)); q.append((nx,ny))
        return seen
    return reachable

def validate(key, data):
    problems = []
    P = [(x,y) for y,row in enumerate(data) for x,c in enumerate(row) if c=='P']
    D = [(x,y) for y,row in enumerate(data) for x,c in enumerate(row) if c=='D']
    F = [(x,y) for y,row in enumerate(data) for x,c in enumerate(row) if c=='F']
    if len(P) != 1: problems.append(f'P={len(P)}')
    if len(D) < 1: problems.append('D=0')
    if problems: return problems
    reach_full = build_solver(data)(P[0], {'dash','miedo','crystal','gate','alegria','valve','djump'})
    if D[0] not in reach_full:
        problems.append('D inalcanzable')
    for f in F:
        if f not in reach_full:
            problems.append(f'F inalcanzable @({f[0]},{f[1]})')
    return problems

# ---------------------------------------------------------------- main
levels = json.load(io.open(JSON_PATH, encoding='utf-8'))
report = {}
for k, lvl in levels.items():
    lvl['data'] = normalize_level(lvl['data'])
    report[k] = validate(k, lvl['data'])

# ---- regenera 05_levels.js ----
out = io.open(JS_PATH, 'w', encoding='utf-8')
out.write(u'''/* ============================================================
   EMO-SHIFT TRAVEL v9.0 — MÓDULO 5: NIVELES (22 mapas)
   ------------------------------------------------------------
   Definición ASCII de TODOS los mapas. Cada carácter es un tile
   de 28 px (ver 08_tiles.js para las reglas de cada letra):

     .  aire            #  suelo sólido    B  barrera rompible (dash IRA)
     H  plataforma oculta (solo MIEDO)     Y  cristal frágil (se quiebra)
     G  compuerta (botón O la abre)        O  botón de presión
     Z  interruptor de emoción             J  resorte (impulso alto)
     W  agua (CALMA flota sobre ella)      ^  corriente de viento (ALEGRÍA)
     V  válvula (IRA calienta → vapor)     X  pinchos (muerte)
     F  fragmento de memoria               C  checkpoint (farol)
     E  enemigo (criatura del nivel)       T  farol decorativo
     P  punto de aparición                 D  puerta de salida

   REGLAS DE DISEÑO (validadas con BFS en scripts/validate_levels_v9.py):
   - Salto normal: hasta ~3.7 tiles de alto / ~5 de ancho.
   - Doble salto (ALEGRÍA): +3 tiles más.
   - Resorte (J): hasta ~6 tiles.
   - Todos los F y la puerta D son alcanzables desde P.

   PARA EDITAR UN MAPA: modifica las cadenas (todas de 120 columnas)
   y corre el validador para confirmar que sigue siendo completable.
   ============================================================ */
"use strict";
const LEVELS = {
''')
WORLDS = {1:'MUNDO 1 · EL ANDÉN', 2:'MUNDO 2 · LA MAREA', 3:'MUNDO 3 · EL VOLTAJE', 4:'MUNDO 4 · LA BRISA'}
last_world = None
for k, lvl in levels.items():
    if lvl.get('world') != last_world and not lvl.get('isSecret'):
        last_world = lvl.get('world')
        out.write(u'  // ── %s ──\n' % WORLDS.get(last_world, 'MUNDO ' + str(last_world)))
    flags = []
    if lvl.get('isBoss'): flags.append('isBoss:true')
    if lvl.get('bossType'): flags.append("bossType:'%s'" % lvl['bossType'])
    if lvl.get('isFinal'): flags.append('isFinal:true')
    if lvl.get('isCampaignFinal'): flags.append('isCampaignFinal:true')
    if lvl.get('isSecret'): flags.append('isSecret:true')
    if lvl.get('next'): flags.append('next:' + json.dumps(lvl['next']))
    flagstr = (', ' + ', '.join(flags)) if flags else ''
    out.write(u"  %s: {  name:%s, subtitle:%s, emotion:'%s', music:'%s', world:%s%s,\n" % (
        k, json.dumps(lvl['name'], ensure_ascii=False), json.dumps(lvl.get('subtitle',''), ensure_ascii=False),
        lvl['emotion'], lvl.get('music') or lvl['emotion'], lvl.get('world',1), flagstr))
    out.write(u'    data:[\n')
    for r in lvl['data']:
        out.write(u'    "%s",\n' % r)
    out.write(u'    ],\n')
    intro = lvl.get('intro') or []
    parts = []
    for line in intro:
        parts.append(u"{speaker:%s,text:%s}" % (json.dumps(line['speaker'], ensure_ascii=False), json.dumps(line['text'], ensure_ascii=False)))
    out.write(u'    intro:[%s],\n' % u','.join(parts))
    out.write(u"    tip:%s\n  },\n" % json.dumps(lvl.get('tip',''), ensure_ascii=False))
out.write(u'};\n')
out.close()

print('=== INFORME DE VALIDACIÓN (tras normalizar) ===')
all_ok = True
for k, lvl in levels.items():
    probs = report[k]
    if probs: all_ok = False
    print(('OK ' if not probs else 'FIX'), k.ljust(4), lvl['name'][:28].ljust(30), '; '.join(probs))
print()
print('RESULTADO:', 'TODOS LOS MAPAS VÁLIDOS' if all_ok else 'HAY PROBLEMAS QUE REVISAR')
