from playwright.sync_api import sync_playwright
import os,subprocess,time
srv=subprocess.Popen(['node','server.mjs'])
try:
 time.sleep(.4)
 with sync_playwright() as p:
  b=p.chromium.launch(executable_path=os.environ.get('CHROMIUM_BIN',os.path.abspath('chromium-bin')),args=['--no-sandbox','--disable-gpu','--disable-dev-shm-usage','--no-proxy-server'])
  a=b.new_page(viewport={'width':390,'height':760});z=b.new_page(viewport={'width':1100,'height':850});errors=[]
  for pg in (a,z):pg.on('pageerror',lambda e:errors.append(str(e)));pg.goto('http://127.0.0.1:8080');pg.locator('#modeClassic').click()
  a.locator('#timeControl').select_option('3+2');a.locator('#tab-compete').click();a.locator('#ranked').click();a.locator('#acceptRank').click();z.locator('#timeControl').select_option('10+0');z.locator('#tab-compete').click();z.locator('#ranked').click();z.locator('#acceptRank').click();a.wait_for_timeout(2500);assert a.locator('#menu').is_visible() and z.locator('#menu').is_visible()
  z.locator('#tab-compete').click();z.locator('#ranked').click();z.locator('#timeControl').select_option('3+2');z.locator('#tab-compete').click();z.locator('#ranked').click();a.wait_for_timeout(3000);assert a.locator('#playing').is_visible() and z.locator('#playing').is_visible();assert '3+2' in a.locator('#modeLabel').inner_text()
  a.locator('[data-square=e2]').click();a.locator('[data-square=e4]').click();z.wait_for_timeout(1400);assert 'e4' in z.locator('#moves').inner_text();assert not errors,errors
  print('UI separate clocks and queues, real browser pairing 3+2; synchronized move PASS')
  b.close()
finally:srv.terminate()
