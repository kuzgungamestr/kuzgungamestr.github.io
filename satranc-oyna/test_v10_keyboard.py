from playwright.sync_api import sync_playwright
import os
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.environ['CHROMIUM_BIN'],args=['--no-sandbox','--disable-dev-shm-usage','--no-proxy-server','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
 x=b.new_page(viewport={'width':1120,'height':880});errors=[];x.on('pageerror',lambda e:errors.append(str(e)));x.goto('http://127.0.0.1:8946')
 x.locator('#quickView3d').click();x.wait_for_function("document.querySelector('#board3d').dataset.squares",timeout=30000)
 x.locator('#practice').click();x.locator('[data-skill="5"]').click();x.locator('#playing').wait_for()
 canvas=x.locator('#board3d canvas');canvas.focus();canvas.press('Enter');assert x.locator('#board [data-square=e2]').get_attribute('aria-pressed')=='true'
 canvas.press('ArrowUp');canvas.press('ArrowUp');canvas.press('Enter')
 x.wait_for_function("document.querySelector('#moves').textContent.includes('e4')",timeout=20000)
 assert not errors,errors
 print('PASS 3D focus, keyboard e2-e4 legal practice move; same authoritative path');b.close()
