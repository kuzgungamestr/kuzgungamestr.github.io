"""Force a read in flight at the moment of real board taps. Local, isolated."""
import asyncio,os,json
from playwright.async_api import async_playwright
async def main():
 async with async_playwright() as p:
  b=await p.chromium.launch(executable_path=os.environ['CHROMIUM_BIN'],args=['--no-sandbox','--disable-dev-shm-usage','--no-proxy-server','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
  a=await b.new_page(viewport={'width':390,'height':850},has_touch=True,is_mobile=True,device_scale_factor=1);z=await b.new_page(viewport={'width':1120,'height':880});errors=[]
  for x in (a,z):x.on('pageerror',lambda e:errors.append(str(e)));await x.goto('http://127.0.0.1:8948')
  await a.locator('#quickView3d').click();await a.wait_for_function("document.querySelector('#board3d').dataset.squares",timeout=30000)
  await z.locator('#modeClassic').click();await a.locator('#create').click();await a.locator('#roomCode').wait_for();code=(await a.locator('#roomCode').inner_text()).split(': ')[1];await z.locator('#invite').fill(code);await z.locator('#join').click();await z.locator('#playing').wait_for();await a.wait_for_function("document.querySelector('#roomInfo').hidden")
  async def tap(s):
   d=await a.locator('#board3d').bounding_box();q=json.loads(await a.locator('#board3d').get_attribute('data-squares'))[s];await a.touchscreen.tap(d['x']+q['x'],d['y']+q['y'])
  async def count(x,n):await x.wait_for_function(f"document.querySelectorAll('#moves span').length==={n}",timeout=25000)
  # The real server refresh is deliberately held; two actual touch inputs occur while read is in flight.
  async def blocked_turn(src,dst,n,select_before=False):
   picked=asyncio.Event();release=asyncio.Event();used=False
   if select_before:await tap(src);await a.wait_for_function(f"document.querySelector('#board [data-square={src}]').classList.contains('selected')")
   async def handler(route):
    nonlocal used
    j=route.request.post_data_json
    if j.get('action')=='read' and not used:
     used=True;picked.set();await release.wait()
    await route.continue_()
   await a.route('**/api',handler)
   # A visibility refresh follows the ordinary UI's resume path without changing real server state.
   await a.evaluate("document.dispatchEvent(new Event('visibilitychange'))")
   await asyncio.wait_for(picked.wait(),timeout=15)
   if not select_before:await tap(src)
   await tap(dst);release.set()
   await count(a,n);await count(z,n);await a.unroute('**/api',handler)
   print('PASS read held',src,dst,'selected before',select_before,'exactly once after read',flush=True)
  await blocked_turn('e2','e4',1)
  await z.locator('[data-square=e7]').click();await z.locator('[data-square=e5]').click();await count(a,2);await count(z,2)
  await blocked_turn('g1','f3',3,True)
  assert not errors,errors;await b.close()
asyncio.run(main())
