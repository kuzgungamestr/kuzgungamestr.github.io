"""python3 dolmus-oyunu/v4.desktop.py (Playwright + Chromium).
Dış ağa çıkmadan depo kaynaklarını çalıştırır. Kayıtlar geçici profildedir.
"""
import os
from pathlib import Path
from urllib.parse import urlparse
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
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

def load(path='dolmus-oyunu/'):
    p=b.new_page(viewport=dict(width=390,height=760),has_touch=True)
    p.route('**/*',serve)
    p.on('pageerror',lambda e:errors.append(str(e)[:130]))
    p.goto('http://game.local/'+path)
    p.wait_for_timeout(350)
    return p


p=b.new_page(viewport=dict(width=1366,height=768),has_touch=False,reduced_motion="reduce")
def route(r):
 f=Path(urlparse(r.request.url).path.lstrip('/'))
 if f.is_dir():f=f/'index.html'
 if f.is_file():r.fulfill(path=f)
 else:r.abort()
p.route('**/*',route)
p.goto('http://game.local/dolmus-oyunu/#sefer=4-1-100')
p.evaluate("""()=>{localStorage.setItem('kuzgun-dolmus-mahalle-v3',JSON.stringify({best:[581]}))}""")
p.reload();p.click('#routes');assert '581' in p.inner_text('#list');p.click('#back')
p.evaluate("""()=>{
window.aud=[];let a=AudioBufferSourceNode.prototype.start;AudioBufferSourceNode.prototype.start=function(...args){aud.push(args[1]);return a.apply(this,args)};
let old=DolmusAday.step;DolmusAday.step=(s,...args)=>{window.state=s;return old(s,...args)};
}""")
p.click('#go');p.wait_for_timeout(500)
def snap():return p.evaluate("document.querySelector('canvas').toDataURL()")
x=snap();p.wait_for_timeout(400);assert x==snap()
p.keyboard.down('d');p.keyboard.down('w');p.wait_for_timeout(1000);p.keyboard.up('d');p.wait_for_timeout(3900);assert snap()!=x
p.screenshot(path='/tmp/pc4.png')
p.keyboard.up('w')
p.evaluate("""()=>{
 const key=(code,x)=>dispatchEvent(new KeyboardEvent(x?'keydown':'keyup',{code}));
 const timer=setInterval(()=>{
 const s=window.state,r=DolmusAday.road(s);
 if(s.phase==='boarding'){clearInterval(timer);return}
 key('KeyD',s.lane<.74);key('KeyE',r.can);key('KeyW',s.speed<10&&r.delta>r.warn+.4&&r.delta>4);key('KeyS',s.speed>.3&&(r.delta<=r.warn+.4||r.delta<4));
 },50)
}""")
p.wait_for_selector('#fare',timeout=20000);p.keyboard.press('3');p.wait_for_timeout(500);print(p.inner_text('#ask'),p.evaluate('aud.slice(-12)'))
assert p.evaluate('state.change===1&&[9.54,2.51,16.2,16.55].every(x=>aud.includes(x))')
p.screenshot(path='/tmp/pcdoor.png')
assert p.evaluate("JSON.parse(localStorage.getItem('kuzgun-dolmus-mahalle-v3')).best[0]===581")
print('Desktop / standstill / V3 / FX / fare PASS')
b.close()
