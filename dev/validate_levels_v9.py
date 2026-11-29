#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Valida de forma READ-ONLY todos los niveles de EMO-SHIFT TRAVEL.

Los mapas se evalúan con el runtime de JavaScript para admitir generadores
de escenarios; este programa nunca normaliza ni escribe archivos del juego.
La comprobación BFS es conservadora y aproximada, no sustituye una prueba
manual de cada salto.

Validación BFS conservadora:
   - Salto: alto ~3.7 tiles, avance ~5 tiles; doble salto (alegría) +3 tiles.
   - Resorte (J): hasta ~6 tiles de alto.
   - Corriente (^): sube con alegría; agua (W): cruce con calma; válvula (V)
     + vapor: elevación; B/H/Y/G transitorios; O abre todas las G.
   - Comprueba: 1 P, 1 D, D alcanzable, TODOS los F alcanzables.
"""
import json, subprocess
from collections import deque

import os
HERE = os.path.dirname(os.path.abspath(__file__))
PATH = os.path.join(HERE, '..', 'js', '05_levels.js')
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
            on_ground = solid_base(x, y+1, abil) or below in ('W','Y','G','B','H','J')
            moves = []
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
            # corriente de viento (alegría) sube
            if 'alegria' in abil:
                for dx in (-1,0,1):
                    if get(x+dx, y) == '^':
                        moves.append((x+dx, y-1))
            # válvula calentada + vapor (ira + calma): columna sube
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

def validate(key, data, quiet=False):
    problems = []
    P = [(x,y) for y,row in enumerate(data) for x,c in enumerate(row) if c=='P']
    D = [(x,y) for y,row in enumerate(data) for x,c in enumerate(row) if c=='D']
    F = [(x,y) for y,row in enumerate(data) for x,c in enumerate(row) if c=='F']
    if len(P) != 1: problems.append(f'P={len(P)}')
    if len(D) < 1: problems.append('D=0')
    for x,y in F:
        below = data[y+1][x] if y+1 < len(data) else '.'
        if below not in '#BHWJ': problems.append(f'F suspendido @({x},{y})')
    if problems: return problems
    reach_plain = build_solver(data)(P[0], set())
    reach_full  = build_solver(data)(P[0], {'dash','miedo','crystal','gate','alegria','valve','djump'})
    # la puerta debe ser alcanzable SIN habilidades de emoción si es posible;
    # con habilidades siempre (algunos niveles exigen cambiar emoción)
    if D[0] not in reach_full:
        problems.append('D inalcanzable')
    elif D[0] not in reach_plain:
        problems.append('D requiere habilidades (ok si el diseño lo pide)')
    for f in F:
        if f not in reach_full:
            problems.append(f'F inalcanzable @({f[0]},{f[1]})')
    return problems

# ---------------------------------------------------------------- main — extraction via JS VM, no source rewriting or Python eval
extract = r'''const fs=require('fs'),vm=require('vm');const c={};
vm.runInNewContext(fs.readFileSync(process.argv[1],'utf8')+';globalThis.__levels=LEVELS;',c,{timeout:5000});
process.stdout.write(JSON.stringify(c.__levels));'''
raw = subprocess.check_output(['node', '-e', extract, PATH], text=True)
LEVELS = json.loads(raw)
all_ok = True
had_ability_route = False
for k, lvl in LEVELS.items():
    data = lvl['data']
    probs = []
    if len(data) != H: probs.append(f'H={len(data)} (esperado {H})')
    if not data or any(len(row) != W for row in data): probs.append('ancho de fila distinto de 120')
    if not probs:
        probs += validate(k, data)
    warnings = [p for p in probs if p.startswith('D requiere habilidades')]
    if warnings: had_ability_route = True
    errors = [p for p in probs if p not in warnings]
    if errors: all_ok = False
    tag = 'OK*' if warnings and not errors else ('OK ' if not errors else 'REVISAR')
    details = '; '.join(errors + warnings)
    print(f'{tag:4} {k:4} {lvl["name"][:26]:28} {details}')
print('\nRESULTADO:', 'SIN INCIDENCIAS DE REACHABILITY DETECTADAS' if all_ok else 'HAY RUTAS/OBJETOS QUE REVISAR')
if had_ability_route:
    print('Nota: * puerta alcanzable con habilidades del juego; la aproximación no modela la precisión del movimiento.')
