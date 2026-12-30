'use strict';
const fs=require('node:fs'), path=require('node:path'), assert=require('node:assert/strict');
const {inventory,read,inspect,targets,tapControl}=require('./game-touch-webkit.cjs');
const {scenarios,isolate}=require('./qa-play.cjs');
const root=fs.realpathSync(process.env.QA_ROOT||path.join(__dirname,'../..'));
const origin='https://qa.invalid';
const profiles={
  webkit:[390,844,true,'light','webkit'],
  android:[412,915,true,'dark','chromium'],
  desktop:[1366,768,false,'light','chromium']
};
function discover(list) {
  const found=new Set(list);
  for(const file of fs.readdirSync(root,{recursive:true,encoding:'utf8'})){
    const name=file.replaceAll('\\','/');
    if(!/^[\w/-]+\.html$/.test(name)||/^(node_modules|qa-out|vendor)\//.test(name))continue;
    if(['index.html','en/index.html','kozbekci/SESLER.html','portal/pano-k7x4m2/index.html'].includes(name))continue;
    if(!fs.lstatSync(path.join(root,name)).isFile()||!fs.realpathSync(path.join(root,name)).startsWith(root+path.sep))continue;
    const html=fs.readFileSync(path.join(root,name),'utf8');
    if(/<link[^>]*game-touch\.css|<html[^>]*data-sound-profile|<meta[^>]*name=["']hrafel-game["']/i.test(html)) found.add(name);
  }
  return [...found];
}
async function test(browser,profile,route,out){
  const [width,height,mobile,colorScheme]=profiles[profile];
  const row={route,profile,ok:false};
  const play=scenarios[route];
  const ctx=await browser.newContext({viewport:{width,height},hasTouch:mobile,isMobile:mobile,
    colorScheme,serviceWorkers:'block',reducedMotion:'reduce',acceptDownloads:false});
  let p;
  try{
    await isolate(ctx,route);
    await ctx.routeWebSocket(/.*/,ws=>ws.close());
    await ctx.route('**/*',r=>{
      const req=r.request(),u=new URL(req.url()),name=u.pathname.slice(1);
      const type=req.resourceType();
      if(u.origin!==origin||req.method()!=='GET'||!/^[\w./-]+$/.test(name)||name.includes('..'))return r.abort();
      const allowed=type==='document'&&name===route||type==='stylesheet'&&name.endsWith('.css')||
        play&&type==='script'&&name.endsWith('.js')&&!/metrics|posthog|sayac|analytics|counter/i.test(name)||
        /^(image|font)$/.test(type)&&/\.(png|webp|jpg|svg|woff2?)$/i.test(name);
      const disk=path.join(root,name);
      if(!allowed||!fs.existsSync(disk)||!fs.realpathSync(disk).startsWith(root+path.sep))return r.abort();
      const script=play?"'self' 'unsafe-inline'":"'none'";
      return r.fulfill({path:disk,headers:{'X-DNS-Prefetch-Control':'off',
        'Content-Security-Policy':"default-src 'none'; script-src "+script+"; connect-src "+(route==='fener-ve-poyraz/index.html'?'data:':"'none'")+"; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self' data:; base-uri 'self'; form-action 'none'; worker-src 'none'"}});
    });
    p=await ctx.newPage();
    p.setDefaultTimeout(5000);
    const errors=[];
    p.on('pageerror',e=>errors.push(e.message.slice(0,150)));
    const url=origin+'/'+route+'?hrafel_qa=1';
    const start=Date.now();
    assert((await p.goto(url,{timeout:20000})).ok()&&new URL(p.url()).origin===origin&&new URL(p.url()).pathname==='/'+route);
    row.ms=Date.now()-start;
    const result=await p.evaluate(inspect,targets[route]||[]);
    row.controls=result.controls;
    assert.deepEqual(result.errors,[]);
    assert.equal(await p.evaluate(()=>matchMedia('(prefers-color-scheme: dark)').matches),colorScheme==='dark');
    const edgeControl={
      'mangala-oyna/eski.html':'#fav',
      'tavla-oyna/taktik.html':'header [data-music-toggle]'
    }[route];
    if(edgeControl) await p.evaluate(async()=>{await document.fonts.ready});
    row.overflow=await p.evaluate(()=>Math.max(0,document.documentElement.scrollWidth-innerWidth));
    if(edgeControl){
      assert.equal(row.overflow,0,'Horizontal overflow: '+row.overflow+'px');
      const box=await p.locator(edgeControl).boundingBox();
      assert(box && box.width>=44 && box.height>=44 && box.x>=0 && box.x+box.width<=width,
        edgeControl+' must fit horizontally and retain a 44px touch target');
    }
    const hit=s=>p.locator(s)[mobile?'tap':'click']();
    if(play){
      await play(p,hit,row);
      Object.assign(row,await p.evaluate(async()=>{
        const tick=()=>new Promise((r,reject)=>{const t=setTimeout(()=>reject(Error('No animation frame')),3000); requestAnimationFrame(now=>{clearTimeout(t);r(now)})});
        const t=await tick();
        for(let i=0;i<11;i++)await tick();
        return {fps:Math.round(12000/((await tick())-t)),heap:performance.memory?.usedJSHeapSize||null};
      }));
      assert.deepEqual(errors,[]);
    } else if(targets[route]&&mobile) row.tap=await tapControl(p,targets[route]);
    row.ok=true;
  }catch(e){row.error=e.message.slice(0,380)}
  finally{
    if(p){
      row.image=encodeURIComponent(route).replaceAll('%2F','~')+'.png';
      try{await p.screenshot({path:path.join(out,row.image),animations:'disabled',timeout:5000})}
      catch{row.image=null;row.ok=false;row.error||='Screenshot failed'}
    }
    await ctx.close();
  }
  return row;
}
async function main(){
  const profile=process.argv[2]||'webkit';
  assert(Object.hasOwn(profiles,profile));
  const out=path.resolve(process.env.QA_OUT||'qa-out',profile);
  fs.mkdirSync(out,{recursive:true});
  const pages=discover(inventory(read('portal/tests/game-touch.cjs')));
  const driver=require('playwright')[profiles[profile][4]];
  const browser=await driver.launch(profile==='webkit'?{executablePath:driver.executablePath()}:{});
  const rows=[];
  try{
    for(const route of pages.sort((a,b)=>Number(!!scenarios[b])-Number(!!scenarios[a]))){
      const row=await test(browser,profile,route,out);
      rows.push(row);
      console.log(row.ok?'PASS':'FAIL',profile,route,row.error||'',JSON.stringify({audioPeak:row.audioPeak,motion:row.motion,ms:row.ms,fps:row.fps,heap:row.heap,overflow:row.overflow}));
      fs.writeFileSync(path.join(out,'results.json'),JSON.stringify({profile,sha:process.env.GITHUB_SHA,at:new Date(),expected:pages.length,rows},null,2));
    }
  }finally{await browser.close()}
  if(rows.some(x=>!x.ok))process.exitCode=1;
}
module.exports={discover,test,profiles};
if(require.main===module)main().catch(e=>{console.error(e);process.exitCode=1});
