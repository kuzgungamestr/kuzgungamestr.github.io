"""Local no-traffic regression: an intentionally delayed GLB must not delay online state or legal input."""
import asyncio, os, re, time, json
from playwright.async_api import async_playwright
URL='http://127.0.0.1:8943'
EXE=os.environ.get('CHROMIUM_BIN',os.path.abspath('../../chess-candidate/chromium-bin'))

async def main():
 async with async_playwright() as p:
  browser=await p.chromium.launch(executable_path=EXE,args=['--no-sandbox','--disable-dev-shm-usage','--no-proxy-server','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
  a=await browser.new_page(viewport={'width':1120,'height':880});b=await browser.new_page(viewport={'width':390,'height':850});errors=[]
  for page in [a,b]:
   page.on('pageerror',lambda e:errors.append(str(e)));await page.goto(URL)
  await a.locator('#quickView3d').click();await a.locator('#board3d canvas').wait_for(timeout=25000)
  await b.locator('#modeClassic').click();await a.locator('#create').click();await a.locator('#roomCode').wait_for()
  code=(await a.locator('#roomCode').inner_text()).split(': ')[1]
  await b.locator('#invite').fill(code);await b.locator('#join').click();await b.locator('#playing').wait_for()
  await a.wait_for_function("document.querySelector('#roomInfo').hidden")
  async def moves(page,n):
   await page.wait_for_function("document.querySelectorAll('#moves span').length === "+str(n),timeout=20000)
  async def tap3d(page,s):
   box=await page.locator('#board3d').bounding_box();q=json.loads(await page.locator('#board3d').get_attribute('data-squares'))[s]
   await page.mouse.click(box['x']+q['x'],box['y']+q['y'])
  async def tap2d(page,src,dst):
   await page.locator('[data-square='+src+']').click();await page.locator('[data-square='+dst+']').click()
  await tap3d(a,'e2');await tap3d(a,'e4');await moves(a,1);await moves(b,1)
  await tap2d(b,'d7','d5');await moves(a,2);await moves(b,2)

  async def delayed(route):
   await asyncio.sleep(4);await route.continue_()
  await a.route('**/warriors/Knight.glb',delayed)
  t=time.monotonic();await a.reload(wait_until='domcontentloaded');await moves(a,2)
  await a.wait_for_function("document.querySelector('#whiteclock').textContent.match(/^\\d+:\\d+$/)")
  state_ms=round((time.monotonic()-t)*1000);assert await a.locator('#board').is_visible();assert await a.locator('#board3d').is_hidden()
  assert 'GEÇİCİ' in await a.locator('#matchViewBadge').inner_text()
  assert await a.locator('#quickView3d').is_hidden()
  await tap2d(a,'e4','d5');await moves(b,3);await moves(a,3);move_ms=round((time.monotonic()-t)*1000)
  assert await a.locator('#board3d').is_hidden(), 'move must occur before optional 3D ready'
  await a.locator('#board3d canvas').wait_for(timeout=25000)
  await a.wait_for_function("document.querySelector('#matchViewBadge').textContent.includes('3D')");await moves(a,3)
  ready_ms=round((time.monotonic()-t)*1000);assert state_ms<ready_ms and move_ms<ready_ms
  print('Delayed GLB 4000 ms: state/clock',state_ms,'ms legal move',move_ms,'ms 3D ready',ready_ms,'ms')
  await a.unroute('**/warriors/Knight.glb',delayed)
  await tap2d(b,'e7','e6');await moves(a,4);await moves(b,4)

  async def stalled(route):
   await asyncio.sleep(14);await route.continue_()
  await a.route('**/warriors/Knight.glb',stalled)
  t=time.monotonic();await a.reload(wait_until='domcontentloaded');await moves(a,4)
  await a.wait_for_function("document.querySelector('#whiteclock').textContent.match(/^\\d+:\\d+$/)")
  state2_ms=round((time.monotonic()-t)*1000);await tap2d(a,'d5','e6');await moves(a,5);await moves(b,5);move2_ms=round((time.monotonic()-t)*1000)
  await a.wait_for_function("document.querySelector('#status3d').textContent.includes('zamanında açılamadı')",timeout=18000);fallback_ms=round((time.monotonic()-t)*1000)
  assert await a.locator('#board3d').is_hidden() and await a.locator('#board').is_visible();assert await a.locator('#quickView3d').is_hidden()
  await asyncio.sleep(3);assert await a.locator('#board3d').is_hidden(),'late GLB must not switch mode'
  saved=await a.evaluate("JSON.parse(sessionStorage.getItem('chess-resume')).view");assert saved=='classic'
  print('Stalled GLB 14000 ms: state/clock',state2_ms,'ms legal move',move2_ms,'ms bounded fallback',fallback_ms,'ms; no late switch; mode locked')
  c=await browser.new_page(viewport={'width':390,'height':850})
  await c.route('**/warriors/Knight.glb',delayed);await c.goto(URL);await c.locator('#quickView3d').click()
  await c.wait_for_function("document.body.dataset.modeChosen==='loading'");assert await c.locator('#modeClassic').is_enabled()
  await c.locator('#modeClassic').click();assert await c.locator('#practice').is_visible() and await c.locator('#board').is_visible()
  await asyncio.sleep(5);assert await c.locator('#board3d').is_hidden() and await c.locator('#modeClassic').get_attribute('aria-pressed')=='true'
  assert not errors,errors
  print('Pre-match 3D load cancellation: classic playable, no late switch')
  await browser.close()
asyncio.run(main())
