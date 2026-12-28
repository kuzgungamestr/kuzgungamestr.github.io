from playwright.sync_api import sync_playwright
import os,subprocess,time
srv=subprocess.Popen(['node','server.mjs'])
try:
 time.sleep(.4)
 with sync_playwright() as p:
  b=p.chromium.launch(executable_path=os.environ.get('CHROMIUM_BIN',os.path.abspath('chromium-bin')),args=['--no-sandbox','--disable-gpu','--disable-dev-shm-usage','--no-proxy-server'])
  a=b.new_page(viewport={'width':390,'height':760});z=b.new_page(viewport={'width':1100,'height':850});errors=[]
  for pg in [a,z]:pg.on('pageerror',lambda e:errors.append(str(e)));pg.goto('http://127.0.0.1:8080');pg.locator('#modeClassic').click();pg.locator('#tab-compete').click();pg.locator('#ranked').click();pg.locator('#acceptRank').click()
  a.locator('#playing').wait_for(timeout=10000);z.locator('#playing').wait_for(timeout=10000)
  z.locator('#settingsOpen').click();z.locator('#premoveEnabled').check();z.locator('#settingsClose').click()
  for _ in [0]:
   z.locator('[data-square=e7]').click();z.locator('[data-square=e5]').click();assert z.locator('#premoveCancel').is_visible();z.locator('#premoveCancel').click();assert not z.locator('#premoveCancel').is_visible()
  a.locator('[data-square=e2]').click();a.locator('[data-square=e4]').click();z.wait_for_function("document.querySelector('#moves').textContent.includes('e4')");z.wait_for_timeout(800);assert z.locator('#moves span').count()==1
  a.locator('#settingsOpen').click();a.locator('#premoveEnabled').check();a.locator('#settingsClose').click()
  a.locator('[data-square=g1]').click();a.locator('[data-square=f3]').click();assert a.locator('#premoveCancel').is_visible()
  z.locator('[data-square=e7]').click();z.locator('[data-square=e5]').click();z.wait_for_function("document.querySelector('#moves').textContent.includes('Nf3')",timeout=10000);assert z.locator('#moves span').count()==3 and a.locator('#premoveCancel').is_hidden()
  assert not errors,errors
  print('Premove opt-in, canceled premove never sent, queued legal premove executes exactly once after rival turn PASS')
  b.close()
finally:srv.terminate()
