import asyncio
from playwright.async_api import async_playwright
async def main():
 async with async_playwright() as pw:
  b=await pw.chromium.launch(executable_path=r'C:\Program Files\Google\Chrome\Application\chrome.exe',args=['--allow-file-access-from-files','--autoplay-policy=no-user-gesture-required'])
  p=await b.new_page(viewport={'width':1000,'height':600});await p.goto('file:///C:/Users/jeiro/Downloads/EMO-SHIFT_TRAVEL_v13.11_UNIFIED/index.html');await p.wait_for_timeout(500);await p.evaluate("loadLevel('L2')");await p.wait_for_timeout(300);await p.evaluate("if(Game.state==='cinematic'){cinemaIndex=999;renderCinematicFrame();}")
  print(await p.evaluate("""() => new Promise(res=>{const d=Game.currentLevel.data;let pos=[];for(let y=0;y<d.length;y++)for(let x=0;x<d[y].length;x++)if(d[y][x]==='J')pos.push({x,y,above:[d[y-1]?.[x],d[y-2]?.[x],d[y-3]?.[x],d[y-4]?.[x],d[y-5]?.[x],d[y-6]?.[x]],ground:d[y+1]?.[x]});const q=pos[0];Player.x=q.x*28+5;Player.y=(q.y-1)*28-Player.h;Player.vy=0;Player.vx=0;let values=[];let n=0;let iv=setInterval(()=>{values.push({y:Math.round(Player.y),vy:Player.vy,ground:Player.grounded});if(++n>=40){clearInterval(iv);res({pos,q,state:Game.state,values});}},30);})"""))
  await b.close()
asyncio.run(main())

