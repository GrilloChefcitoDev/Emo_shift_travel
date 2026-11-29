import asyncio, os
from playwright.async_api import async_playwright
ROOT=r'C:\Users\jeiro\Downloads\EMO-SHIFT_TRAVEL_v13.13_UNIFIED'
OUT=os.path.join(ROOT,'dev','artifacts','v13.13')
os.makedirs(OUT,exist_ok=True)
async def main():
 async with async_playwright() as pw:
  b=await pw.chromium.launch(executable_path=r'C:\Program Files\Google\Chrome\Application\chrome.exe',args=['--allow-file-access-from-files'])
  p=await b.new_page(viewport={'width':1280,'height':800})
  await p.goto('file:///'+ROOT.replace('\\','/')+'/index.html');await p.wait_for_timeout(900)
  await p.evaluate("document.querySelectorAll('.overlay').forEach(x=>x.classList.remove('show'));document.getElementById('difficultySelect').classList.add('show')")
  await p.screenshot(path=os.path.join(OUT,'dificultad_revision.png'))
  await p.evaluate("document.getElementById('difficultySelect').classList.remove('show');showCinematic([{speaker:'NARA',text:'La mandarina rodó hasta la silla vacía. Mamá la recogió, pero no dejó de mirar la puerta.'},{speaker:'HERMANO',text:'Cuando vuelvas, me guardas la mitad.'},{speaker:'NARA',text:'Sí. Esta vez sí.'}],null)")
  await p.wait_for_timeout(500)
  await p.screenshot(path=os.path.join(OUT,'cinematica_casa_revision.png'))
  await p.evaluate("showCinematic([{speaker:'NARA',text:'No quiero que todo vuelva a ser como antes. Solo quiero saber que todavía podemos hablar.'},{speaker:'TOMÁS (TELÉFONO)',text:'Podemos ir despacio.'}],null,{ending:'C'})")
  await p.wait_for_timeout(500)
  await p.screenshot(path=os.path.join(OUT,'cinematica_final_revision.png'))
  print(await p.evaluate("({state:Game.state,windows:document.querySelectorAll('#cinemaImage canvas').length,dialogue:getComputedStyle(document.querySelector('#cinemaText .dialogue')).fontSize})"))
  await b.close()
asyncio.run(main())


