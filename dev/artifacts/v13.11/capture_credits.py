import asyncio
from playwright.async_api import async_playwright
async def main():
 async with async_playwright() as pw:
  b=await pw.chromium.launch(executable_path=r'C:\Program Files\Google\Chrome\Application\chrome.exe',args=['--allow-file-access-from-files'])
  p=await b.new_page(viewport={'width':1280,'height':800})
  await p.goto('file:///C:/Users/jeiro/Downloads/EMO-SHIFT_TRAVEL_v13.11_UNIFIED/index.html');await p.wait_for_timeout(500)
  await p.evaluate('showCreditsScreen()');await p.wait_for_timeout(800)
  print(await p.evaluate("({creditsVisible:document.getElementById('creditsScreen').classList.contains('show'),scroll:document.getElementById('creditsRoll').scrollTop,max:document.getElementById('creditsRoll').scrollHeight-document.getElementById('creditsRoll').clientHeight,buttonAt:getComputedStyle(document.querySelector('.credits-back')).bottom})"))
  await p.screenshot(path='C:/Users/jeiro/Downloads/EMO-SHIFT_TRAVEL_v13.11_UNIFIED/dev/artifacts/v13.11/creditos.png')
  await b.close()
asyncio.run(main())

