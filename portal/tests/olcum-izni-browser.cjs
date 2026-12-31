'use strict';
// Gerçek tarayıcı, gerçek oyun sayfaları, sahte ağ: gerçek ölçüm isteği gitmez.
// node portal/tests/olcum-izni-browser.cjs [webkit|desktop]
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {GAMES,EN}=require('../game-session-metrics');
const root=path.resolve(__dirname,'../..'),profile=process.argv[2]||'webkit';
const [engine,width,height]={webkit:['webkit',390,844],small:['webkit',360,640],desktop:['chromium',1366,768]}[profile];
const pages=[...GAMES,'refleks-testi'].flatMap(g=>[g,...(EN.has(g)||g==='refleks-testi'?['en/'+g]:[])]);
// Közbekçi'nin 3D sahnesi ekran kartı olmayan makinede işlemciyi doldurur: ötekiler bitince tek başına denenir.
const TEK=new Set(['kozbekci']);
const LINE='#hrafelMeasurementAsk',ROW='#hrafelSessionSettings';
// Oyun durumu yerine geçer: menüde kalırken "oynanıyor" ve "bitti" denir. Menü, satır için en dolu ekrandır.
function drive(){
 window.__faz=null;
 let api;Object.defineProperty(window,'HrafelGameSession',{configurable:true,get:()=>api,set(v){api={...v,watch:fn=>v.watch(()=>window.__faz?{phase:window.__faz,active:true,stage:1,mode:'standard'}:fn())}}});
 let m;Object.defineProperty(window,'HrafelGameMetrics',{configurable:true,get:()=>m,set(v){m={...v,sample(){}};window.__olcumRefleks=v}});
 window.__git=f=>{window.__faz=f;const r=window.__olcumRefleks;if(!r)return;clearInterval(window.__s);if(f==='play'){r.start('test');window.__s=setInterval(()=>r.sample(true),50)}else r.stop('complete')};
}
// Satırın altında kalan düğme ya da yazı var mı? Satırın kendi hesabından bağımsız bakar.
function covered(){
 const host=document.getElementById('hrafelMeasurementAsk');if(!host||host.hidden)return null;
 const b=host.shadowRoot.querySelector('section').getBoundingClientRect(),bad=[];
 host.style.pointerEvents='none';
 for(let x=b.left+4;x<b.right;x+=8)for(let y=b.top+4;y<b.bottom;y+=8){const e=document.elementFromPoint(x,y)?.closest('a,button,input,select,summary');if(e&&e.offsetWidth*e.offsetHeight<innerWidth*innerHeight*.6)bad.push(e.id||e.textContent.trim().slice(0,20))}
 host.style.pointerEvents='auto';
 return {bad:[...new Set(bad)],box:[b.left,b.top,b.right,b.bottom].map(Math.round),inside:b.left>=0&&b.top>=0&&b.right<=innerWidth&&b.bottom<=innerHeight};
}
async function test(browser,page){
 const row={page},sent=[],errors=[];
 const ctx=await browser.newContext({viewport:{width,height},hasTouch:profile!=='desktop',isMobile:profile!=='desktop',serviceWorkers:'block',locale:'tr-TR'});
 try{
  await ctx.addInitScript(drive);
  await ctx.route('**/*',route=>{
   const req=route.request(),u=new URL(req.url());
   if(u.hostname==='us.i.posthog.com'){if(req.method()==='POST')sent.push(req.postDataJSON());return route.fulfill({status:200,contentType:'application/json',headers:{'access-control-allow-origin':'*','access-control-allow-headers':'content-type'},body:'{}'})}
   if(u.hostname!=='kuzgungames.com.tr')return route.abort();
   let file=path.join(root,decodeURIComponent(u.pathname));if(u.pathname.endsWith('/'))file=path.join(file,'index.html');
   return file.startsWith(root+path.sep)&&fs.existsSync(file)&&fs.statSync(file).isFile()?route.fulfill({path:file}):route.fulfill({status:404,body:''});
  });
  const p=await ctx.newPage();p.on('pageerror',e=>errors.push(e.message.slice(0,120)));
  await p.goto('https://kuzgungames.com.tr/'+page+'/',{waitUntil:'domcontentloaded',timeout:TEK.has(page)?90000:30000});await p.waitForTimeout(2500);
  assert.equal(await p.locator('dialog#hrafelSessionConsent').count(),0,'window');assert.equal(await p.locator(ROW).count(),0,'undecided row');
  assert(!(await p.locator(LINE).count()),'line at load');
  const over=()=>p.evaluate(()=>Math.max(0,document.documentElement.scrollWidth-innerWidth)),before=await over();
  await p.evaluate(()=>window.__git('play'));await p.waitForTimeout(5200);assert(!(await p.locator(LINE).count()),'line during play');assert.equal(sent.length,0);
  await p.evaluate(()=>window.__git('result'));await p.waitForTimeout(3000);
  const c=await p.evaluate(covered);row.line=c?c.box.join(','):'yer yok';
  if(c){assert.deepEqual(c.bad,[],'covers');assert(c.inside,'off screen');assert.equal(sent.length,0);
   await p.locator(LINE+' #yes').click({timeout:15000});assert(await p.locator(LINE).evaluate(e=>e.hidden),'closes');
  }else await p.evaluate(()=>{localStorage.setItem('hrafel.game.measurement.v2','yes');window.dispatchEvent(new StorageEvent('storage',{key:'hrafel.game.measurement.v2'}))});
  assert.equal(sent.length,0,'old round');
  await p.evaluate(()=>window.__git('play'));for(let i=0;i<20&&!sent.length;i++)await p.waitForTimeout(i?500:700);/* Közbekçi'nin 3D sahnesi ekran kartı olmayan makinede yavaş döner. */assert.equal(sent[0]?.event,'kuzgun_game_start');assert.equal(sent[0].properties.environment,'production');
  // İkinci ziyaret: soru yok, menüde küçük düğme var.
  await p.reload({waitUntil:'domcontentloaded',timeout:TEK.has(page)?90000:30000});await p.waitForTimeout(2500);
  // Yükleme ekranı olan oyunda (Mahalle Maçı) yavaş makinede ekran 2,5 saniyede kalkmıyor ve düğmeyi örtüyor: önce kalksın.
  await p.waitForFunction(()=>!document.querySelector('[data-kg-loading]'),null,{timeout:15000});
  assert.equal(await p.locator(ROW).count(),1,'row');
  const s=await p.locator(ROW).evaluate(e=>{const r=e.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2,t=document.elementFromPoint(x,y);return {seen:r.width>0,fixed:getComputedStyle(e).position==='fixed',hit:!r.width||y>innerHeight||y<0||!!e.closest('details:not([open])')||t===e,box:[r.left,r.top,r.width,r.height].map(Math.round).join(',')}});
  row.row=s.seen?s.box:'kapalı bölümde';row.hit=s.hit;assert(!s.fixed);assert(s.hit,'row covered');row.overflow=[before,await over()];assert(row.overflow[1]<=before,'overflow '+row.overflow);
  assert.deepEqual(errors,[]);row.ok=true;
 }catch(e){row.error=String(e.message).replace(/\s+/g,' ').replace('locator.click: Timeout 15000ms exceeded. Call log: - waiting for locator','').slice(0,600)}finally{await ctx.close()}
 return row;
}
(async()=>{
 const browser=await require('playwright')[engine].launch(),rows=[],queue=pages.filter(p=>!TEK.has(p));
 await Promise.all(Array.from({length:4},async()=>{for(let p;(p=queue.shift());)rows.push(await test(browser,p))}));
 for(const p of TEK)rows.push(await test(browser,p));
 await browser.close();
 for(const r of rows)console.log(r.ok?'PASS':'FAIL',profile,JSON.stringify(r));
 if(process.env.GITHUB_ACTIONS)for(let i=0;i<rows.length;i+=9)console.log('::notice title=Ölçüm satırı '+profile+'::'+rows.slice(i,i+9).map(r=>[r.ok?'ok':'HATA',r.page,'satır '+r.line,'menü '+r.row,r.hit===false?'KAPALI':'',r.error||''].join(' ')).join('%0A'));
 if(rows.some(r=>!r.ok))process.exitCode=1;
})().catch(e=>{console.error(e);process.exitCode=1});
