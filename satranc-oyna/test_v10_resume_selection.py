"""Keep a two-tap classic selection stable while optional 3D assets finish on resume."""
import asyncio,os,json
from playwright.async_api import async_playwright
async def main():
 async with async_playwright() as p:
  b=await p.chromium.launch(executable_path=os.environ['CHROMIUM_BIN'],args=['--no-sandbox','--disable-dev-shm-usage','--no-proxy-server','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
  a=await b.new_page(viewport={'width':1120,'height':880});z=await b.new_page(viewport={'width':390,'height':850});errors=[]
  for x in (a,z):x.on('pageerror',lambda e:errors.append(str(e)));await x.goto('http://127.0.0.1:8949')
  await a.locator('#quickView3d').click();await a.wait_for_function("document.querySelector('#board3d').dataset.squares",timeout=30000);await z.locator('#modeClassic').click()
  await a.locator('#create').click();await a.locator('#roomCode').wait_for();code=(await a.locator('#roomCode').inner_text()).split(': ')[1];await z.locator('#invite').fill(code);await z.locator('#join').click();await z.locator('#playing').wait_for();await a.wait_for_function("document.querySelector('#roomInfo').hidden")
  async def tap3d(s):
   box=await a.locator('#board3d').bounding_box();q=json.loads(await a.locator('#board3d').get_attribute('data-squares'))[s];await a.mouse.click(box['x']+q['x'],box['y']+q['y'])
  async def c(x,n):await x.wait_for_function(f"document.querySelectorAll('#moves span').length==={n}",timeout=30000)
  await tap3d('e2');await tap3d('e4');await c(a,1);await c(z,1)
  await z.locator('[data-square=d7]').click();await z.locator('[data-square=d5]').click();await c(a,2);await c(z,2)
  held=asyncio.Event();release=asyncio.Event()
  async def route(r):
   held.set();await release.wait();await r.continue_()
  await a.route('**/warriors/Knight.glb',route);await a.reload(wait_until='domcontentloaded');await c(a,2);await asyncio.wait_for(held.wait(),timeout=20)
  assert await a.locator('#board3d').is_hidden()
  await a.locator('[data-square=e4]').click();await a.wait_for_function("document.querySelector('[data-square=e4]').classList.contains('selected')")
  release.set()
  await a.wait_for_function("document.querySelector('#status3d').textContent.includes('Hamleni tamamlayınca')",timeout=10000)
  assert await a.locator('#board3d').is_hidden() and await a.locator('[data-square=e4]').get_attribute('aria-pressed')=='true'
  await a.locator('[data-square=d5]').click();await c(a,3);await c(z,3)
  await a.wait_for_function("document.querySelector('#board3d').dataset.squares || document.querySelector('#status3d').textContent.includes('zamanında açılamadı')",timeout=20000)
  assert not errors,errors;print('PASS assets ready during classic 2-tap selection; move completed once before 3D restoration or bounded fallback')
  await b.close()
asyncio.run(main())
