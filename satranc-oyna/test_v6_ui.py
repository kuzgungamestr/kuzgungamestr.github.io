from playwright.sync_api import sync_playwright
import os,subprocess,time
srv=subprocess.Popen(['node','server.mjs'])
try:
 time.sleep(.4)
 with sync_playwright() as p:
  b=p.chromium.launch(executable_path=os.environ.get('CHROMIUM_BIN',os.path.abspath('chromium-bin')),args=['--no-sandbox','--disable-gpu','--disable-dev-shm-usage','--no-proxy-server'])
  a=b.new_page(viewport={'width':390,'height':760});z=b.new_page(viewport={'width':1100,'height':850});errors=[]
  for pg in [a,z]:
   pg.on('pageerror',lambda e:errors.append(str(e)));pg.goto('http://127.0.0.1:8080');pg.locator('#modeClassic').click();pg.locator('#profileOpen').click();pg.locator('#newProfile').click();pg.wait_for_function("document.querySelector('#profileSummary').textContent.includes('Elo')");pg.locator('#profileClose').click()
   pg.locator('#tab-compete').click();pg.locator('#socialOpen').click();pg.locator('[data-hub=friends]').click();pg.wait_for_function("document.querySelector('#friendCode').textContent.includes('Arkadaş kodun')")
  code=z.locator('#friendCode').inner_text().split(': ')[1];a.locator('#friendInput').fill(code);a.locator('#friendAdd').click();a.wait_for_function("document.querySelector('#socialNote').textContent.includes('Tamamlandı')")
  z.locator('#socialRefresh').click();z.locator('#friendRequests button').first.click();z.wait_for_function("document.querySelector('#friendList').textContent.includes('Gezgin')")
  a.locator('[data-hub=clubs]').click();a.locator('#clubTitle').fill('Ankara Satranç');a.locator('#clubCreate').click();a.wait_for_function("document.querySelector('#clubList').textContent.includes('Ankara Satranç')");code=a.locator('#clubList').inner_text().split('Kod ')[1].split(' · ')[0].strip()
  z.locator('[data-hub=clubs]').click();z.locator('#clubCode').fill(code);z.locator('#clubJoin').click();z.wait_for_function("document.querySelector('#clubList').textContent.includes('2 üye')")
  for pg in [a,z]:pg.locator('[data-hub=tournament]').click();pg.locator('#tournamentJoin').click();pg.locator('#tournamentQueue').wait_for()
  a.locator('#socialDialog').evaluate('(e)=>e.scrollTop=0');a.screenshot(path='v6-social-mobile.png')
  for pg in [a,z]:pg.locator('#tournamentQueue').click()
  a.locator('#playing').wait_for(timeout=10000);z.locator('#playing').wait_for(timeout=10000);assert 'TURNUVA' in a.locator('#modeLabel').inner_text()
  a.locator('#settingsOpen').click();a.locator('#boardTheme').select_option('contrast');a.locator('#shapeEnabled').check();a.locator('#settingsClose').click()
  assert a.locator('body').get_attribute('data-board-theme')=='contrast';assert a.locator('body').get_attribute('data-shape-markers')=='true'
  e2=a.locator('[data-square=e2]').bounding_box();e4=a.locator('[data-square=e4]').bounding_box()
  a.mouse.move(e2['x']+e2['width']/2,e2['y']+e2['height']/2);a.mouse.down();a.mouse.move(e4['x']+e4['width']/2,e4['y']+e4['height']/2,steps=8);a.mouse.up()
  z.wait_for_function("document.querySelector('#moves').textContent.includes('e4')",timeout=10000)
  z.locator('[data-square=e7]').click();z.locator('[data-square=e5]').click();a.wait_for_function("document.querySelector('#moves').textContent.includes('e5')")
  a.wait_for_timeout(300);a.evaluate('scrollTo(0,0)');z.evaluate('scrollTo(0,0)');a.screenshot(path='v6-play-mobile.png');z.screenshot(path='v6-play-desktop.png')
  a.on('dialog',lambda d:d.accept());a.locator('#matchToggle').click();a.locator('#resign').click();a.locator('#result').wait_for();z.locator('#result').wait_for()
  z.locator('#resultHome').click();z.locator('#tab-compete').click();z.locator('#socialOpen').click();z.locator('[data-hub=tournament]').click();z.wait_for_function("document.querySelector('#tournamentStandings').textContent.includes('maç')")
  assert not errors,errors
  print('Actual browser friends, club join, week tournament pair, persisted contrast and markers, mouse drag + tap synchronized PASS')
  b.close()
finally:srv.terminate()
