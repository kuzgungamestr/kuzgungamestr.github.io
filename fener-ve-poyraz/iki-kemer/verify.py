from screen import *
import json
replays=json.load(open('run.json'))
p.add_init_script('''let pending=[],now=100;window.requestAnimationFrame=cb=>pending.push(cb);
window.advance=n=>{while(n>0){let k=Math.min(n,6);n-=k;now+=k*1000/120;let a=pending;pending=[];a.forEach(cb=>cb(now))}}''')
for w,h in [(390,760),(1366,768),(320,650),(740,390),(430,932),(1024,600),(1920,1080)]:
 for mode in ['solo','duo']:
  p.set_viewport_size(dict(width=w,height=h));p.goto(url);p.evaluate('advance(2)');p.wait_for_timeout(120)
  if mode=='duo':p.evaluate('pause.click();change.click();advance(2)')
  out=p.evaluate("""()=>[...document.querySelectorAll('button')].map(b=>b.getBoundingClientRect()).filter(r=>r.width&&(r.width<44||r.height<44||r.right>innerWidth+1||r.bottom>innerHeight+1)).length""")
  print(w,mode,'small or clipped',out,flush=True)
  if w not in [390,1366]:continue
  p.evaluate("""()=>{let role=0;const key=(code,on)=>document.body.dispatchEvent(new KeyboardEvent(on?'keydown':'keyup',{code,bubbles:true,cancelable:true}));
  window.run=([k,n])=>{let [r,d,j,w]=k.split(' ').map(Number);
   if(document.querySelector('#swap')&&role!==r){key('KeyQ',true);key('KeyQ',false);role=r}
   let keys=[d?(r?(d<0?'ArrowLeft':'ArrowRight'):(d<0?'KeyA':'KeyD')):null,j?(r?'ArrowUp':'KeyW'):null,w?'Enter':null].filter(Boolean);
   keys.forEach(x=>key(x,true));advance(n);keys.forEach(x=>key(x,false))
  }}""")
  elapsed=0;times=[3.7,7.9,9.95,12.85,14.1,15.35]
  for key,n in replays:
   while times and elapsed+n>=round(times[0]*120):
    value=times.pop(0);k=round(value*120)-elapsed
    if k:p.evaluate('data=>run(data)',[key,k])
    n-=k;elapsed+=k
    p.screenshot(path=f'/tmp/{w}{mode}{value}.png')
   if n:p.evaluate('data=>run(data)',[key,n]);elapsed+=n
  print('result',p.locator('#title').text_content(),p.locator('#info').text_content(),flush=True)
  assert p.locator('#title').text_content().startswith('İki kemer açıldı')
