// Oyunun gercek ekrani, kare kare: sayfanin saati adim adim ilerler, her adimda ekran alinir. Oyun kodu degismez.
const {chromium}=require('playwright'),fs=require('fs'),{spawn}=require('child_process');
const SAAT=`(()=>{const RI=setInterval.bind(window),RC=clearInterval.bind(window),RT=setTimeout.bind(window);
let V=1000,n=1;const T=new Map(),R=new Map(),D0=Date.now()-1000;
performance.now=()=>V;const OD=Date;Date.now=()=>Math.round(D0+V);
window.requestAnimationFrame=f=>{R.set(++n,f);return n};window.cancelAnimationFrame=i=>R.delete(i);
const ekle=(f,ms,a,tek)=>{const id=++n;ms=Math.max(tek?0:4,+ms||0);T.set(id,{f,t:V+ms,ms,a,tek});return id};
window.setTimeout=(f,ms,...a)=>ekle(f,ms,a,true);window.setInterval=(f,ms,...a)=>ekle(f,ms,a,false);
window.clearTimeout=window.clearInterval=i=>T.delete(i);
const nefes=async()=>{for(let i=0;i<6;i++)await null};
let yonet=false;const A=new Map();
function anim(){if(!yonet)return;for(const a of document.getAnimations()){if(!A.has(a)){a.pause();const b=+a.currentTime||0;A.set(a,V-(b<40&&b>0?0:b));}
 const s=A.get(a),son=a.effect?.getComputedTiming().endTime??Infinity,c=V-s;if(c>=son&&son!==Infinity){A.delete(a);try{a.finish()}catch{}}else a.currentTime=c}}
window.__her=null;window.__olay=[];window.__adim=async ms=>{const h=V+ms;
 for(let g=0;g<400;g++){let k=null;for(const [i,x] of T)if(x.t<=h&&(!k||x.t<k[1].t))k=[i,x];if(!k)break;V=Math.max(V,k[1].t);if(k[1].tek)T.delete(k[0]);else k[1].t=V+k[1].ms;try{typeof k[1].f==='function'&&k[1].f(...k[1].a)}catch(e){console.error('Z '+e)}await nefes()}
 V=h;if(window.__her)window.__her(V);const q=[...R.values()];R.clear();for(const f of q){try{f(V)}catch(e){console.error('K '+e)}}await nefes();anim()};
window.__v=()=>V;let hiz=1,mes=false;let P=RI(async()=>{if(mes)return;mes=true;for(let i=0;i<hiz;i++)await __adim(1000/60);mes=false},16);
window.__hiz=h=>{hiz=h};window.__dur=async()=>{RC(P);while(mes)await new Promise(r=>RT(r,5));yonet=true;anim();window.__olay.length=0;return V};
let a0=(Math.random()*2**32)>>>0;window.__tohum=x=>{a0=x>>>0};let sirada=null;window.__ilk=x=>{sirada=x/2**32};
Math.random=()=>{if(sirada!==null){const r=sirada;sirada=null;return r}a0=a0+0x6D2B79F5|0;let t=Math.imul(a0^a0>>>15,1|a0);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
window.W=ms=>new Promise(r=>setTimeout(r,ms));window.log=(...x)=>__olay.push([+V.toFixed(1),...x]);
let S;Object.defineProperty(window,'Ses',{configurable:true,get:()=>S,set(v){S=v&&{cal:(a,n)=>{log('ses',a,n||1);return v.cal(a,n)},dongu:(a,h,g)=>{log('dongu',a,h,g);return v.dongu(a,h,g)},sustur:()=>{log('sustur');v.sustur()},get acik(){return true}}}});
let M;Object.defineProperty(window,'MaviSes',{configurable:true,get:()=>M,set(v){M=v&&{...v,hiss:k=>{log('mavi',k?'close':'open');return true},coin:()=>{log('mavi','coin');return true},foot:()=>{log('mavi','foot');return true},stop:()=>{log('mavi','stop');v.stop()},run:(s,c)=>{log('yol',+s.speed.toFixed(2),c.brake?1:0,c.right||c.left?1:0)}}}});
window.PARMAK=(x,y,ms=230)=>{const d=document.createElement('div');d.style.cssText='position:fixed;z-index:2147483647;pointer-events:none;width:50px;height:50px;border-radius:50%;background:#ffffff66;border:2.5px solid #ffffffd0;box-shadow:0 2px 9px #0006;left:'+(x-25)+'px;top:'+(y-25)+'px';(document.querySelector('dialog[open]')||document.body).append(d);setTimeout(()=>{d.style.opacity=.5;d.style.transform='scale(1.18)'},ms-60);setTimeout(()=>d.remove(),ms)};
window.DOK=(e,bas=90)=>{e=typeof e==='string'?document.querySelector(e):e;const r=e.getBoundingClientRect();PARMAK(r.x+r.width/2,r.y+r.height/2);log('dokun',r.x+r.width/2,r.y+r.height/2);setTimeout(()=>e.click(),bas)};
try{localStorage.setItem('hrafel.game.measurement.v2','no')}catch{}
})();`;
module.exports=async kok=>{
 const P=require('./klipler.cjs');fs.mkdirSync('out',{recursive:true});
 const sec=fs.existsSync('lab/sec.txt')?fs.readFileSync('lab/sec.txt','utf8').trim().split(/\s+/):Object.keys(P);
 const cek=async ad=>{const s=P[ad],b=await chromium.launch(),c=await b.newContext({viewport:{width:s.w,height:s.h},deviceScaleFactor:s.d,hasTouch:true,isMobile:true,colorScheme:'dark',locale:'tr-TR',timezoneId:'Europe/Istanbul'}),p=await c.newPage(),err=[];const t0=Date.now();
  p.on('pageerror',e=>err.push(String(e).slice(0,200)));p.on('console',m=>{if(m.type()==='error'&&!/Failed to load/.test(m.text()))err.push(m.text().slice(0,160))});
  await p.addInitScript(SAAT+(s.init||''));await p.route(/gc\.zgo\.at|goatcounter|posthog|supabase/,r=>r.abort());
  try{
   await p.goto(kok+s.u,{waitUntil:'load'});await p.waitForTimeout(1200);if(s.css)await p.addStyleTag({content:s.css});
   const js=async k=>{const r=await p.evaluate(k);if(r!==undefined&&r!==null)console.log(ad,'js',JSON.stringify(r).slice(0,700))};
   for(const a of s.once||[]){if(a.js)await js(a.js);if(a.bekle)await p.waitForFunction(a.bekle,null,{polling:50,timeout:240000});if(a.t)await p.waitForTimeout(a.t)}
   const v0=await p.evaluate('__dur()'),x=await c.newCDPSession(p);
   const ff=spawn('ffmpeg',['-y','-v','error','-f','image2pipe','-framerate','30','-c:v','mjpeg','-i','-','-vf','scale=trunc(iw/2)*2:trunc(ih/2)*2:out_range=tv:out_color_matrix=bt709,format=yuv420p','-c:v','libx264','-preset','veryfast','-crf',String(s.crf||15),'-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','out/'+ad+'.mp4'],{stdio:['pipe','inherit','inherit']});
   const bitti=new Promise(r=>ff.on('close',r));let kare=0;const iz=[],damga=[];
   const cekim=async sn=>{const N=Math.round(sn*30);for(let i=0;i<N;i++){const e=await x.send('Page.captureScreenshot',{format:'jpeg',quality:93,optimizeForSpeed:true,clip:{x:0,y:0,width:s.w,height:s.h,scale:s.k||s.d}});if(!ff.stdin.write(Buffer.from(e.data,'base64')))await new Promise(r=>ff.stdin.once('drain',r));
     iz.push(await p.evaluate(async z=>{const r=window.__iz?.()??null;await __adim(1000/60);await __adim(1000/60);return [+(__v()-z-1000/30).toFixed(1),r]},v0));kare++}};
   for(const a of s.film){if(a.ad){damga.push([+(kare/30).toFixed(2),a.ad])}if(a.js)await js(a.js);if(a.t)await cekim(a.t);if(a.kadar){const d=kare;while(!(await p.evaluate(a.kadar))&&(kare-d)/30<(a.en||20))await cekim(1/30)}}
   ff.stdin.end();await bitti;
   const olay=(await p.evaluate('__olay')).map(e=>[+(e[0]-v0).toFixed(1),...e.slice(1)]);
   fs.writeFileSync('out/'+ad+'.json',JSON.stringify({w:s.w,h:s.h,d:s.d,kare,damga,olay,iz}));
   console.log(ad,'kare',kare,'sn',(kare/30).toFixed(1),'gecen',((Date.now()-t0)/1000).toFixed(0),JSON.stringify(damga),err.length?JSON.stringify([...new Set(err)]):'');
  }catch(e){console.log(ad,'DUSTU',String(e).slice(0,500),JSON.stringify(err));try{await p.screenshot({path:'out/'+ad+'-hata.jpg',type:'jpeg'})}catch{}}
  await b.close()};
 const q=sec.slice();await Promise.all([0,1,2,3].map(async()=>{while(q.length)await cek(q.shift())}));
};
