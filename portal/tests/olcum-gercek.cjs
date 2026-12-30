'use strict';
const fs=require('node:fs'),path=require('node:path'),{GAMES}=require('../game-session-metrics');
const root=path.resolve(__dirname,'../..'),profile=process.argv[2];
const [engine,width,height]={phone:['webkit',390,760],small:['webkit',360,640],desktop:['chromium',1366,768]}[profile];
const src=fs.readFileSync(__dirname+'/olcum-izni-browser.cjs','utf8');const covered=eval('('+/function covered\(\)\{[\s\S]*?\n\}/.exec(src)[0]+')');
const START={'kedi-kuyrugu':'#daily','salkim-sacak':'#daily','iki-kisilik-futbol':'#solo','kazi-var':'#arcade','sehir-dedektifi':'#play','sekerci-dukkani':'#start','okey-oyna':'#start','tavla-oyna':'#start','mangala-oyna':'#start','dolmus-oyunu':'#go','gunun-nobeti':'#gunluk'};const YAVAS={'plaka-oyunu':900,'gunun-nobeti':700,'cati-kuryesi':0,'kutu-yarismasi':350,'sekerci-dukkani':200};
function init(){let api;Object.defineProperty(window,'HrafelGameSession',{configurable:true,get:()=>api,set(v){api={...v,watch:fn=>{window.__oku=fn;v.watch(fn)}}}});
 const f=HTMLElement.prototype;window.__may=()=>{const s=window.__oku?.();if(s?.phase==='result')return 'result';const bad=/men[uü]|çık|geri|paylaş|favori|ses|müzik|ölçüm|kapat|ayar|nasıl|dur|mola|baştan|yeni maç|tüm|eski|kayıt|online|iki kişi|kural|harita|albüm|raf|müze|ders/i;
  const c=[...document.querySelectorAll('button:not(:disabled),[role=button],.kutu')].filter(e=>{const r=e.getBoundingClientRect();if(r.width<8||r.height<8||r.top<0||r.bottom>innerHeight||bad.test((e.textContent||'')+(e.getAttribute('aria-label')||'')+e.id))return false;const t=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);return t&&(e.contains(t)||t.contains(e))});
  const e=c[Math.floor(Math.random()*c.length)];if(e){const r=e.getBoundingClientRect(),o={bubbles:true,cancelable:true,pointerId:1,isPrimary:true,button:0,clientX:r.left+r.width/2,clientY:r.top+r.height/2};e.dispatchEvent(new PointerEvent('pointerdown',o));e.dispatchEvent(new PointerEvent('pointerup',o));e.click()}return s?.phase}}
async function one(browser,g){
 const ctx=await browser.newContext({viewport:{width,height},hasTouch:profile!=='desktop',isMobile:profile!=='desktop',serviceWorkers:'block',locale:'tr-TR'});let out=g+' ';
 try{await ctx.addInitScript(init);
 await ctx.route('**/*',route=>{const u=new URL(route.request().url());if(u.hostname!=='kuzgungames.com.tr')return route.abort();let f=path.join(root,decodeURIComponent(u.pathname));if(u.pathname.endsWith('/'))f+='index.html';return fs.existsSync(f)&&fs.statSync(f).isFile()?route.fulfill({path:f}):route.fulfill({status:404,body:''})});
 const p=await ctx.newPage();await p.goto('https://kuzgungames.com.tr/'+g+'/',{waitUntil:'domcontentloaded'});await p.waitForTimeout(2500);
 await p.locator(START[g]||'#basla,#restart').first().click({timeout:6000}).catch(e=>{out+='[basla:'+e.message.replace(/\s+/g,' ').slice(0,50)+'] '});
 const t0=Date.now();let ph='',line=false,early=false;
 while(Date.now()-t0<170000){ph=await p.evaluate(y=>y?window.__may():window.__oku?.()?.phase,YAVAS[g]);line=await p.evaluate(()=>{const h=document.getElementById('hrafelMeasurementAsk');return !!h&&!h.hidden});if(line&&ph!=='result')early=ph;if(ph==='result')break;await p.waitForTimeout(YAVAS[g]||600)}
 out+=ph+' '+Math.round((Date.now()-t0)/1000)+'sn ';
 if(early)out+='ERKEN('+early+') ';
 if(ph==='result'){await p.waitForTimeout(6000);const c=await p.evaluate(covered);out+=c?'satir '+c.box+(c.bad.length?' ORTUYOR '+c.bad:'')+(c.inside?'':' TASMA'):'YOK';
  const b=await p.evaluate(()=>[...document.querySelectorAll('button,a')].map(e=>[e,e.getBoundingClientRect()]).filter(([e,r])=>r.width&&r.top<innerHeight&&r.bottom>innerHeight*.4&&document.elementFromPoint(r.left+r.width/2,r.top+r.height/2)?.closest('button,a')===e).map(([e,r])=>(e.id||e.textContent.trim().slice(0,8))+':'+Math.round(r.top)+'-'+Math.round(r.bottom)).slice(0,6).join(' '));out+=' | '+b}
 }catch(e){out+='HATA '+e.message.replace(/\s+/g,' ').slice(0,120)}finally{await ctx.close()}return out}
(async()=>{const b=await require('playwright')[engine].launch(),q=Object.keys(YAVAS),r=[];await Promise.all(Array.from({length:7},async()=>{for(let g;(g=q.shift());)r.push(await one(b,g))}));await b.close();for(let i=0;i<r.length;i+=10)console.log('::notice title=Gercek '+profile+'::'+r.slice(i,i+10).join('%0A'))})();
