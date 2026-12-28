"""python3 dolmus-oyunu/aday/tarayici.test.py (Playwright + Chromium).
Dış ağa çıkmadan depo kaynaklarını çalıştırır. Kayıtlar geçici profildedir.
"""
import os
from pathlib import Path
from urllib.parse import urlparse
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[2]
pw = sync_playwright().start()
b = pw.chromium.launch(executable_path=os.getenv('CHROMIUM') or None)
errors = []

def serve(route):
    url = urlparse(route.request.url)
    path = (root / url.path.lstrip('/')).resolve()
    if url.hostname != 'game.local' or root not in path.parents:
        return route.abort()
    if path.is_dir():
        path /= 'index.html'
    return route.fulfill(path=path) if path.is_file() else route.abort()

def load(path='dolmus-oyunu/aday/'):
    p=b.new_page(viewport=dict(width=390,height=760),has_touch=True)
    p.route('**/*',serve)
    p.on('pageerror',lambda e:errors.append(str(e)[:130]))
    p.goto('http://game.local/'+path)
    p.wait_for_timeout(350)
    return p

# Normal hızda ilk ders ve eski sürümler
p=load('dolmus-oyunu/aday/')
p.set_default_timeout(18000)
p.evaluate("""()=>{localStorage.setItem('kuzgun-dolmus-v1','{"best":[{"points":270}]}');localStorage.setItem('kuzgun-dolmus-yokus-v2','{"best":[{},{"points":533}]}');}""")
p.reload();p.click('#routes');assert '270' in p.inner_text('#list') and '533' in p.inner_text('#list');p.click('#back');p.click('#go')
p.keyboard.down('w')
p.wait_for_selector('[data-key=right].focus');p.keyboard.down('d');p.wait_for_timeout(1100);p.keyboard.up('d')
p.wait_for_selector('[data-key=brake].focus');p.keyboard.up('w');p.keyboard.down('s')
p.wait_for_selector('[data-key=door].ready');p.keyboard.up('s');p.keyboard.down('e');p.wait_for_timeout(300);p.keyboard.up('e');p.wait_for_timeout(4800)
print('1st real time',p.inner_text('#stat'),p.inner_text('#stop'));assert p.inner_text('#stat').startswith('2/8')
p.click('#pause');p.click('#reset');assert p.inner_text('#stop').startswith('1/4')
for url in ['#sefer=2-1-23-1-200','#meydan=abc','#sefer=3-4-222']:
 q=load('dolmus-oyunu/aday/'+url);print('hash',q.url)
 if url.startswith('#sefer=3'):assert '222' in q.inner_text('#line')
 if url.startswith('#sefer=2'):assert '/dolmus-oyunu/#sefer=2' in q.url
 if url.startswith('#meydan'):assert '/harita.html#meydan=' in q.url
 q.close()
p.close()
# Gerçek zamanlı CDP dokunma, ses ve ölçüler
p=load('dolmus-oyunu/aday/')
p.set_default_timeout(2500)
p.evaluate("""()=>{
const old=DolmusAday.step;DolmusAday.step=(s,...a)=>{window.state=s;return old(s,...a)};
window.starts=[];const a=AudioBufferSourceNode.prototype.start;AudioBufferSourceNode.prototype.start=function(...args){starts.push(this.buffer.duration);return a.apply(this,args)}
}""")
p.tap('#go')
c=p.context.new_cdp_session(p)
def touch(t,points):
 c.send('Input.dispatchTouchEvent',dict(type='touch'+t,touchPoints=[dict(x=x,y=y,id=i)for i,x,y in points]))
def pos(k,i):
 r=p.locator('[data-key='+k+']').bounding_box();return (i,r['x']+r['width']/2,r['y']+r['height']/2)
g=pos('gas',1);d=pos('right',2)
touch('Start',[g,d]);p.wait_for_timeout(1200);touch('End',[d]);p.wait_for_timeout(3900);print(p.evaluate('[state.speed,state.lane,starts.slice(0,6)]'),flush=True)
assert p.evaluate('state.speed>5&&state.lane>.65')
touch('Move',[(1,120,200)]);touch('End',[]);p.wait_for_timeout(300);assert not p.locator('.pressed').count()
touch('Start',[g]);touch('Cancel',[]);p.wait_for_timeout(90);assert not p.locator('.pressed').count()
for event in ['blur','orientationchange']:
 p.keyboard.down('w');p.evaluate("e=>dispatchEvent(new Event(e))",event);assert p.locator('#settings').is_visible();p.keyboard.up('w');p.tap('#resume');p.wait_for_timeout(150);assert not p.locator('.pressed').count()
p.tap('#pause');p.tap('[data-sound-toggle]');p.wait_for_timeout(250);print('fx music',p.evaluate('[Ses.acik,document.querySelector("[data-music-toggle]").ariaPressed]'));assert not p.evaluate('Ses.acik')
p.tap('[data-music-toggle]');p.wait_for_timeout(200);assert p.get_attribute('[data-music-toggle]','aria-pressed')=='false'
p.tap('#reset');p.wait_for_timeout(100);assert p.evaluate("state.position==0")
print('touch audio reset PASS')
for w,h in [(320,640),(390,760),(430,900),(740,390),(1024,600),(1366,768),(1920,1080)]:
 p.set_viewport_size(dict(width=w,height=h));p.wait_for_timeout(130)
 if p.locator('#resume').is_visible():p.tap('#resume')
 assert p.evaluate("Array.from(document.querySelectorAll('nav button')).every(b=>{let r=b.getBoundingClientRect();return r.width>=44&&r.height>=44&&r.left>=0&&r.right<=innerWidth&&r.bottom<=innerHeight})")
 print('controls',w,h,'PASS')
assert p.evaluate("starts.some(x=>x>40)&&starts.some(x=>x>8&&x<15)")
p.close()
# Denetimli saat. Üretim koduna test arayüzü eklemeden, oyun durumunu
# yalnızca okuyarak tuş basışlarıyla tüm hatları sür.
p=load('dolmus-oyunu/aday/')
p.evaluate("""()=>{
 localStorage.setItem('kuzgun-dolmus-yokus-v2','{"best":[{"points":401}]}')
 const old=DolmusAday.step;DolmusAday.step=(s,...a)=>{window.state=s;return old(s,...a)}
 window.clock=performance.now();window.requestAnimationFrame=f=>window.nextFrame=f;
 window.run=(until)=>{
 const key=(code,x)=>dispatchEvent(new KeyboardEvent(x?'keydown':'keyup',{code}));
 for(let n=0;n<2700;n++){
 const s=window.state||DolmusAday.create(),r=DolmusAday.road(s);
 if(s.phase==='done'||until(s))return [s.id,s.phase,s.index,s.delivered,s.comfort,s.missed,s.time];
 key('KeyD',s.lane<.74);key('KeyE',r.can);key('KeyQ',r.offer);
 key('KeyW',s.speed<10&&r.delta>r.warn+1&&r.delta>4);key('KeyS',s.speed>.3&&(r.delta<=r.warn+1||r.delta<4));
 window.nextFrame(window.clock+=100)
 }
 throw Error(JSON.stringify([state.position,state.index,state.speed,state.phase,document.querySelector('#hint').textContent]))
 }
}""")
p.wait_for_timeout(180)
def run(test):
 print(p.evaluate('()=>run(s=>'+test+')'),flush=True)
p.evaluate("document.querySelector('#go').click()")
run('s.position>36')
run("s.phase==='boarding'&&s.elapsed>1.1")
run("s.index===1&&s.position>143")
run("s.index===1&&s.phase==='boarding'&&s.elapsed>1.2")
run("false")
print(p.inner_text('#report'),p.evaluate("localStorage.getItem('kuzgun-dolmus-yokus-v2')"),flush=True)
assert p.evaluate("state.phase==='done' && state.missed===0 && state.delivered===8")
assert p.evaluate("JSON.parse(localStorage.getItem('kuzgun-dolmus-yokus-v2')).best[0].points===401")
for i in range(4):
  p.evaluate("()=>{window.state=null;document.querySelector('#next').click()}");run('false')
  assert p.evaluate("state.phase==='done' && !state.missed && !state.people.length && state.bonus>0")
p.evaluate("document.querySelector('#again').click()")
assert p.locator('#play').is_visible()
b.close()
pw.stop()
assert not errors,errors
print('5 hat / 28 durak PASS')
