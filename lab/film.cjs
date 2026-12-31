// Oyunun gercek ekranini kare kare alir: CDP screencast -> ffmpeg. plan: lab/film.json
const {chromium}=require('playwright'),fs=require('fs'),{execFileSync}=require('child_process');
// Agir cizim makinede yavas kalmasin diye oyunun saati cekimde S kat yavaslar, film sonra S kat hizlanir.
const YAVAS=`(()=>{let S=1,r0=performance.now(),v0=r0;const P=performance.now.bind(performance),D=Date.now()-P(),now=()=>v0+(P()-r0)/S,raf=requestAnimationFrame.bind(window),st=setTimeout.bind(window),ct=clearTimeout.bind(window);
performance.now=now;Date.now=()=>Math.round(D+now());window.requestAnimationFrame=f=>raf(()=>f(now()));window.setTimeout=(f,ms,...a)=>st(f,(ms||0)*S,...a);const I=new Map();let n=1e8;window.setInterval=(f,ms,...a)=>{const id=++n,t=()=>I.set(id,st(()=>{if(I.has(id)){t();typeof f==='function'?f(...a):0}},(ms||0)*S));t();return id};window.clearInterval=window.clearTimeout=id=>{if(I.has(id)){ct(I.get(id));I.delete(id)}else ct(id)};
window.__yavas=s=>{v0=now();r0=P();S=s}})();`;
module.exports=async(kok)=>{
 const plan=JSON.parse(fs.readFileSync('lab/film.json'));fs.mkdirSync('out',{recursive:true});
 const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
 const cek=async s=>{
  const w=s.w||840,h=s.h||600,c=await b.newContext({viewport:{width:w,height:h},deviceScaleFactor:s.d||1,colorScheme:s.dark?'dark':'light',hasTouch:!!s.dok,isMobile:!!s.dok,locale:'tr-TR',timezoneId:'Europe/Istanbul'}),p=await c.newPage(),err=[];
  p.on('pageerror',e=>err.push(String(e).slice(0,200)));p.on('console',m=>{if(s.log)console.log(s.n,'>',m.text().slice(0,300))});
  await p.addInitScript(YAVAS+'window.W=ms=>new Promise(r=>setTimeout(r,ms));'+(s.init||''));
  await p.route(/gc\.zgo\.at|goatcounter|posthog|supabase/,r=>r.abort());
  try{
   await p.goto(kok+s.u,{waitUntil:'load'});await p.waitForTimeout(s.t||1500);
   let S=1;const yap=async a=>{if(a.yol){for(const q of await p.evaluate(a.yol)){await p.mouse.move(q[0],q[1]);await p.waitForTimeout((a.ara||25)*S)}}if(a.click)await p.click(a.click,{timeout:5000});if(a.xy)await p.mouse.click(a.xy[0],a.xy[1]);if(a.git)await p.mouse.move(...a.git);if(a.bas)await p.mouse.down();if(a.birak)await p.mouse.up();if(a.tus)await p.keyboard.press(a.tus,{delay:(a.d||40)*S});if(a.in)await p.keyboard.down(a.in);if(a.cik)await p.keyboard.up(a.cik);if(a.js){const r=await p.evaluate(a.js);if(r!==undefined&&r!==null)console.log(s.n,'js:',JSON.stringify(r).slice(0,900))}if(a.foto)await p.screenshot({path:'out/'+s.n+'-'+a.foto+'.jpg',type:'jpeg',quality:80});await p.waitForTimeout((a.t??300)*S)};
   for(const a of s.once||[])await yap(a);
   if(s.film){
    const x=await c.newCDPSession(p),K=[];const d='kare/'+s.n;fs.mkdirSync(d,{recursive:true});
    x.on('Page.screencastFrame',e=>{K.push([e.metadata.timestamp,K.length]);fs.writeFileSync(d+'/'+String(K.length-1).padStart(5,'0')+'.jpg',Buffer.from(e.data,'base64'));x.send('Page.screencastFrameAck',{sessionId:e.sessionId}).catch(()=>{})});
    let dur=false,cekim;if(s.keskin)cekim=(async()=>{while(!dur){const a=Date.now(),e=await x.send('Page.captureScreenshot',{format:'jpeg',quality:92,optimizeForSpeed:true,clip:{x:0,y:0,width:w,height:h,scale:s.d||1}}).catch(()=>null);if(!e)continue;K.push([(a+Date.now())/2000,K.length]);fs.writeFileSync(d+'/'+String(K.length-1).padStart(5,'0')+'.jpg',Buffer.from(e.data,'base64'))}})();else await x.send('Page.startScreencast',{format:'jpeg',quality:92,maxWidth:w*2,maxHeight:h*2,everyNthFrame:1});
    if(s.s>1){S=s.s;await x.send('Animation.enable');await x.send('Animation.setPlaybackRate',{playbackRate:1/S});await p.evaluate(s=>__yavas(s),S)}const is=(async()=>{for(const a of s.film)await yap(a)})().catch(e=>console.log(s.n,'film hata',String(e).slice(0,200)));
    await Promise.race([is,p.waitForTimeout((s.en||9000)*S)]);await is;dur=true;await cekim;if(!s.keskin)await x.send('Page.stopScreencast');
    let l='';for(let i=0;i<K.length;i++)l+=`file '${String(i).padStart(5,'0')}.jpg'\nduration ${i+1<K.length?Math.max(.005,K[i+1][0]-K[i][0]).toFixed(4):'0.04'}\n`;fs.writeFileSync(d+'/l.txt',l);
    execFileSync('ffmpeg',['-y','-v','error','-f','concat','-safe','0','-i',d+'/l.txt','-vf','setpts=PTS/'+S+',fps=30,scale=trunc(iw/2)*2:trunc(ih/2)*2','-c:v','libx264','-crf','17','-pix_fmt','yuv420p','out/'+s.n+'.mp4']);
    console.log(s.n,'film kare',K.length,'sn',(((K.at(-1)?.[0]||0)-(K[0]?.[0]||0))/S).toFixed(1),'S',S,err.length?JSON.stringify([...new Set(err)]):'');
   }else console.log(s.n,'tamam',err.length?JSON.stringify([...new Set(err)]):'');
  }catch(e){console.log(s.n,'DUSTU',String(e).slice(0,300),JSON.stringify(err))}
  await c.close();
 };
 for(const s of plan)await cek(s);
 await b.close();
};
