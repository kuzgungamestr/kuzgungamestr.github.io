import os
from playwright.sync_api import sync_playwright
exe=os.environ.get('CHROMIUM_BIN',os.path.abspath('../../chess-candidate/chromium-bin'))
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=exe,args=['--no-sandbox','--disable-gpu','--disable-dev-shm-usage','--no-proxy-server'])
 for label,viewport in [('desktop',{'width':1120,'height':880}),('mobile',{'width':390,'height':850})]:
  a=b.new_page(viewport=viewport);errors=[];a.on('pageerror',lambda e:errors.append(str(e)));a.goto('http://127.0.0.1:8938');a.locator('#modeClassic').click()
  assert a.locator('#practice').is_visible() and a.locator('#create').is_visible() and not a.locator('#lesson').is_visible()
  assert a.locator('#tab-play').get_attribute('aria-selected')=='true'
  a.screenshot(path='/tmp/kuzgo-v8-menu-'+label+'.png',full_page=True)
  a.locator('#timeControl').select_option('5+0')
  a.locator('#tab-learn').click();assert a.locator('#lesson').is_visible() and a.locator('#puzzleOpen').is_visible() and a.locator('#studyOpen').is_visible() and not a.locator('#create').is_visible()
  a.screenshot(path='/tmp/kuzgo-v8-learn-'+label+'.png',full_page=True)
  a.locator('#puzzleOpen').click();a.locator('#puzzleDialog').wait_for();a.locator('#puzzleClose').click()
  a.locator('#tab-compete').click();assert a.locator('#ranked').is_visible() and a.locator('#socialOpen').is_visible() and a.locator('#ranking').is_visible()
  assert a.locator('#timeControl').input_value()=='5+0'
  a.screenshot(path='/tmp/kuzgo-v8-compete-'+label+'.png',full_page=True)
  a.locator('#tab-compete').press('ArrowRight');assert a.locator('#tab-play').get_attribute('aria-selected')=='true' and a.locator('#timeControl').input_value()=='5+0'
  a.locator('#profileOpen').click();a.locator('#profileDialog').wait_for();a.locator('#profileClose').click()
  a.locator('#practice').click();a.locator('#botDialog').wait_for();a.locator('[data-skill="5"]').click();a.locator('#playing').wait_for()
  a.locator('[data-square=e2]').click();a.locator('[data-square=e4]').click();a.wait_for_function("document.querySelector('#moves').textContent.includes('e4')")
  assert a.evaluate('document.documentElement.scrollWidth<=innerWidth+1'), 'horizontal overflow'
  assert not errors,errors
  print(label,'PASS play, learn, compete, time preservation, keyboard tabs, profile, real legal practice move')
  a.close()
 b.close()
