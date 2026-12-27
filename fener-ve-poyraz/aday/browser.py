# Run from repo root. Requires Python Playwright and Chromium.
import os,sys,subprocess,tempfile,json
from pathlib import Path
root=Path(__file__).resolve().parent
import threading,http.server
server=http.server.ThreadingHTTPServer(("127.0.0.1",0),http.server.SimpleHTTPRequestHandler)
threading.Thread(target=server.serve_forever,daemon=True).start()
from playwright.sync_api import sync_playwright
pw=sync_playwright().start()
b=pw.chromium.launch(executable_path=os.getenv('CHROME'),args=['--enable-precise-memory-info'])
p=b.new_page(viewport={'width':390,'height':760},has_touch=True,is_mobile=True)
p.on("pageerror",lambda e:print('ERROR',e))
def visit(d):p.goto('http://127.0.0.1:'+str(server.server_port)+'/'+d+'/');p.wait_for_timeout(400)
def buttons(): print(p.locator('button:visible').evaluate_all('bs=>bs.map(b=>b.id+":"+b.innerText).slice(0,32)'))

if sys.argv[1]=='touch':
 visit('fener-ve-poyraz/aday')
 p.click('#solo')
 cdp=p.context.new_cdp_session(p)
 def touch(kind,*points):
  cdp.send('Input.dispatchTouchEvent',{'type':'touch'+kind,'touchPoints':[dict(id=i,x=x,y=y) for i,x,y in points]})
 def pos(act,i=1):
  r=p.locator('[data-act='+act+']:visible').first.bounding_box();return i,r['x']+r['width']/2,r['y']+r['height']/2
 def held(n):
  v=p.locator('.held').count();print('held',v,flush=True);assert v==n
 print('context default',p.evaluate("""()=>['#controls button','#scene','#helpDialog'].map(x=>document.querySelector(x).dispatchEvent(new MouseEvent('contextmenu',{bubbles:true,cancelable:true})))"""))
 for act in ('right','left'):
  touch('Start',pos(act));p.wait_for_timeout(5010);held(1);touch('Move',(1,190,200));touch('End');held(0)
 p.click('#swap')
 points=[pos(a,i+1) for i,a in enumerate(['right','jump','wind'])]
 touch('Start',*points);held(3);touch('Cancel');held(0)
 for e in ['orientationchange','blur']:
  touch('Start',pos('left'));p.evaluate("e=>window.dispatchEvent(new Event(e))",e);held(0);touch('End')
 p.keyboard.press('Escape');p.click('#pauseMenu');p.click('#duo');touch('Start',pos('right'),pos('wind',2));held(2);touch('End');held(0)
 sys.exit(0)

if sys.argv[1]=='checks':
 p.set_default_timeout(3500)
 url='http://127.0.0.1:'+str(server.server_port)+'/fener-ve-poyraz/aday/'
 p.emulate_media(reduced_motion='reduce',color_scheme='dark')
 p.goto(url)
 p.evaluate("""()=>{localStorage.setItem('kuzgun-sarnic-v5',JSON.stringify({solo:[null,null,null,{stars:3,time:11}]}));localStorage.setItem('kuzgun-sarnic-v9','bad')}""")
 p.reload();p.click('#rooms')
 assert p.locator('#roomList button').nth(6).is_enabled()
 print('v5 unlock + corrupt v9 OK')
 p.click('#today');p.keyboard.press('Escape');p.click('#restart')
 assert p.locator('#timer').inner_text()=='0:00'
 p.click('#sound');assert not p.evaluate('Ses.acik')
 p.click('#sound');assert p.evaluate('Ses.acik')
 print('daily, restart, mute, reduced motion, dark OK')
 for version in [3,4,5,9]:
  p.goto(url+'?oda='+str(version)+'#rota'+str(version)+'=duo-3-1200-1700')
  assert 'Hedef' in p.inner_text('#startName')
  p.click('#solo');assert p.is_visible('.duo-pads')
  print('link',version,'OK')
 p.evaluate("localStorage.clear()")
 p.add_init_script("""Object.defineProperty(window,'localStorage',{get(){throw Error('disabled')}})""")
 p.goto(url)
 p.click('#solo')
 assert p.is_visible('#controls')
 print('storage blocked OK')
 sys.exit(0)

if sys.argv[1]=='size':
 p.set_default_timeout(1800)
 for w,h in [(320,650),(390,760),(430,932),(740,390),(1024,600),(1366,768),(1920,1080)]:
  p.set_viewport_size({'width':w,'height':h})
  visit('fener-ve-poyraz/aday')
  for m in ['solo','duo']:
   p.click('#'+m);p.wait_for_timeout(220)
   print(w,m,p.evaluate("""()=>Array.from(document.querySelectorAll('#controls button')).map(b=>[b.id||b.dataset.act,b.getBoundingClientRect()]).filter(([k,r])=>r.width&&(r.width<44||r.height<44||r.x<0||r.right>innerWidth||r.bottom>innerHeight)).map(([k,r])=>[k,r.x,r.width,r.height,r.bottom])"""),flush=True)
 
   p.keyboard.press('Escape');p.click('#pauseMenu')
 sys.exit(0)

if sys.argv[1]=='metrics':
 import sys
 for i in range(2):
  visit(sys.argv[2]);p.click('#solo')
  print(p.evaluate("""()=>new Promise(done=>{let d=[],t0=performance.now(),last=t0,k='',mem=performance.memory.usedJSHeapSize;function run(t){let ms=t-t0,a=Math.floor(ms/1000)%2?'KeyA':'KeyD';if(k!==a){window.document.body.dispatchEvent(new KeyboardEvent('keyup',{code:k,bubbles:true}));document.body.dispatchEvent(new KeyboardEvent('keydown',{code:a,bubbles:true}));k=a}if(last>t0)d.push(t-last);last=t;if(ms<30000)return requestAnimationFrame(run);d.sort((a,b)=>a-b);done({frames:d.length,p50:d[d.length>>1],p95:d[Math.floor(.95*d.length)],over50:d.filter(x=>x>50).length,heap:[mem,performance.memory.usedJSHeapSize]})}requestAnimationFrame(run)})"""),flush=True)
 sys.exit(0)

assert sys.argv[1] in ['solo','duo']
p.set_default_timeout(2400)
p.add_init_script("""let pending=[],ms=100;window.requestAnimationFrame=fn=>pending.push(fn);window.advance=(n=1)=>{while(n>0){let count=Math.min(n,8);n-=count;ms+=count*1000/120;const f=pending;pending=[];for(const fn of f)fn(ms)}}""")
with tempfile.TemporaryDirectory() as temp:
 dest=Path(temp)/'keys.json'
 subprocess.run(['node',root/'test.cjs',dest],check=True)
 replays=json.loads(dest.read_text())
for i in range(20):
 p.goto('http://127.0.0.1:'+str(server.server_port)+'/fener-ve-poyraz/aday/?oda='+str(i+1))
 p.evaluate("advance(2)");p.wait_for_timeout(190);p.evaluate("advance(2)")
 def shot(j):
  if i==0 and os.getenv('SHOTS'):p.screenshot(path='frame'+str(j)+'.png')
 shot(0)
 p.evaluate("mode=>{document.getElementById(mode).click();advance()}",sys.argv[1])
 for half in [0,1]:
  n=len(replays[i])//2
  p.evaluate("""rows=>{
   const press=(code,on)=>document.body.dispatchEvent(new KeyboardEvent(on?'keydown':'keyup',{code,bubbles:true,cancelable:true}));
   for(const [key,count] of rows){
    let [r,d,j,w]=key.split('/').map(Number);
    if(!document.querySelector('.solo-pad').hidden&&+document.querySelector('#stage').dataset.active!==r){press('KeyQ',true);press('KeyQ',false)}let keys=[d?(r?(d<0?'ArrowLeft':'ArrowRight'):(d<0?'KeyA':'KeyD')):null,j?(r?'ArrowUp':'KeyW'):null,w&&r?'Enter':null].filter(Boolean);
    keys.forEach(k=>press(k,true));advance(count);keys.forEach(k=>press(k,false));
   }
  }""",replays[i][n:] if half else replays[i][:n])
  if half:p.evaluate("advance(3)")
  p.wait_for_timeout(130 if not half else 640);p.evaluate("advance()" if half else "true");shot(half+1)
 print(i+1,p.evaluate('document.querySelector("#stage").dataset.view'),p.locator('#endStats').text_content(),flush=True)
 assert p.is_visible("#result")
