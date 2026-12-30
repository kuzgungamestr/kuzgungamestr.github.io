from playwright.sync_api import sync_playwright
import os
url=os.getenv('KO_URL','http://127.0.0.1:8787')
with sync_playwright() as p:
 b=p.chromium.launch(**({'executable_path':os.environ['CHROME']} if os.getenv('CHROME') else {}))
 errors=[]
 def page(w,h):
  x=b.new_page(viewport=dict(width=w,height=h),has_touch=True)
  x.set_default_timeout(5500)
  x.on('pageerror',lambda e:(errors.append(str(e)),print(e)))
  x.goto(url)
  return x
 a=page(390,844);g=page(740,390)
 def click(x,s):x.locator(s).tap()
 def wait(x,s):x.locator(s).wait_for(state='visible')
 for w,h in [(320,568),(430,932),(1366,768),(390,844)]:
  a.set_viewport_size(dict(width=w,height=h))
  assert a.evaluate('document.documentElement.scrollWidth<=innerWidth')
 a.fill('#name','Mavi');g.fill('#name','Kızıl')
 click(a,'#create');wait(a,'.code');code=a.inner_text('.code')
 g.goto(url+'/#'+code);assert g.input_value('#code')==code
 click(g,'#join button');wait(a,'[data-op=ready]')
 c=page(320,568)
 c.fill('#code',code);click(c,'#join button')
 c.get_by_text('Oda bulunamadı veya dolu.',exact=True).wait_for()
 c.close();print('full room rejected')
 click(a,'#friend');g.get_by_text('Kabul et',exact=True).tap()
 for x in (a,g):click(x,'[data-op=ready]')
 for x in (a,g):
  for n in range(6):
   click(x,f'[data-box="{n}"]')
   x.wait_for_selector(f'[data-box="{n}"]:disabled')
  if x==g:click(x,'[data-op=pazarlik]');x.locator('[data-op=pazarlik]').wait_for(state='hidden')
  click(x,'[data-op=al]')
 for x in (a,g):wait(x,'[data-op=again]')
 print('kutu',a.inner_text('.score'),g.inner_text('.score'))
 assert a.inner_text('.score').split(' – ')==g.inner_text('.score').split(' – ')[::-1]
 for x in (a,g):click(x,'[data-op=again]')
 wait(a,'.grid');g.reload();wait(g,'.grid');wait(a,'.grid')
 click(a,'#leave');wait(g,'#create')
 assert a.inner_text('#count')=='1'
 print('rematch, resume, friends OK')
 click(a,'#create');click(a,'[data-invite]');g.get_by_text('seni',exact=False).wait_for()
 assert g.input_value('#code')==a.inner_text('.code')
 click(g,'#join button');wait(a,'[data-op=ready]');click(a,'#leave');wait(g,'#create')
 print('friend invite OK')
 for x in (a,g):
  click(x,'[data-game=fener]');click(x,'#match')
 for x in (a,g):click(x,'[data-op=ready]')
 def pos(x):
  f=x.frame_locator('iframe').locator('canvas[data-positions]')
  return [int(i) for i in f.get_attribute('data-positions').split(',')]
 print('start',pos(a),pos(g))
 for x in (a,g):
  x.frame_locator('iframe').locator('canvas').tap()
  x.keyboard.down('ArrowRight');x.wait_for_timeout(420);x.keyboard.up('ArrowRight')
 a.wait_for_timeout(450);print('moved',pos(a),pos(g))
 assert pos(a)==pos(g) and pos(a)[0]>105 and pos(g)[1]>174
 g.frame_locator('iframe').locator('#pause').tap();wait(a,'#overlay');click(g,'[data-op=resume]')
 g.reload();print('resumed',pos(g));assert pos(a)==pos(g)
 if g.locator('[data-op=resume]').is_visible():click(g,'[data-op=resume]')
 a.locator('#overlay').wait_for(state='hidden')
 assert g.frame_locator('iframe').locator('#swap').inner_text()=='Poyraz'
 assert a.frame_locator('iframe').locator('#swap').inner_text()=='Fener'
 a.frame_locator('iframe').locator('#pause').tap();click(a,'[data-op=leave]');wait(g,'#create')
 a.locator('summary').tap();click(a,'[data-remove]')
 g.wait_for_timeout(350);print('counts',a.text_content('#count'),g.text_content('#count'));assert a.text_content('#count')==g.text_content('#count')=='0'
 assert not errors, errors
 print('PASS')
 b.close()
