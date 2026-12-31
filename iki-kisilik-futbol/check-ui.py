from pathlib import Path
from playwright.sync_api import sync_playwright
from urllib.parse import urlparse
import os
root=Path(__file__).resolve().parent.parent
url='https://kuzgungames.com.tr/iki-kisilik-futbol/'
errors=[]
def route(r):
 f=root/urlparse(r.request.url).path.lstrip('/')
 if f.is_dir(): f=f/'index.html'
 if f.is_file():r.fulfill(path=f)
 elif '/online/' in r.request.url:r.fulfill(body='lobby')
 else:r.abort()
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('CHROMIUM','/tmp/chromium'),args=['--no-sandbox','--disable-gpu'])
 for w,h in [(390,760),(320,640),(740,390),(430,932),(1366,768),(1024,600),(1920,1080)]:
  p=b.new_page(viewport=dict(width=w,height=h),has_touch=w<800,reduced_motion='reduce')
  p.on('pageerror',lambda e:errors.append(str(e)))
  p.route('**/*',route);p.set_default_timeout(9000);p.goto(url)
  p.wait_for_selector('#app:not([inert])')
  if p.get_by_text('Ölçümsüz devam et').is_visible():p.get_by_text('Ölçümsüz devam et').click()
  p.wait_for_timeout(300)
  bad=p.evaluate("""()=>[...document.querySelectorAll('#actions button,#actions a,#homeTools button,#back')].filter(b=>{let r=b.getBoundingClientRect();return r.width<44||r.height<44||!b.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))||r.bottom>innerHeight||r.x<0||r.right>innerWidth}).map(b=>b.id||b.textContent)""")
  print(w,'hit',bad);errors.extend(bad)
  if w==390:
   p.screenshot(path='/tmp/menu.png')
   p.click('#online');p.screenshot(path='/tmp/online.png')
   p.fill('#ticket','https://invalid.test/#tayfa='+'x'*43);p.click('[data-go=net-join]');assert p.inner_text('#notice')
   p.fill('#ticket',url+'#tayfa='+'x'*43);p.click('[data-go=net-join]');p.wait_for_selector('[data-act=join]');p.click('[data-act=exit]')
   p.click('#solo');p.wait_for_timeout(220);p.screenshot(path='/tmp/ready.png')
   p.keyboard.down('Space');p.keyboard.down('ArrowRight')
   p.wait_for_timeout(3700);p.screenshot(path='/tmp/match.png')
   p.wait_for_selector('[data-go=next]',timeout=125000);p.screenshot(path='/tmp/end.png');print('score',p.inner_text('.result'))
   p.keyboard.up('Space');p.keyboard.up('ArrowRight');p.click('[data-go=next]');p.wait_for_selector('#app[data-scene=play]');p.click('#pause');p.click('[data-go=home]')
  p.click('#duo');p.wait_for_selector('#pads.two .unit:nth-child(2)',state='attached');p.click('#pause');p.click('[data-go=home]')
  p.click('#cup');p.wait_for_selector('#app[data-scene=play]');p.click('#pause');p.click('[data-go=home]')
  p.click('#online');p.click('[data-go=ko-lobby]');p.wait_for_url('**/online/?oyun=mac');p.close()
 print('errors',errors);assert not errors
