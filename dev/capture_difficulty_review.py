import asyncio
from playwright.async_api import async_playwright
async def main():
 async with async_playwright() as pw:
  b=await pw.chromium.launch(executable_path=r'C:\Program Files\Google\Chrome\Application\chrome.exe',args=['--allow-file-access-from-files'])
  p=await b.new_page(viewport={'width':1280,'height':800})
  await p.goto('file:///C:/Users/jeiro/Downloads/EMO-SHIFT_TRAVEL_v13.13_UNIFIED/index.html');await p.wait_for_timeout(1200)
  await p.evaluate("document.querySelectorAll('.overlay').forEach(x=>x.classList.remove('show'));document.getElementById('difficultySelect').classList.add('show')")
  await p.wait_for_timeout(700)
  print(await p.evaluate("({bg:getComputedStyle(document.querySelector('#difficultySelect')).backgroundColor,opacity:getComputedStyle(document.querySelector('#difficultySelect')).opacity,card:getComputedStyle(document.querySelector('.diff-card')).backgroundColor,fg:getComputedStyle(document.querySelector('.diff-name')).color,rect:document.querySelector('#difficultySelect').getBoundingClientRect().toJSON()})"))
  await p.screenshot(path='C:/Users/jeiro/Downloads/EMO-SHIFT_TRAVEL_v13.13_UNIFIED/dev/artifacts/v13.13/dificultad_revision.png')
  await b.close()
asyncio.run(main())


