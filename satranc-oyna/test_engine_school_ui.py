from playwright.sync_api import sync_playwright
import os,subprocess,time
srv=subprocess.Popen(['node','server.mjs'])
try:
 time.sleep(.4)
 with sync_playwright() as p:
  b=p.chromium.launch(executable_path=os.environ.get('CHROMIUM_BIN',os.path.abspath('chromium-bin')),args=['--no-sandbox','--disable-gpu','--disable-dev-shm-usage','--no-proxy-server'])
  a=b.new_page(viewport={'width':390,'height':760});z=b.new_page(viewport={'width':1100,'height':850});errors=[];engine=[]
  for pg in (a,z):
   pg.on('pageerror',lambda e:errors.append(str(e)));pg.on('request',lambda r:engine.append(r.url) if 'stockfish-19-lite' in r.url else None);pg.goto('http://127.0.0.1:8080');pg.locator('#modeClassic').click()
  a.locator('#tab-learn').click();a.locator('#lesson').click()
  sequence=[('e2','e4'),('b1','c3'),('c1','f4'),('a1','a7'),('d1','h5'),('e1','d2'),('e4','d5'),('e1','f1'),('e1','g1'),('e5','d6'),('a7','a8'),('f7','g7'),('e5','f7'),('a4','b5'),('d2','d4')]
  for i,(f,t) in enumerate(sequence):
   assert f'Ders {i+1}' in a.locator('#turnText').inner_text()
   a.locator('[data-square='+f+']').click();a.locator('[data-square='+t+']').click()
   if i==10:a.locator('[data-prom=q]').click()
   a.wait_for_timeout(1500)
  a.locator('#result').wait_for();assert '15 ders' in a.locator('#resultDetail').inner_text()
  a.reload();a.locator('#modeClassic').click();a.locator('#tab-learn').click();a.locator('#lesson').click();assert '15 / 15' in a.locator('#lessonProgress').inner_text();a.locator('#lessonList').click();a.locator('#lessonChoices button').nth(11).click();assert 'Ders 12' in a.locator('#turnText').inner_text();a.locator('#back').click();print('15 lessons completed, saved across reload, lesson picker PASS',flush=True)
  for pg in (a,z):pg.locator('#tab-compete').click();pg.locator('#ranked').click();pg.locator('#acceptRank').click()
  a.wait_for_timeout(3000);assert a.locator('#playing').is_visible() and z.locator('#playing').is_visible();assert a.locator('#hint').is_hidden() and z.locator('#hint').is_hidden();assert len(engine)==0
  for pg,f,t in [(a,'f2','f3'),(z,'e7','e5'),(a,'g2','g4'),(z,'d8','h4')]:
   pg.locator('[data-square='+f+']').click();pg.locator('[data-square='+t+']').click();pg.wait_for_timeout(1300)
  z.locator('#result').wait_for();assert len(engine)==0;z.locator('#review').click();z.locator('#prevReview').click();cold=time.monotonic();z.locator('#engineAnalyze').click();z.wait_for_function("document.querySelector('#engineOutput').textContent.includes('Önerilen hamle:')",timeout=20000);cold=time.monotonic()-cold;t=z.locator('#engineOutput').inner_text();print(t,flush=True);assert 'Qh4#' in t and 'mat' in t
  warm=time.monotonic();z.locator('#engineAnalyze').click();z.wait_for_function("document.querySelector('#engineOutput').textContent.includes('Önerilen hamle:')",timeout=20000);warm=time.monotonic()-warm;print(f'Local Chromium cold/warm wall time: {cold:.3f}s / {warm:.3f}s',flush=True);assert any('.wasm' in x for x in engine),engine;z.screenshot(path='v3-engine-analysis.png',full_page=True);assert not errors,errors
  print('Stockfish actual WASM, Qh4# on prior position, lazy load only after ranked game PASS',flush=True)
  b.close()
finally:srv.terminate()
