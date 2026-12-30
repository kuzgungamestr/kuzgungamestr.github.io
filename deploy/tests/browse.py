import os
from playwright.sync_api import sync_playwright
import sys
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.getenv('CHROME'))
 errors=[]
 def page(game,i):
  w,h=[(390,844),(320,568),(740,390),(1366,768)][i]
  a=b.new_page(viewport={'width':w,'height':h},has_touch=True)
  a.on('pageerror',lambda e:(errors.append(str(e)),print(str(e)[:140])))
  a.route('**/*',lambda r:r.continue_() if r.request.url.startswith('http://127.0.0.1:8953/') else r.abort())
  a.set_default_timeout(22000)
  a.goto('http://127.0.0.1:8953/online/?oyun='+game)
  assert a.locator('[data-game='+game+']').get_attribute('aria-pressed')=='true'
  a.fill('#name','Test'+str(i))
  return a
 a,g,j=[page('mangala',i) for i in range(3)]
 a.tap('#create');code=a.inner_text('.code')
 g.tap('#directory summary')
 g.get_by_text('için açık oda yok',exact=False).wait_for()
 assert code not in g.inner_text('#rooms')
 print('private hidden')
 j.tap('#match');j.wait_for_selector('#room')
 g.wait_for_selector('#rooms button')
 assert '1/2' in g.inner_text('#rooms')
 for w,h in [(320,568),(390,844),(430,932),(740,390),(1366,768)]:
  g.set_viewport_size(dict(width=w,height=h))
  assert g.evaluate('document.documentElement.scrollWidth<=innerWidth')
  if w==390:g.screenshot(path='/tmp/v2lobby.png',full_page=True)
 g.tap('#rooms button')
 for x in [j,g]:x.tap('[data-op=ready]')
 j.tap('[data-play="0"]')
 g.wait_for_selector('[data-play="7"]:enabled')
 print('public joined')
 old=g.inner_text('.wood')
 g.context.set_offline(True)
 g.wait_for_selector('#overlay')
 g.wait_for_timeout(2000)
 g.context.set_offline(False)
 g.locator('#overlay').wait_for(state='hidden')
 assert old==g.inner_text('.wood')
 g.tap('[data-play="7"]');j.wait_for_selector('[data-play="1"]:enabled')
 print('offline recovery')
 j.tap('#leave');g.wait_for_selector('#create')
 a.tap('#leave');a.wait_for_selector('#create')
 assert not errors,errors
 print('PASS')
