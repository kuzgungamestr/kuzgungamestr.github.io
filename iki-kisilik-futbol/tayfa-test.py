from playwright.sync_api import sync_playwright
from pathlib import Path
from urllib.parse import urlsplit
import os,json,sys
root=Path(__file__).resolve().parents[1]
url='https://kuzgungames.com.tr/iki-kisilik-futbol/'
pw=sync_playwright().start()
b=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM',None),args=['--no-sandbox','--disable-gpu'])
errors=[]; sockets=[]
def relay(ws):
 sockets.append(ws)
 def handle(raw):
  m=json.loads(raw)
  if m['event']=='phx_join':
   ws.topic=m['topic'];ws.send(json.dumps(dict(topic=ws.topic,event='phx_reply',ref=m['ref'],payload=dict(status='ok'))))
  elif m['event']=='broadcast':
   for x in sockets[:]:
    if x!=ws and getattr(x,'topic','')==m['topic']:x.send(raw)
 ws.on_message(handle)
 if 'drop' not in sys.argv and 'transfer' not in sys.argv:ws.on_close(lambda *args:sockets.remove(ws) if ws in sockets else None)
def page(n,link='',w=390,h=760):
 p=b.new_page(viewport={'width':w,'height':h},has_touch=True,permissions=['clipboard-read','clipboard-write'])
 p.set_default_timeout(12000)
 def serve(r):
  f=root/urlsplit(r.request.url).path.lstrip('/')
  if f.is_dir():f=f/'index.html'
  if f.is_file():r.fulfill(path=f)
  else:r.abort()

 if 'real' not in sys.argv:p.route_web_socket('**/*',relay)
 p.on('pageerror',lambda e:(print('JS',e),errors.append(str(e))))
 p.goto(link or url,wait_until='domcontentloaded')
 p.wait_for_timeout(1550)
 if p.get_by_text('Ölçümsüz devam et').is_visible():p.get_by_text('Ölçümsüz devam et').click()
 if not link:
  p.click('#online');p.click('[data-go=tayfa]')
 p.fill('#nick','Oyuncu'+str(n))
 return p
def click(p,a):p.click('[data-act="'+a+'"]')
def shot(p,f):p.screenshot(path='/tmp/'+f+'.jpg',quality=76)
p=page(1);shot(p,'t1')
if 'solo' in sys.argv:
 click(p,'local');shot(p,'t2');p.select_option('#rule','gold');click(p,'start');p.wait_for_timeout(2400);shot(p,'t3')
 p.wait_for_selector('.result .finish',timeout=65000);shot(p,'t4')
 if 'video' in sys.argv:
  click(p,'video');p.wait_for_selector('.result',timeout=9500);p.wait_for_timeout(350)
  with p.expect_download() as saved: click(p,'video')
  saved.value.save_as('/tmp/gol.webm')
 click(p,'replay');p.wait_for_selector('.result .finish',timeout=9000);click(p,'next');p.wait_for_selector('.match');print('solo replay ok',errors);sys.exit()
click(p,'create');p.wait_for_timeout(1050);print(p.locator('#tayfa').inner_text()[:170])
click(p,'invite');link=p.evaluate('navigator.clipboard.readText()');assert link.startswith(url+'#tayfa=')
pages=[p]
for n in range(2,int(sys.argv[1])+1):
 q=page(n,link,740,390) if n==2 else page(n,link)
 click(q,'join');q.wait_for_selector('#people');pages.append(q)
if 'transfer' in sys.argv:
 p.wait_for_function("document.querySelectorAll('#people span').length===3")
 p.wait_for_timeout(900)
 if sockets:sockets.pop(0)
 click(p,'exit')
 p=pages[1]
 p.wait_for_function("document.querySelector('#count').textContent.includes('Kaptansın')")
 p.wait_for_function("document.querySelectorAll('#people span').length===2")
 print('captain PASS')
 pages=pages[1:]
if 'drop' in sys.argv:
 assert len(sockets)>=2
 sockets.pop().close(code=4001,reason='test');p.wait_for_timeout(2500)
 print('recovered',q.inner_text('#count'))
p.select_option('#format',sys.argv[2]);p.select_option('#rule','gold')
if sys.argv[2]=='team':
 initial=p.inner_text('#people')
 click(p,'rotate')
 assert p.inner_text('#people')!=initial
click(p,'start')
for t in pages:t.wait_for_selector('#status')
p.wait_for_timeout(2350);shot(p,'multi');shot(q,'guest');print([x.inner_text('#status') for x in pages])
if sys.argv[2]=='king':click(q,'react1');p.wait_for_timeout(250);print('reaction',p.inner_text('#call'))
def play():
 active=[t for t in pages if t.locator('[data-key=shoot]').count()]
 for i,t in enumerate(active):
  t.evaluate("""i=>{
    let n=0;
    const key=(code,down)=>window.dispatchEvent(new KeyboardEvent(down?'keydown':'keyup',{code}));
    const step=()=>{
       if(!document.querySelector('.match')||n>350){clearInterval(timer);return}
       if(n%17===0||n%17===12){let right=(n%17===0)!==!!(i%2);key('ArrowLeft',!right);key('ArrowRight',right)}
       if(n%(7+i)===0){key('ArrowUp',true);key('ArrowUp',false)}
       key('Space',true);key('Space',false);n++;
    };let timer=setInterval(step,165+i*28);step()
  }""",i)
 for t in pages:t.wait_for_selector('.result',timeout=98000)
 print('final',p.locator('#tayfa').inner_text()[:190],errors)
play()
if sys.argv[2]=='king':
 q.locator('#votes summary').click();click(q,'vote0');p.wait_for_function("document.querySelector('#votes').innerText.includes('1 oy')")
if sys.argv[2] in ('series','team'):
 for t in pages[::-1]:click(t,'next')
else:click(p,'next')
for t in pages:t.wait_for_selector('.match')
if sys.argv[2] in ('cup','league') and len(pages)<=4:
 for j in range(2):
  play()
  if j==0:
   click(p,'next')
   for t in pages:t.wait_for_selector('.match')
 assert '🏆' in p.locator('.result').inner_text()
 if sys.argv[2]=='league':
  click(p,'history');assert 'Lig arşivi' in p.locator('#tayfa').inner_text()
print('PASS',sys.argv[2],len(pages));assert not errors
b.close();pw.stop()
