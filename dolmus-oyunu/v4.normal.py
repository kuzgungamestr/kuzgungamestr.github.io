"""python3 dolmus-oyunu/v4.browser.py (Playwright + Chromium).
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


import time
pages=[]
for i in range(1):
 p=load('dolmus-oyunu/#sefer=4-'+str(i+1)+'-100')
 p.evaluate("""()=>{
 let old=DolmusAday.step;DolmusAday.step=(s,...args)=>{window.state=s;return old(s,...args)};
 document.querySelector('#go').click();
 const key=(code,x)=>dispatchEvent(new KeyboardEvent(x?'keydown':'keyup',{code}));
 let t=performance.now();
 window.results=()=>[state.id,state.phase,state.served,state.delivered,state.missed,state.comfort,Math.round(state.time),Math.round((performance.now()-t)/1000)];
 let timer=setInterval(()=>{
 const s=window.state;if(!s)return;
 if(s.phase==='done'){clearInterval(timer);window.final=results();return}
 const r=DolmusAday.road(s);if(s.fare)key("Digit"+((30-s.fare.price)/5),true);
 key('KeyD',s.lane<.74);key('KeyE',r.can);key('KeyQ',r.offer);
 key('KeyW',s.speed<10&&r.delta>r.warn+.4&&r.delta>4);key('KeyS',s.speed>.3&&(r.delta<=r.warn+.4||r.delta<4));
 },50)
}""")
 pages.append(p)
for j in range(60):
 time.sleep(5)
 rows=[p.evaluate('window.final||results()') for p in pages]
 if j%4==0:print(rows,flush=True)
 if all(x[1]=='done' for x in rows):break
print('RESULT',rows,flush=True)
assert [x[2] for x in rows]==[4] and all(x[1]=='done' and x[4]==0 for x in rows)
b.close()
