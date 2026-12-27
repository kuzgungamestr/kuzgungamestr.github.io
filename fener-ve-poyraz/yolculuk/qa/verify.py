from screen import *
import json
replays=json.load(open('routes.json'))
p.add_init_script('''let pending=[],now=100;window.requestAnimationFrame=cb=>pending.push(cb);
window.advance=n=>{while(n>0){let k=Math.min(n,11);n-=k;now+=k*1000/120;let a=pending;pending=[];a.forEach(cb=>cb(now))}}''')
for w,h,mode in [(1366,768,'solo'),(390,760,'duo')]:
 for i,route in enumerate(replays):
  p.set_viewport_size(dict(width=w,height=h));p.goto(url+f'?oda={i+1}&mod={mode}');p.evaluate('advance(2)');p.wait_for_timeout(150);p.evaluate('advance(2)')
  p.screenshot(path=f'/tmp/room{w}-{i+1:02}.png')
  out=p.evaluate("""()=>[...document.querySelectorAll('button')].map(b=>b.getBoundingClientRect()).filter(r=>r.width&&(r.width<44||r.height<44||r.right>innerWidth+1||r.bottom>innerHeight+1)).length""")
  print(w,mode,'small or clipped',out,flush=True)
  if w not in [390,1366]:continue
  p.evaluate("""()=>{let role=0;const key=(code,on)=>document.body.dispatchEvent(new KeyboardEvent(on?'keydown':'keyup',{code,bubbles:true,cancelable:true}));
  window.run=([k,n])=>{let [r,d,j,w]=k.split(' ').map(Number);
   if(document.querySelector('#swap')&&role!==r){key('KeyQ',true);key('KeyQ',false);role=r}
   let keys=[d?(r?(d<0?'ArrowLeft':'ArrowRight'):(d<0?'KeyA':'KeyD')):null,j?(r?'ArrowUp':'KeyW'):null,w?'Enter':null].filter(Boolean);
   keys.forEach(x=>key(x,true));advance(n);keys.forEach(x=>key(x,false))
  }}""")
  p.evaluate('rows=>rows.forEach(run)',route if w==1366 else json.load(open("bonus.json"))[i])
  print(i+1,p.locator('#title').text_content(),p.locator('#info').text_content().split('\n')[0],flush=True)
  assert out==0 and p.locator('#title').text_content()=='Oda tamamlandı!'
  if w==390 and i:assert 'Tılsım bulundu' in p.locator('#info').text_content()
