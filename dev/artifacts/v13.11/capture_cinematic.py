import asyncio
from playwright.async_api import async_playwright
async def main():
 async with async_playwright() as pw:
  b=await pw.chromium.launch(executable_path=r'C:\Program Files\Google\Chrome\Application\chrome.exe',args=['--allow-file-access-from-files','--autoplay-policy=no-user-gesture-required'])
  p=await b.new_page(viewport={'width':1280,'height':800})
  await p.goto('file:///C:/Users/jeiro/Downloads/EMO-SHIFT_TRAVEL_v13.11_UNIFIED/index.html')
  await p.wait_for_timeout(700)
  await p.evaluate("""() => {document.querySelectorAll('.overlay').forEach(x=>x.classList.remove('show'));showCinematic([{speaker:'NARA',text:'No quiero que todo vuelva a ser como antes. Solo quiero saber que todavía podemos hablar.'},{speaker:'TOMÁS (TELÉFONO)',text:'Podemos ir despacio.'}],null,{ending:'C'});}""")
  await p.wait_for_timeout(500)
  await p.screenshot(path='C:/Users/jeiro/Downloads/EMO-SHIFT_TRAVEL_v13.11_UNIFIED/dev/artifacts/v13.11/cinematica_c.png')
  print(await p.evaluate("({state:Game.state,cinema:document.getElementById('cinematic').className,dialogue:getComputedStyle(document.querySelector('#cinemaText .dialogue')).fontSize})"))
  await b.close()
asyncio.run(main())

