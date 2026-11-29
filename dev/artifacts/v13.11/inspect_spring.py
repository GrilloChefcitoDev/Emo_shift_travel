import asyncio, os
from playwright.async_api import async_playwright
async def main():
 async with async_playwright() as pw:
  b=await pw.chromium.launch(executable_path=r'C:\Program Files\Google\Chrome\Application\chrome.exe',args=['--allow-file-access-from-files','--autoplay-policy=no-user-gesture-required'])
  p=await b.new_page(viewport={'width':1000,'height':600})
  await p.goto('file:///C:/Users/jeiro/Downloads/EMO-SHIFT_TRAVEL_v13.11_UNIFIED/index.html')
  await p.wait_for_timeout(800)
  await p.evaluate("loadLevel('L2')")
  await p.wait_for_timeout(800)
  print(await p.evaluate("""() => {const d=Game.currentLevel.data;let a=[];for(let y=0;y<d.length;y++)for(let x=0;x<d[y].length;x++)if(d[y][x]==='J')a.push({x,y,row:d[y],below:d[y+1]?.[x],above:d[y-1]?.slice(Math.max(0,x-2),x+3)});return {state:Game.state,arr:a,style:9,player:{x:Player.x,y:Player.y,w:Player.w,h:Player.h,vy:Player.vy},tile:CFG.TILE,gravity:CFG.GRAVITY,spring:CFG.SPRING_VY,world:Game.currentLevel.key};}"""))
  await b.close()
asyncio.run(main())

