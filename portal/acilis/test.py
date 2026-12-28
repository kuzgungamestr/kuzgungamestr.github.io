import os
from urllib.parse import urlsplit
from playwright.sync_api import sync_playwright
from pilot import ROOT, GAME, pilot

overlay=pilot()
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM') or None,args=['--disable-gpu'])
 for mode,w,h in [('before',390,760),('slow',390,760),('cup',1366,768),('small',320,600),('error',740,390),('fast',1366,768),('offline',390,760),('timeout',390,760)]:
  page=b.new_page(viewport={'width':w,'height':h},has_touch=w<800,reduced_motion='reduce' if mode=='small' else 'no-preference')
  page.set_default_timeout(4500)
  waiting=[];errors=[];recovered=False
  page.on('pageerror',lambda e:errors.append(str(e)))
  def serve(route):
   u=urlsplit(route.request.url)
   path=(ROOT/u.path.lstrip('/')).resolve()
   if u.hostname!='game.local' or ROOT not in path.parents:return route.abort()
   if path.is_dir():path=path/'index.html'
   if mode=='offline' and not recovered and path.name=='hazir.js':return route.abort()
   if path.name=='ankara.webp':
    if mode=='error' and not recovered:return route.abort()
    if mode in ('before','slow','cup','small','timeout') and not recovered:
     waiting.append(route);return
   if path.parent==GAME and path.name in overlay and mode!='before':
    return route.fulfill(body=overlay[path.name],content_type='text/html; charset=utf-8' if path.suffix=='.html' else 'application/javascript; charset=utf-8')
   if path.is_file():return route.fulfill(path=path)
   route.abort()
  page.route('**/*',serve)
  page.goto('http://game.local/iki-kisilik-futbol/'+('#kupa' if mode=='cup' else ''),wait_until='domcontentloaded')
  page.wait_for_timeout(330)
  screen=page.locator('#kg-open')
  app=page.locator('#app')
  if mode=='before':
   assert waiting and page.locator('#solo').is_visible() and not app.evaluate('e=>e.inert')
   print('before: clickable with missing field')
   for route in waiting:route.fulfill(path=GAME/'ankara.webp')
  elif mode in ['offline','error','timeout']:
   if mode=='timeout':
    page.wait_for_selector('#kg-open button:visible',timeout=12000)
    assert app.evaluate('e=>e.inert')
    page.wait_for_selector('#kg-open progress[hidden]',state='attached',timeout=19000)
    for route in waiting:route.fulfill(path=GAME/'ankara.webp')
    page.wait_for_timeout(180)
    assert app.evaluate('e=>e.inert')
   page.wait_for_selector('#kg-open button:visible')
   assert app.evaluate('e=>e.inert')
   recovered=True
   page.click('#kg-open button')
   screen.wait_for(state='detached')
   page.click('#solo')
   page.wait_for_selector('#app[data-scene=play]')
   print(mode,'retry and play PASS')
  else:
   if mode!='fast':
    assert waiting and app.evaluate('e=>e.inert') and screen.is_visible()
    assert app.get_attribute('data-scene')=='home'
    assert page.evaluate("document.querySelector('#kg-open progress').position<1")
    if mode=='small':assert screen.locator('svg').evaluate("e=>getComputedStyle(e).animationName")=='none'
    page.screenshot(path='/tmp/boot-'+mode+'.png')
    for route in waiting:route.fulfill(path=GAME/'ankara.webp')
   screen.wait_for(state='detached')
   assert not app.evaluate('e=>e.inert')
   if mode!='cup':page.click('#solo')
   page.wait_for_selector('#app[data-scene=play]')
   assert not errors,errors
   print(mode,w,h,'play PASS')
  page.close()
 b.close()
