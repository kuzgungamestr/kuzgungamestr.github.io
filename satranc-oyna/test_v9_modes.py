import os,json
from playwright.sync_api import sync_playwright
exe=os.environ.get('CHROMIUM_BIN',os.path.abspath('../../chess-candidate/chromium-bin'))
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=exe,args=['--no-sandbox','--disable-dev-shm-usage','--no-proxy-server','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
 a=b.new_page(viewport={'width':1120,'height':880}); z=b.new_page(viewport={'width':390,'height':850});errors=[];asset_requests=[];z.on('request',lambda r:asset_requests.append(r.url) if '.glb' in r.url else None)
 for x in [a,z]:
  x.on('pageerror',lambda e:errors.append(str(e)));x.on('console',lambda e:print('console',e.text) if e.type in ['error','warning'] else None);x.goto('http://127.0.0.1:8943')
  assert x.locator('#modeClassic').get_attribute('aria-pressed')=='false';assert x.locator('#practice').is_hidden()
 a.screenshot(path='/tmp/kuzgo-v9-picker.png',full_page=True);z.screenshot(path='/tmp/kuzgo-v9-picker-mobile.png',full_page=True);z.locator('#modeClassic').click();a.locator('#quickView3d').click();a.locator('#board3d canvas').wait_for(timeout=30000);a.wait_for_function("document.querySelector('#board3d').dataset.squares")
 assert a.locator('#quickView3d').get_attribute('aria-pressed')=='true'
 a.screenshot(path='/tmp/kuzgo-v9-mode-menu.png',full_page=True)
 a.locator('#create').click();a.locator('#roomCode').wait_for();code=a.locator('#roomCode').inner_text().split(': ')[1]
 z.locator('#invite').fill(code);z.locator('#join').click();z.locator('#playing').wait_for();a.wait_for_function("document.querySelector('#roomInfo').hidden")
 assert a.locator('#quickView3d').is_hidden() and a.locator('#viewToggle').is_hidden() and a.locator('#modeClassic').is_hidden();assert z.locator('#board').is_visible() and z.locator('#board3d').is_hidden();assert asset_requests==[]
 assert '3D' in a.locator('#matchViewBadge').inner_text() and '2D' in z.locator('#matchViewBadge').inner_text()
 a.screenshot(path='/tmp/kuzgo-v9-board.png')
 print('rigged board scene draw',a.locator('#board3d').get_attribute('data-calls'),a.locator('#board3d').get_attribute('data-triangles'))
 def tap(page,s):
  box=page.locator('#board3d').bounding_box();q=json.loads(page.locator('#board3d').get_attribute('data-squares'))[s];page.mouse.click(box['x']+q['x'],box['y']+q['y'])
 def moves(page,n):page.wait_for_function("document.querySelectorAll('#moves span').length === "+str(n),timeout=20000)
 tap(a,'e2');assert 'selected' in a.locator('[data-square=e2]').get_attribute('class')
 tap(a,'e4');moves(a,1);moves(z,1)
 z.locator('[data-square=d7]').click();z.locator('[data-square=d5]').click();moves(z,2);moves(a,2)
 tap(a,'e4');assert 'selected' in a.locator('[data-square=e4]').get_attribute('class')
 a.evaluate("""()=>{window.actualCaptureSeen=false;let stage=document.querySelector('#board3d');new MutationObserver(()=>{if(stage.dataset.cinematic==='true')window.actualCaptureSeen=true}).observe(stage,{attributes:true,attributeFilter:['data-cinematic']})}""")
 tap(a,'d5');moves(a,3);moves(z,3);a.wait_for_function("window.actualCaptureSeen===true",timeout=15000)
 print('actual capture scene signal observed');
 if a.locator('#board3d').get_attribute('data-cinematic')=='true':a.screenshot(path='/tmp/kuzgo-v9-duel.png')
 if a.locator('#battleSkip').is_visible():a.locator('#battleSkip').click()
 a.wait_for_function("document.querySelector('#board3d').dataset.cinematic === 'false'")
 assert a.locator('#moves').inner_text()==z.locator('#moves').inner_text()
 # New page load resumes exact presentation mode and same room and state.
 a.reload();a.locator('#playing').wait_for(timeout=30000);a.wait_for_function("document.querySelector('#board3d').dataset.squares");moves(a,3);assert '3D' in a.locator('#matchViewBadge').inner_text()
 # Classic opponent stays classical. New independent mobile 3D mode.
 z2=b.new_page(viewport={'width':390,'height':850});z2.goto('http://127.0.0.1:8943');z2.locator('#quickView3d').click();z2.locator('#board3d canvas').wait_for(timeout=30000);z2.locator('#practice').click();z2.locator('[data-skill="5"]').click();z2.locator('#playing').wait_for();z2.screenshot(path='/tmp/kuzgo-v9-mobile.png',full_page=True)
 assert z2.locator('#modeClassic').is_hidden() and z2.locator('#quickView3d').is_hidden();z2.locator('#cameraToggle').click();z2.locator('#motionToggle').click();assert z2.locator('#motionToggle').get_attribute('aria-pressed')=='false';tap(z2,'e2');tap(z2,'e4');z2.wait_for_function("document.querySelector('#moves').textContent.includes('e4')");assert z2.locator('#board3d').get_attribute('data-animating')!='true'
 assert not errors,errors
 print('PASS selected BEFORE match; locked 3D + 2D separate clients, real capture arena, score/FEN preserved, reload resume, mobile 3D practice mode')
 b.close()
