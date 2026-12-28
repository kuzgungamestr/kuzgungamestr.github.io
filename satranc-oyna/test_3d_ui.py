import os,json,time
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.environ.get('CHROMIUM_BIN',os.path.abspath('../../chess-candidate/chromium-bin')),args=['--no-sandbox','--disable-dev-shm-usage','--no-proxy-server','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
 a=b.new_page(viewport={'width':1120,'height':880}); z=b.new_page(viewport={'width':390,'height':850})
 errors=[]
 for x in [a,z]:
  x.on('pageerror',lambda e:errors.append(str(e)));x.on('console',lambda e:print('console',e.text) if e.type=='error' else None);x.goto('http://127.0.0.1:8938')
 a.locator('#create').click();a.locator('#roomCode').wait_for();code=a.locator('#roomCode').inner_text().split(': ')[1]
 z.locator('#invite').fill(code);z.locator('#join').click();z.locator('#playing').wait_for();a.wait_for_function("document.querySelector('#roomInfo').hidden")
 a.locator('#viewToggle').click();a.locator('#board3d canvas').wait_for(timeout=20000);a.wait_for_function("document.querySelector('#board3d').dataset.squares")
 a.screenshot(path='/tmp/kuzgo-3d-desktop.png')
 print('draw',a.locator('#board3d').get_attribute('data-calls'),a.locator('#board3d').get_attribute('data-triangles'))
 def tap(page,s):
  box=page.locator('#board3d').bounding_box();q=json.loads(page.locator('#board3d').get_attribute('data-squares'))[s];page.mouse.click(box['x']+q['x'],box['y']+q['y'])
 def moves(page,n):page.wait_for_function("document.querySelectorAll('#moves span').length === "+str(n),timeout=15000)
 tap(a,'e2');print('selected',a.locator('[data-square=e2]').get_attribute('class'));assert 'selected' in a.locator('[data-square=e2]').get_attribute('class')
 tap(a,'e4');moves(a,1);moves(z,1)
 z.locator('[data-square=d7]').click();z.locator('[data-square=d5]').click();moves(z,2);moves(a,2)
 a.wait_for_function("document.querySelector('#board3d').dataset.animating !== 'true'")
 tap(a,'e4');assert 'selected' in a.locator('[data-square=e4]').get_attribute('class')
 tap(a,'d5');moves(a,3);moves(z,3);a.wait_for_function("document.querySelector('#board3d').dataset.animationKind === 'capture'")
 a.wait_for_timeout(450);a.screenshot(path='/tmp/kuzgo-3d-battle.png')
 if a.locator('#battleSkip').is_visible():a.locator('#battleSkip').click()
 a.wait_for_function("document.querySelector('#board3d').dataset.animating === 'false'")
 assert a.locator('#moves').inner_text()==z.locator('#moves').inner_text()
 a.locator('#viewToggle').click();assert a.locator('#board').is_visible();assert a.locator('#board3d').is_hidden()
 a.locator('#viewToggle').click();a.locator('#board3d canvas').wait_for();a.locator('#cameraToggle').click()
 a.wait_for_timeout(200);a.screenshot(path='/tmp/kuzgo-3d-top.png')
 z.locator('#viewToggle').click();z.locator('#board3d canvas').wait_for(timeout=20000);z.wait_for_function("document.querySelector('#board3d').dataset.squares")
 z.screenshot(path='/tmp/kuzgo-3d-mobile.png')
 z.locator('#motionToggle').click();assert z.locator('#motionToggle').get_attribute('aria-pressed')=='false'
 tap(z,'d8');print('black selected',z.locator('[data-square=d8]').get_attribute('class'))
 assert 'selected' in z.locator('[data-square=d8]').get_attribute('class')
 tap(z,'d5');moves(a,4);moves(z,4);assert a.locator('#moves').inner_text()==z.locator('#moves').inner_text()
 assert z.locator('#board3d').get_attribute('data-animating')!='true'
 assert not errors,errors
 print('PASS actual WebGL render + two isolated local clients, 4 legal moves incl white/black captures, 2D switch, top camera, reduced animation and mobile viewport')
 b.close()
