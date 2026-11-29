import asyncio
from playwright.async_api import async_playwright
async def main():
 async with async_playwright() as pw:
  b=await pw.chromium.launch(executable_path=r'C:\Program Files\Google\Chrome\Application\chrome.exe',args=['--allow-file-access-from-files'])
  p=await b.new_page(viewport={'width':1280,'height':800})
  await p.goto('file:///C:/Users/jeiro/Downloads/EMO-SHIFT_TRAVEL_v13.13_UNIFIED/index.html');await p.wait_for_timeout(800)
  for key in ['L2','L19','L17']:
   await p.evaluate("key=>{document.querySelectorAll('.overlay').forEach(x=>x.classList.remove('show'));loadLevel(key);for(const id of ['cinematic','memoryCinematic','storyIntro'])document.getElementById(id)?.classList.remove('show');document.getElementById('mainMenu').classList.remove('show');document.getElementById('hud').style.display='flex';Game.state='playing'}",key)
   await p.wait_for_timeout(350)
   await p.screenshot(path=f'C:/Users/jeiro/Downloads/EMO-SHIFT_TRAVEL_v13.13_UNIFIED/dev/artifacts/v13.13/review_{key}.png')
  await b.close()
asyncio.run(main())


