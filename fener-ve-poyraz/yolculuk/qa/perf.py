from screen import *
import json
p.set_viewport_size({'width':390,'height':760})
for n in [10,11,10,11]:
 p.goto(url.replace('11.html',str(n)+'.html'));p.wait_for_timeout(550)
 print(n,p.evaluate("""async rows=>{
 let time=performance.now(),delta=[],prev=time,next=time,role=0,done=false;
 const key=(code,on)=>document.body.dispatchEvent(new KeyboardEvent(on?'keydown':'keyup',{code,bubbles:true,cancelable:true}));
 function frame(t){if(done)return;if(t>prev)delta.push(t-prev);prev=t;requestAnimationFrame(frame)}
 requestAnimationFrame(frame);
 for(let [k,n] of rows){let [r,d,j,w]=k.split(' ').map(Number);
 if(role!==r){key('KeyQ',true);key('KeyQ',false);role=r}
 let keys=[d?(d<0?'KeyA':'KeyD'):null,j?'KeyW':null,w?'KeyE':null].filter(Boolean);
 keys.forEach(x=>key(x,true));next+=n*1000/120;await new Promise(resolve=>setTimeout(resolve,Math.max(0,next-performance.now())));keys.forEach(x=>key(x,false))}
 done=true;delta.sort((a,b)=>a-b);return {ms:performance.now()-time,frames:delta.length,median:delta[delta.length>>1],p95:delta[Math.floor(delta.length*.95)],long:delta.filter(x=>x>50).length,heap:performance.memory?.usedJSHeapSize}
 }""",[[f'{i%2} {1 if i%4<2 else -1} {int(j==0)} {i%2}',k] for i in range(30) for j,k in enumerate([26,94])]),flush=True)
