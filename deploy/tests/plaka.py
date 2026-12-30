import os
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.getenv('CHROME'))
 errors=[]
 def page(w,h):
  a=b.new_page(viewport={'width':w,'height':h},has_touch=True)
  a.on('pageerror',lambda e:errors.append(str(e)))
  a.route('**/*',lambda r:r.continue_() if r.request.url.startswith('http://127.0.0.1:8953/') else r.abort())
  a.set_default_timeout(14000)
  a.goto('http://127.0.0.1:8953/online/?oyun=plaka')
  assert a.locator('[data-game=plaka]').get_attribute('aria-pressed')=='true'
  return a
 a=page(390,844);g=page(320,568)
 a.tap('#create');code=a.inner_text('.code');g.fill('#code',code);g.tap('#join button')
 a.tap('#friend');g.get_by_text('Kabul et',exact=True).tap()
 for x in [a,g]:x.tap('[data-op=ready]')
 for i in range(10):
  for x in [a,g]:x.wait_for_selector('[data-index="%s"]'%i)
  if i==0:
   for w,h in [(320,568),(390,844),(430,932),(740,390),(1366,768)]:
    a.set_viewport_size(dict(width=w,height=h))
    assert a.evaluate('document.documentElement.scrollWidth<=innerWidth')
    assert a.locator('[data-answer]').first.bounding_box()['height']>=44
    if w==390:a.screenshot(path='/tmp/plate.png')
  if i==3:
   g.reload();g.wait_for_selector('[data-index="3"]');print('reload OK')
  assert a.inner_text('.plate')==g.inner_text('.plate')
  assert a.inner_text('.choices')==g.inner_text('.choices')
  for j,x in enumerate([a,g]):x.tap('[data-index="%s"][data-answer="%s"]'%(i,j))
 for x in [a,g]:x.wait_for_selector('.score')
 print('scores',a.inner_text('.score'),g.inner_text('.score'))
 assert a.inner_text('.score').split(' – ')==g.inner_text('.score').split(' – ')[::-1]
 for x in [a,g]:x.tap('[data-op=again]')
 for x in [a,g]:x.wait_for_selector('[data-index="0"]')
 a.tap('#leave')
 for x in [a,g]:x.wait_for_selector('#create')
 a.tap('#create');a.tap('[data-invite]');g.get_by_text('seni',exact=False).wait_for()
 assert a.inner_text('.code')==g.input_value('#code')
 g.tap('#join button');a.wait_for_selector('[data-op=ready]')
 assert not errors,errors
 print('presence',a.inner_text('#population'));print('PASS')
