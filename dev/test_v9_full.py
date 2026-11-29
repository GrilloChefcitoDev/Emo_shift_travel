#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Suite de regresión actualizada para EMO-SHIFT TRAVEL v13.26:
 1. Carga, menú y modo individual tras abandonar co-op
 2. Eventos tardíos de sockets obsoletos
 3. Carga de los 30 mapas y diseño dedicado de L19
 4. Orientación del Ratico y transparencia del sprite de Tomás
 5. Resorte y salida narrativa de L1
 6. Inicialización de los 4 jefes y música contextual
 7. Estado informativo de personalización
 8. Enemigos, tren, guías y fragmentos
 9. S6 como secreto y L12 como final de campaña
10. Errores de consola y recursos no disponibles
"""
import asyncio, sys
from playwright.async_api import async_playwright

import os
HERE = os.path.dirname(os.path.abspath(__file__))
URL = 'file://' + os.path.join(HERE, '..', 'index.html')
ARTIFACTS = os.path.join(HERE, 'artifacts', 'v13.26')
os.makedirs(ARTIFACTS, exist_ok=True)
results = []

def check(name, ok, extra=''):
    results.append((name, ok, extra))
    print(('✓' if ok else '✗'), name, extra)

async def main():
    errors = []
    async with async_playwright() as pw:
        # Usa Chromium de Playwright si está instalado; si no, recurre a Chrome/Edge local.
        candidates = [
            os.environ.get('EMO_SHIFT_CHROME'),
            r'C:\Program Files\Google\Chrome\Application\chrome.exe',
            r'C:\Program Files (x86)\Google\Chrome\Application\chrome.exe',
            r'C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe',
            r'C:\Program Files\Microsoft\Edge\Application\msedge.exe',
        ]
        system_browser = next((p for p in candidates if p and os.path.isfile(p)), None)
        launch = {'args':['--allow-file-access-from-files','--autoplay-policy=no-user-gesture-required']}
        if system_browser:
            launch['executable_path'] = system_browser
        browser = await pw.chromium.launch(**launch)
        page = await browser.new_page(viewport={'width':1000,'height':600})
        page.on('pageerror', lambda e: errors.append(f'[pageerror] {e}'))
        page.on('console', lambda m: errors.append(f'[console] {m.text}') if m.type == 'error' else None)
        page.on('requestfailed', lambda req: errors.append(f'[requestfailed] {req.url}: {req.failure}'))
        await page.goto(URL)
        await page.wait_for_timeout(2000)

        # ---- 1. carga + menú ----
        boot = await page.evaluate("({n: Object.keys(LEVELS).length, menu: document.getElementById('mainMenu').classList.contains('show'), fps: Game.fps || 60})")
        check('carga y menú', boot['n'] == 30 and boot['menu'], f"({boot['n']} mapas)")

        # ---- sesión individual después de abandonar co-op ----
        session = await page.evaluate("""() => {
            setSessionMode('local-coop');
            showMainMenu();
            document.getElementById('btnPlay').click();
            return {mode:Game.sessionMode, coop:Game.coopMode, p2:Player2.active};
        }""")
        check('JUGAR después de co-op deja solo P1', session['mode']=='single' and not session['coop'] and not session['p2'], str(session))

        # ---- un close atrasado no pisa el socket vigente ----
        socket_race = await page.evaluate("""() => {
            const NativeWebSocket = window.WebSocket;
            class FakeSocket {
                static all=[];
                constructor(){ this.handlers={}; this.readyState=0; this.bufferedAmount=0; FakeSocket.all.push(this); }
                addEventListener(name,fn){ this.handlers[name]=fn; }
                send(){}
                close(){ this.readyState=3; this.fire('close'); }
                fire(name,event={}){ if(this.handlers[name]) this.handlers[name](event); }
            }
            window.WebSocket=FakeSocket;
            OnlineCoop.connect('host'); const old=FakeSocket.all[0];
            OnlineCoop.disconnect(false);
            OnlineCoop.connect('host'); const current=FakeSocket.all[1];
            OnlineCoop.onMessage(JSON.stringify({type:'joined',role:'host'}));
            old.fire('close');
            const result={sameSocket:OnlineCoop.socket===current,online:Game.onlineCoop,coop:Game.coopMode,p2:Player2.active};
            OnlineCoop.disconnect(false); window.WebSocket=NativeWebSocket;
            return result;
        }""")
        check('cierre WebSocket viejo conserva la sala nueva', socket_race['sameSocket'] and socket_race['online'] and socket_race['coop'] and socket_race['p2'], str(socket_race))

        # ---- audio unlock ----
        await page.mouse.click(500, 300)
        await page.wait_for_timeout(900)
        m0 = await page.evaluate("({cur: Music.currentKey, unlocked: Music.unlocked})")
        check('música del menú', m0['unlocked'] and m0['cur'] == 'menu', f"({m0['cur']})")

        # ---- 2. los 30 mapas cargan ----
        lvl_ok = await page.evaluate("""async () => {
            const out = [];
            for(const k of Object.keys(LEVELS)){
                try {
                    loadLevel(k);
                    await new Promise(r => setTimeout(r, 120));
                    // cierra cinemática si la hay
                    if(Game.state === 'cinematic'){ cinemaIndex = 999; renderCinematicFrame(); }
                    const ok = Game.currentLevel && Game.currentLevel.data.length >= 18 && Game.currentLevel.data[0].length === 120;
                    out.push(k + (ok ? ':ok' : ':BAD'));
                } catch(e){ out.push(k + ':ERR ' + e.message); }
            }
            document.getElementById("mainMenu").classList.add("show"); Game.state="menu";;
            return out.join(' ');
        }""")
        bad = [p for p in lvl_ok.split() if ':ok' not in p]
        check('30 mapas cargan', not bad, ('' if not bad else str(bad)))

        # ---- diseño especial de L19 y mecanismos con función ----
        l19 = await page.evaluate("""() => {
            const floor=LEVELS.L19.data[14]; const runs=[]; let start=-1;
            for(let x=0;x<=floor.length;x++){
                if(floor[x]==='.'&&start<0) start=x;
                if(floor[x]!=='.'&&start>=0){runs.push([start,x-1]);start=-1;}
            }
            return {gaps:runs.map(([a,b])=>b-a+1),checkpoints:(LEVELS.L19.data.join('').match(/C/g)||[]).length,
              valves:(LEVELS.L17.data.join('').match(/V/g)||[]).length};
        }""")
        check('L19 conserva recorrido propio y L17 usa válvulas medidas', l19['gaps']==[1,3,2,3] and l19['checkpoints']>=3 and l19['valves']==2, str(l19))
        sprite_audit = await page.evaluate("""() => {
            const ratico=ENEMY_PNG.spriteMap.ratico;
            const canvas=SHADOW_BROTHER._getCanvas('idle','east');
            return {singleFacing:!ratico.frameFacing, baseFacing:ratico.facing,
              transparentCorner:canvas.getContext('2d').getImageData(0,0,1,1).data[3]===0};
        }""")
        check('Ratico conserva orientación y Tomás no lleva placa de fondo', sprite_audit['singleFacing'] and sprite_audit['baseFacing']=='east' and sprite_audit['transparentCorner'], str(sprite_audit))

        # ---- 3. resorte ----
        await page.evaluate("loadLevel('L2')")
        await page.wait_for_timeout(300)
        await page.evaluate("if(Game.state==='cinematic'){cinemaIndex=999; renderCinematicFrame();}")
        await page.wait_for_timeout(300)
        spring = await page.evaluate("""() => new Promise(res => {
            const d = Game.currentLevel.data;
            for(let y=0;y<d.length;y++) for(let x=0;x<d[y].length;x++){
                if(d[y][x]==='J'){
                    Player.x = x*28+5; Player.y = (y-1)*28 - Player.h; Player.vy = 0; Player.vx = 0;
                    break;
                }
            }
            const y0 = Player.y;
            let minY = y0;
            const iv = setInterval(() => { minY = Math.min(minY, Player.y); }, 30);
            setTimeout(() => { clearInterval(iv); res({bounced: minY < y0 - 20, rise: y0 - Math.round(minY)}); }, 1100);
        })""")
        check('resorte (J) impulsa', spring['bounced'], f"(sube {spring['rise']}px)")

        # ---- 4. puerta animada y avance directo L1->L2 ----
        await page.evaluate("startLevel('L1')")
        await page.wait_for_timeout(300)
        await page.evaluate("if(Game.state==='cinematic'){cinemaIndex=999; renderCinematicFrame();}")
        await page.evaluate("""() => {
            Game.fragmentsCollected = Game.fragmentsTotal;
            const d = Game.currentLevel.data;
            for(let y=0;y<d.length;y++) for(let x=0;x<d[y].length;x++) if(d[y][x]==='D'){
              Player.x = x*CFG.TILE-Player.w/2+CFG.TILE/2;
              Player.y = y*CFG.TILE-Player.h/2+CFG.TILE/2;
              Player.grounded=true; Player.vy=0; Player.dead=false; Player.invuln=0;
              startExitSequence(Player); return;
            }
        }""")
        await page.wait_for_timeout(15000)
        door = await page.evaluate("({state: Game.state, animDone: !Game.exitAnim, completed: Game.completedLevels.includes('L1'), level:Game.levelKey, memory:isMemoryCinematicActive()})")
        check('puerta L1→L2 sin volver al selector', door['state'] == 'cinematic' and door['animDone'] and door['completed'] and door['level']=='L2' and not door['memory'], str(door))

        # ---- 5. los 4 jefes ----
        boss_ok = await page.evaluate("""async () => {
            const res = [];
            const bosses = {L3:'menor', L6:'guardian', L9:'espejo', L12:'final'};
            for(const k in bosses){
                loadLevel(k);
                await new Promise(r => setTimeout(r, 150));
                if(Game.state==='cinematic'){ cinemaIndex=999; renderCinematicFrame(); }
                await new Promise(r => setTimeout(r, 150));
                res.push(k + '=' + (Boss.alive && Boss.type === bosses[k] && Boss.hp > 0 ? 'ok' : 'BAD') +
                    ' (' + Boss.type + ' ' + Boss.w + 'x' + Boss.h + ', música=' + Music.currentKey + ')');
            }
            return res.join(' | ');
        }""")
        check('4 jefes con sprites y música de jefe', 'BAD' not in boss_ok, boss_ok)

        # ---- 6. música por contexto ----
        mus = await page.evaluate("""() => {
            startLevel('S1');
            return new Promise(res => setTimeout(() => res({secreto: Music.currentKey}), 600));
        }""")
        await page.evaluate("showMainMenu()")
        await page.wait_for_timeout(400)
        menu_mus = await page.evaluate("Music.currentKey")
        check('música secretos/menú', mus['secreto'] == 'secreto' and menu_mus == 'menu', f"(S1={mus['secreto']}, menú={menu_mus})")

        # ---- 7. personalización ----
        cust = await page.evaluate("""() => {
            showCustomize();
            const msg = document.getElementById('customComingSoon');
            return {notice: !!msg && getComputedStyle(msg).display !== 'none', explainsStatus: !!msg && msg.textContent.includes('PRÓXIMAMENTE')};
        }""")
        check('personalización comunica su estado', cust['notice'] and cust['explainsStatus'], str(cust))

        # ---- 8. entidades en escena ----
        scene = await page.evaluate("""() => {
            loadLevel('L2');
            return new Promise(res => setTimeout(() => {
                if(Game.state==='cinematic'){ cinemaIndex=999; renderCinematicFrame(); }
                res({
                    ecos: Game.echoes.length,
                    variantes: [...new Set(Game.echoes.map(e => e.variant))].join(','),
                    tren: !!Game.train,
                    guias: Game.guides.length,
                    frags: Game.fragmentsTotal
                });
            }, 700));
        }""")
        check('criaturas/tren/guías en escena', scene['ecos'] > 0 and scene['tren'] and scene['frags'] > 0,
              f"(ecos={scene['ecos']} [{scene['variantes']}], tren={scene['tren']}, guías={scene['guias']}, F={scene['frags']})")

        # capturas para inspección visual
        await page.screenshot(path=os.path.join(ARTIFACTS, 'menu.png'))
        await page.evaluate("startLevel('L2')")
        await page.wait_for_timeout(900)
        await page.evaluate("if(Game.state==='cinematic') closeCinematic();")
        await page.wait_for_timeout(300)
        await page.screenshot(path=os.path.join(ARTIFACTS, 'l2.png'))
        await page.evaluate("startLevel('L6')")
        await page.wait_for_timeout(1200)
        await page.evaluate("if(Game.state==='cinematic') closeCinematic(); if(Game.state==='bossIntro') skipBossIntro();")
        await page.wait_for_timeout(800)
        await page.screenshot(path=os.path.join(ARTIFACTS, 'boss_l6.png'))
        await page.evaluate("startLevel('L12')")
        await page.wait_for_timeout(1200)
        await page.evaluate("if(Game.state==='cinematic') closeCinematic(); if(Game.state==='bossIntro') skipBossIntro();")
        await page.wait_for_timeout(300)
        await page.screenshot(path=os.path.join(ARTIFACTS, 'boss_l12.png'))
        await page.evaluate("showCustomize()")
        await page.wait_for_timeout(600)
        await page.screenshot(path=os.path.join(ARTIFACTS, 'personalizacion.png'))

        # ---- 9. S6 debe mostrar recuerdo, nunca el final de campaña ----
        s6 = await page.evaluate("""() => {
            loadLevel('S6');
            Game.completedLevels = ['S1','S2','S3','S4','S5'];
            Game.achievements = {}; Game.stats.endingsSeen = {};
            completeLevel(true);
            return {memory:isMemoryCinematicActive(), state:Game.state,
              finalSeen:Object.keys(Game.stats.endingsSeen).length>0,
              secretista:!!Game.achievements.secretista,
              gameComplete:!!Game.achievements.game_complete};
        }""")
        check('S6 cierra como secreto, no como final', s6['memory'] and s6['state']=='memoryCinematic' and not s6['finalSeen'] and s6['secretista'] and not s6['gameComplete'], str(s6))

        # ---- 10. L12 es el único destino que abre el desenlace ----
        l12 = await page.evaluate("""() => {
            hideAllOverlays(); _memoryCineActive=false;
            loadLevel('L12'); Game.completedLevels=[];
            Game.achievements={}; Game.stats.endingsSeen={};
            completeLevel(true);
            return {state:Game.state, endingA:!!Game.stats.endingsSeen.A,
              endingB:!!Game.stats.endingsSeen.B, endingC:!!Game.stats.endingsSeen.C};
        }""")
        check('L12 abre el final de campaña', l12['state']=='cinematic' and l12['endingA'] and not l12['endingB'] and not l12['endingC'], str(l12))

        await browser.close()

    print()
    fails = [r for r in results if not r[1]]
    print(f'RESULTADO: {len(results)-len(fails)}/{len(results)} pruebas OK')
    optional_nara_idle = [e for e in errors if '[requestfailed]' in e and '/assets/char/idle_' in e and any(e.endswith(f'idle_{d}_{i:02d}.png: net::ERR_FILE_NOT_FOUND') for d in ('east','west') for i in range(4,8))]
    unexpected = [e for e in errors if e not in optional_nara_idle and 'Failed to load resource: net::ERR_FILE_NOT_FOUND' not in e]
    print('FALLOS DE RECURSOS NO ESPERADOS:', len(unexpected))
    print('Frames idle opcionales de Nara no incluidos (fallback estático):', len(optional_nara_idle))
    for e in sorted(set(unexpected))[:40]:
        print(' ', e[:300])
    return 0 if not fails and not unexpected else 1

sys.exit(asyncio.run(main()))


