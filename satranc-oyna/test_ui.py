from playwright.sync_api import sync_playwright
import os,subprocess,time
srv=subprocess.Popen(['node','server.mjs'])
try:
 time.sleep(.4)
 with sync_playwright() as p:
  b=p.chromium.launch(executable_path=os.environ.get('CHROMIUM_BIN',os.path.abspath('chromium-bin')),args=['--no-sandbox','--disable-gpu','--disable-dev-shm-usage','--no-proxy-server'])
  a=b.new_page(viewport={'width':390,'height':760}); z=b.new_page(viewport={'width':1100,'height':850})
  errors=[]
  for pg in [a,z]: pg.on('pageerror',lambda e:errors.append(str(e)))
  a.goto('http://127.0.0.1:8080');a.locator('#modeClassic').click();z.goto('http://127.0.0.1:8080');z.locator('#modeClassic').click()
  a.screenshot(path='menu-mobile.png',full_page=True);z.screenshot(path='menu-desktop.png',full_page=True)
  a.locator('#tab-learn').click();a.locator('#lesson').click();a.locator('[data-square=e2]').click();a.locator('[data-square=e4]').click();a.wait_for_timeout(1500);assert 'At' in a.locator('#opline').inner_text(); print('lesson piyon → at OK')
  a.locator('#back').click();a.locator('#practice').click();a.locator('[data-skill="0"]').click();a.locator('[data-square=e2]').click();a.locator('[data-square=e4]').click();a.wait_for_function("document.querySelectorAll('#moves span').length===2",timeout=10000);assert a.locator('#moves span').count()==2;print('practice bot 2 plies OK')
  a.screenshot(path='practice-mobile.png',full_page=True);a.locator('#back').click();a.locator('#create').click();a.locator('#roomCode').wait_for();code=a.locator('#roomCode').inner_text().split(': ')[1];z.locator('#invite').fill(code);z.locator('#join').click();a.wait_for_timeout(1500);assert 'Sıra sende' in a.locator('#status').inner_text()
  a.locator('[data-square=e2]').click();a.locator('[data-square=e4]').click();z.wait_for_timeout(1400);assert 'e4' in z.locator('#moves').inner_text()
  z.locator('[data-square=e7]').click();z.locator('[data-square=e5]').click();a.wait_for_timeout(1400);assert 'e5' in a.locator('#moves').inner_text(); print('two isolated Chromium sessions synchronized 2 moves OK')
  z.reload();z.wait_for_timeout(1400);assert 'e5' in z.locator('#moves').inner_text(); print('reconnect state OK')
  a.screenshot(path='online-mobile.png',full_page=True);z.screenshot(path='online-desktop.png',full_page=True)
  print('page errors',errors);assert not errors
  b.close()
finally:
 srv.terminate()
