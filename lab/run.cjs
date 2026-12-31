const {chromium,webkit}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path');
const T={html:'text/html; charset=utf-8',css:'text/css',js:'text/javascript',svg:'image/svg+xml',webp:'image/webp',png:'image/png',jpg:'image/jpeg',woff2:'font/woff2',json:'application/json',mp3:'audio/mpeg',mp4:'video/mp4',webm:'video/webm'};
const root=process.cwd();
const srv=http.createServer((q,r)=>{let p=decodeURIComponent(q.url.split(/[?#]/)[0]);if(p.endsWith('/'))p+='index.html';const f=path.join(root,p);fs.readFile(f,(e,b)=>{if(e){r.writeHead(404);return r.end()}const h={'content-type':T[f.split('.').pop()]||'application/octet-stream','accept-ranges':'bytes'},g=/bytes=(\d+)-(\d*)/.exec(q.headers.range||'');if(g){const a=+g[1],z=g[2]?Math.min(+g[2],b.length-1):b.length-1;r.writeHead(206,{...h,'content-range':`bytes ${a}-${z}/${b.length}`,'content-length':z-a+1});return r.end(b.subarray(a,z+1))}r.writeHead(200,h);r.end(b)})}).listen(8123);
(async()=>{
 fs.mkdirSync('out',{recursive:true});
 if(fs.existsSync('lab/tur')){await require('./canli.cjs')('http://localhost:8123');srv.close();return}
 if(process.env.CANLI||fs.existsSync('lab/canli')){await require('./canli.cjs')();srv.close();return}
 if(fs.existsSync('lab/klipler.cjs')){await require('./klip.cjs')('http://localhost:8123');srv.close();return}
 if(fs.existsSync('lab/film.json')){await require('./film.cjs')('http://localhost:8123');srv.close();return}
 if(fs.existsSync('lab/sayfalar.json')){await require('./audit.cjs')('http://localhost:8123');srv.close();return}
 const plan=JSON.parse(fs.readFileSync('lab/plan.json'));
 const b={c:await chromium.launch(),w:await webkit.launch()};
 for(const s of plan){
  const br=b[s.b||'w'];
  const c=await br.newContext({viewport:{width:s.w||390,height:s.h||760},deviceScaleFactor:s.d||1,colorScheme:s.dark===false?'light':'dark',reducedMotion:s.rm?'reduce':'no-preference',isMobile:s.b==='c'?undefined:(s.w||390)<700,hasTouch:(s.w||390)<700,locale:'tr-TR',timezoneId:'Europe/Istanbul'});
  const p=await c.newPage();const err=[];
  p.on('pageerror',e=>err.push(String(e).slice(0,160)));p.on('console',m=>{if(m.type()==='error')err.push(m.text().slice(0,160))});p.on('response',r=>{if(r.status()>=400)err.push(r.status()+' '+r.url())});
  if(s.init)await p.addInitScript(s.init);
  await p.route(/gc\.zgo\.at|goatcounter|posthog/,r=>r.abort());
  try{
   await p.goto('http://localhost:8123'+s.u,{waitUntil:'load'});await p.waitForTimeout(s.t||900);
   for(const a of s.a||[]){if(a.click)await p.click(a.click,{timeout:4000});if(a.js)console.log(s.n,'js:',JSON.stringify(await p.evaluate(a.js)));await p.waitForTimeout(a.t||500)}
   if(s.png){await p.waitForFunction(()=>['hazir','hata'].includes(document.title),{timeout:40000});const d=await p.evaluate(()=>document.querySelector('canvas')?.toDataURL('image/png'));if(d)fs.writeFileSync('out/'+s.n+'.png',Buffer.from(d.split(',')[1],'base64'))}
   const o=await p.evaluate(()=>({tasma:document.documentElement.scrollWidth-innerWidth,h:document.documentElement.scrollHeight,y:Math.round(scrollY)}));
   if(!s.no){
    if(s.full){await p.evaluate(async()=>{document.querySelectorAll('img[loading=lazy]').forEach(i=>i.loading='eager');for(let y=0;y<document.body.scrollHeight;y+=600){scrollTo({top:y,behavior:'instant'});await new Promise(r=>setTimeout(r,60))}scrollTo({top:0,behavior:'instant'})});await p.waitForTimeout(500)}
    await p.screenshot({path:'out/'+s.n+'.jpg',type:'jpeg',quality:82,fullPage:!!s.full});
   }
   console.log(s.n,JSON.stringify(o),err.length?'HATA '+JSON.stringify([...new Set(err)]):'');
  }catch(e){console.log(s.n,'DUSTU',String(e).slice(0,400),JSON.stringify(err))}
  await c.close();
 }
 await b.c.close();await b.w.close();srv.close();
})();
