from playwright.sync_api import sync_playwright
import os,subprocess,time
srv=subprocess.Popen(['node','server.mjs'])
try:
 time.sleep(.4)
 with sync_playwright() as p:
  b=p.chromium.launch(executable_path=os.environ.get('CHROMIUM_BIN',os.path.abspath('chromium-bin')),args=['--no-sandbox','--disable-gpu','--disable-dev-shm-usage','--no-proxy-server'])
  a=b.new_page(viewport={'width':390,'height':760});errors=[];a.on('pageerror',lambda e:errors.append(str(e)));a.goto('http://127.0.0.1:8080');a.locator('#modeClassic').click();a.locator('#tab-learn').click();a.locator('#lesson').click()
  def open_challenge():
   a.locator('#lessonList').click();a.locator('#lessonChoices button').last.click();assert 'Şah ve kaleyi' in a.locator('#coachText').inner_text();assert 'c7' not in a.locator('#coachText').inner_text()
  def move(f,t):
   a.locator('[data-square='+f+']').click();a.locator('[data-square='+t+']').click()
  open_challenge();move('d5','b6');assert 'çatal değil' in a.locator('#coachText').inner_text();move('d5','c7');assert 'İlk hamlede' not in a.locator('#resultDetail').inner_text();a.locator('#resultHome').click()
  a.locator('#tab-learn').click();a.locator('#lesson').click();open_challenge();move('d5','c7');assert 'İlk hamlede, yardımsız doğru' in a.locator('#resultDetail').inner_text();assert not errors,errors
  print('Independent fork position: wrong check rejected, true fork accepted, first unassisted attempt distinguished PASS')
  b.close()
finally:srv.terminate()
