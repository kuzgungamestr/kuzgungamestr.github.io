from playwright.sync_api import sync_playwright
import os,subprocess,time
srv=subprocess.Popen(['node','server.mjs'])
try:
 time.sleep(.4)
 with sync_playwright() as p:
  b=p.chromium.launch(executable_path=os.environ.get('CHROMIUM_BIN',os.path.abspath('chromium-bin')),args=['--no-sandbox','--disable-gpu','--disable-dev-shm-usage','--no-proxy-server'])
  a=b.new_page(viewport={'width':390,'height':760});z=b.new_page(viewport={'width':1100,'height':850});errors=[]
  for pg in (a,z):
   pg.on('pageerror',lambda e:errors.append(str(e)));pg.goto('http://127.0.0.1:8080');pg.locator('#modeClassic').click()
  a.locator('#create').click();a.locator('#roomCode').wait_for();code=a.locator('#roomCode').inner_text().split(': ')[1];z.locator('#invite').fill(code);z.locator('#join').click();a.wait_for_timeout(1600)
  a.locator('[data-square=e2]').click();a.locator('[data-square=e4]').click();z.wait_for_timeout(1600);z.locator('[data-square=e7]').click();z.locator('[data-square=e5]').click();a.wait_for_timeout(1600)
  a.on('dialog',lambda d:d.accept());a.locator('#matchToggle').click();a.locator('#resign').click();a.locator('#result').wait_for();z.locator('#result').wait_for()
  a.locator('#rematch').click();a.wait_for_timeout(350);assert 'Rövanş önerildi' in a.locator('#resultDetail').inner_text()
  # Deliberate visibility simulation only; not a physical device test.
  a.evaluate("Object.defineProperty(document,'hidden',{configurable:true,get:()=>true})")
  reads=[]
  def req(r):
   if r.url.endswith('/api') and r.post_data_json and r.post_data_json.get('action')=='read':reads.append(r.post_data_json.get('room'))
  a.on('request',req);a.wait_for_timeout(2600);assert reads==[],reads
  z.locator('#rematch').click();z.locator('#playing').wait_for();assert z.locator('#board .square').first.get_attribute('data-square')=='a8'
  a.evaluate("Object.defineProperty(document,'hidden',{configurable:true,get:()=>false})");a.locator('#playing').wait_for(timeout=5000);a.wait_for_timeout(1500);assert a.locator('#board .square').first.get_attribute('data-square')=='h1';assert a.locator('#moves span').count()==0
  z.locator('[data-square=e2]').click();z.locator('[data-square=e4]').click();a.wait_for_timeout(1600);assert 'e4' in a.locator('#moves').inner_text();assert not errors
  print('Visibility simulation: 0 hidden rematch reads, one new room, swapped colors, new e4 sync PASS')
  b.close()
finally:srv.terminate()
