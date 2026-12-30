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
 for game in sys.argv[1:] or ['satranc','mangala','tavla','okey']:
  print('start',game)
  pages=[page(game,i) for i in range(4 if game=='okey' else 2)]
  a,g=pages[:2]
  a.tap('#create');code=a.inner_text('.code')
  for x in pages[1:]:
   x.fill('#code',code);x.tap('#join button');x.wait_for_selector('#room')
  for x in pages:x.tap('[data-op=ready]')
  for x in pages:
   x.wait_for_selector('.mesa')
   assert x.evaluate('document.documentElement.scrollWidth<=innerWidth')
  a.screenshot(path='/tmp/'+game+'.png')
  def tap(x,v):x.tap('[data-play="'+v+'"]:enabled')
  if game=='satranc':
   for i,(u,v) in enumerate([('f2','f3'),('e7','e5'),('g2','g4'),('d8','h4')]):
    x=pages[i%2];tap(x,u);tap(x,v)
   for x in pages:tap(x,'again')
   g.wait_for_selector('[data-play="f2"]:enabled')
  if game=='mangala':
   tap(a,'0');g.wait_for_selector('[data-play="7"]:enabled');g.reload();tap(g,'7');a.wait_for_selector('[data-play="1"]:enabled')
  if game=='tavla':
   x=a if a.locator('.points button:enabled').count() else g
   x.locator('.points button:enabled').first.tap();x.locator('.points .target').first.tap();x.wait_for_selector('.mesa small:text-matches("→")')
  if game=='okey':
   for i,x in enumerate(pages):
    if i:tap(x,'stock')
    x.locator('.rack button:enabled').first.tap();tap(x,'out')
   a.wait_for_selector('[data-play=stock]')
   g.reload();g.wait_for_selector('.rack');assert g.locator('.rack button').count()==14
  a.tap('#leave')
  for x in pages:x.wait_for_selector('#create');x.close()
  print(game,'PASS')
 assert not errors,errors
