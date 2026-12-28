from playwright.sync_api import sync_playwright
import os,subprocess,time,sys
srv=subprocess.Popen(['node','server.mjs'])
try:
 time.sleep(.4)
 with sync_playwright() as p:
  b=p.chromium.launch(executable_path=os.environ.get('CHROMIUM_BIN',os.path.abspath('chromium-bin')),args=['--no-sandbox','--disable-gpu','--disable-dev-shm-usage','--no-proxy-server'])
  a=b.new_page(viewport={'width':390,'height':760}); z=b.new_page(viewport={'width':1100,'height':850})
  for pg in (a,z):pg.goto('http://127.0.0.1:8080');pg.locator('#modeClassic').click()
  a.locator('#create').click();a.locator('#roomCode').wait_for();code=a.locator('#roomCode').inner_text().split(': ')[1];z.locator('#invite').fill(code);z.locator('#join').click();a.wait_for_timeout(1600)
  a.locator('[data-square=e2]').focus();before=a.evaluate('document.activeElement.dataset.square');a.wait_for_timeout(1900);after=a.evaluate('document.activeElement.dataset.square || document.activeElement.tagName'); print('Before/after 2+ poll cycles:',before,after,flush=True)
  if len(sys.argv)>1 and sys.argv[1]=='baseline':assert before=='e2' and after!='e2';print('Baseline focus loss reproduced',flush=True);sys.exit()
  assert before==after=='e2';a.keyboard.press('Enter');assert a.evaluate('document.activeElement.dataset.square')=='e2'
  a.keyboard.press('ArrowUp');a.keyboard.press('ArrowUp');assert a.evaluate('document.activeElement.dataset.square')=='e4';a.wait_for_timeout(1900);assert a.evaluate('document.activeElement.dataset.square')=='e4';a.keyboard.press('Enter');z.wait_for_timeout(1600);assert 'e4' in z.locator('#moves').inner_text()
  print('Keyboard focus retained, arrow movement, Enter makes e4 and syncs PASS',flush=True)
  b.close()
finally:srv.terminate()
