from playwright.sync_api import sync_playwright
import os, subprocess,time,json
rows=json.load(open('public/puzzles.json')); src=min([p for p in rows if p['theme']=='mateIn1' and p['level']==0],key=lambda p:p['rating'])
srv=subprocess.Popen(['node','server.mjs'])
try:
 time.sleep(.4)
 with sync_playwright() as p:
  b=p.chromium.launch(executable_path=os.environ.get('CHROMIUM_BIN',os.path.abspath('chromium-bin')),args=['--no-sandbox','--disable-gpu','--disable-dev-shm-usage','--no-proxy-server'])
  a=b.new_page(viewport={'width':390,'height':760},accept_downloads=True);z=b.new_page(viewport={'width':1100,'height':850});errors=[];engine=[]
  for pg in [a,z]:
   pg.on('pageerror',lambda e:errors.append(str(e)));pg.on('request',lambda r:engine.append(r.url) if 'stockfish-19-lite' in r.url else None);pg.goto('http://127.0.0.1:8080');pg.locator('#modeClassic').click()
  a.locator('#tab-learn').click();a.locator('#puzzleOpen').click();a.locator('#puzzleTheme').select_option('mateIn1');a.locator('#puzzleLevel').select_option('0');a.locator('#puzzleStart').click()
  m=src['moves'][1];a.locator('[data-square='+m[:2]+']').click();a.locator('[data-square='+m[2:4]+']').click();
  if len(m)>4:a.locator('[data-prom='+m[4]+']').click()
  assert 'tamamlandı' in a.locator('#lessonProgress').inner_text()
  a.locator('#back').click();a.locator('#tab-learn').click();a.locator('#puzzleOpen').click();assert '1 / 300' in a.locator('#puzzleSummary').inner_text();a.locator('#puzzleClose').click()
  a.locator('#tab-learn').click();a.locator('#studyOpen').click();a.locator('#openingChoices button').first.click();a.locator('#studyNext').click();assert 'e4' in a.locator('#moves').inner_text();a.locator('#back').click()
  # Real online pair; coach engine must remain unused until result.
  assert len(engine)==0
  for pg in [a,z]:pg.locator('#tab-compete').click();pg.locator('#ranked').click();pg.locator('#acceptRank').click()
  a.wait_for_timeout(3000);assert a.locator('#playing').is_visible() and z.locator('#playing').is_visible();assert len(engine)==0
  for pg,f,t in [(a,'f2','f3'),(z,'e7','e5'),(a,'g2','g4'),(z,'d8','h4')]:
   pg.locator('[data-square='+f+']').click();pg.locator('[data-square='+t+']').click();pg.wait_for_timeout(900)
  a.locator('#result').wait_for();assert len(engine)==0
  with a.expect_download() as info:a.locator('#pgnExport').click()
  text=open(info.value.path()).read();assert 'Qh4#' in text and '0-1' in text
  a.locator('#review').click();a.locator('#reviewCoach').click();a.wait_for_function("document.querySelector('#reviewProgress').textContent.includes('kendi hamlen incelendi')",timeout=30000)
  assert a.locator('#reviewFindings article').count()>=1
  a.locator('#reviewFindings article button').first.click();assert 'Motor önerisi' in a.locator('#reviewFindings article').first.inner_text()
  a.locator('#reviewFindings article button').nth(1).click();assert 'daha iyi bir hamle' in a.locator('#reviewProgress').inner_text()
  assert any('.wasm' in x for x in engine)
  a.screenshot(path='v5-coach-mobile.png',full_page=True)
  a.locator('#resultHome').click();a.locator('#profileOpen').click();a.wait_for_function("document.querySelector('#profileHistory').textContent.includes('Elo -12')");assert 'Elo -12' in a.locator('#profileHistory').inner_text();a.locator('#profileClose').click()
  a.locator('#tab-play').click();a.locator('#practice').click();a.locator('[data-skill="0"]').click();a.locator('[data-square=e2]').click();a.locator('[data-square=e4]').click();a.wait_for_function("document.querySelectorAll('#moves span').length===2",timeout=15000);assert 'Kuzgo' in a.locator('#coachText').inner_text()
  a.screenshot(path='v5-bot-mobile.png');assert not errors,errors
  print('300 puzzle subset, real mate puzzle saved, opening, real local Stockfish graded bot, PGN actual download, real UCI full review and retry, no live ranked engine PASS')
  b.close()
finally:srv.terminate()
