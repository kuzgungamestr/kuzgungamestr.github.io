from playwright.sync_api import sync_playwright
import os,subprocess,time
srv=subprocess.Popen(['node','server.mjs'])
try:
 time.sleep(.4)
 with sync_playwright() as p:
  b=p.chromium.launch(executable_path=os.environ.get('CHROMIUM_BIN',os.path.abspath('chromium-bin')),args=['--no-sandbox','--disable-gpu','--disable-dev-shm-usage','--no-proxy-server'])
  a=b.new_page(viewport={'width':390,'height':760}); z=b.new_page(viewport={'width':1100,'height':850})
  errors=[]
  for pg in [a,z]:
   pg.on('pageerror',lambda e:errors.append(str(e)));pg.goto('http://127.0.0.1:8080');pg.locator('#modeClassic').click()
   pg.locator('#tab-compete').click();pg.locator('#ranked').click();pg.locator('#acceptRank').click()
  a.wait_for_timeout(3000);assert a.locator('#playing').is_visible();assert z.locator('#playing').is_visible();assert a.locator('#hint').is_hidden();assert z.locator('#hint').is_hidden()
  for pg,f,t in [(a,'f2','f3'),(z,'e7','e5'),(a,'g2','g4'),(z,'d8','h4')]:
   pg.locator('[data-square='+f+']').click();pg.locator('[data-square='+t+']').click();pg.wait_for_timeout(1300)
  a.locator('#result').wait_for();z.locator('#result').wait_for();assert 'Elo -12' in a.locator('#resultDetail').inner_text();assert 'Elo +12' in z.locator('#resultDetail').inner_text()
  rank=z.locator('#ranking').inner_text();assert '1212' in rank and '1188' in rank
  z.locator('#review').click();z.locator('#prevReview').click();assert '3/4' in z.locator('#reviewText').inner_text();z.locator('#nextReview').click();assert 'Şah mat' in z.locator('#reviewText').inner_text();z.screenshot(path='v2-ranked-result.png',full_page=True);a.screenshot(path='v2-ranked-mobile.png',full_page=True);assert not errors,errors
  print('Separate Chromium contexts: matched, legal checkmate, no hint, Elo result and leaderboard PASS')
  b.close()
finally:srv.terminate()
