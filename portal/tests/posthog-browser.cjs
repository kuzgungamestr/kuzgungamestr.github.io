const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {chromium}=require('playwright');
(async()=>{
 const browser=await chromium.launch({executablePath:'/usr/bin/chromium',headless:true,args:['--no-sandbox']});
 try{
 for(const [lang,w,h] of [['tr',390,844],['en',1440,900]]){
  const context=await browser.newContext({viewport:{width:w,height:h},serviceWorkers:'block'});
  let captures=[],presences=[];
  await context.route('**/*',async route=>{
   const req=route.request(),u=new URL(req.url());
   if(u.hostname==='eu.i.posthog.com'){
    if(req.method()==='POST'){const event=req.postDataJSON();(event.event==='kuzgun_presence'?presences:captures).push(event);}
    return route.fulfill({status:200,contentType:'application/json',headers:{'access-control-allow-origin':'*','access-control-allow-methods':'POST, OPTIONS','access-control-allow-headers':'content-type'},body:'{"status":1}'});
   }
   if(u.hostname!=='kuzgungames.com.tr')return route.abort();
   if(u.pathname==='/portal/posthog-config.js')return route.fulfill({contentType:'application/javascript',body:'window.HRAFEL_POSTHOG_CONFIG={enabled:true,host:"https://eu.i.posthog.com",token:"phc_XXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX"};'});
   let p=path.resolve('.'+decodeURIComponent(u.pathname));if(u.pathname.endsWith('/'))p=path.join(p,'index.html');
   if(!p.startsWith(process.cwd()+'/')||!fs.existsSync(p)||!fs.statSync(p).isFile())return route.fulfill({status:404,body:''});
   return route.fulfill({path:p});
  });
  const page=await context.newPage();
  await page.goto('https://kuzgungames.com.tr/'+(lang==='en'?'en/':'')+'refleks-testi/');
  await page.locator('#testAc').click(); await page.waitForTimeout(1000); await page.locator('#geri').click();await page.locator('#cik').click();assert.equal(captures.length,0);assert.equal(presences.length,0);
  await page.locator('#hrafelMetricsConsent button').click();assert(!(await page.locator('#hrafelMetricsConsent').isVisible()));assert(await page.locator('#hrafelMetricsSettings').isVisible());
  await page.locator('#testAc').click();await page.waitForTimeout(3800);
  await page.locator('#geri').click();await page.waitForTimeout(1500);await page.locator('#cik').click();
  await page.waitForTimeout(500);assert.deepEqual(captures.map(e=>e.event),['kuzgun_game_start','kuzgun_game_exit']);
  assert(captures[1].properties.active_ms<3800);assert(captures[1].properties.active_ms>0);
  assert.equal(captures[1].properties.language,lang);assert.equal(captures[1].properties.game_mode,'test');assert.equal(captures[1].properties.round,1);assert.equal(captures[1].distinct_id,captures[0].distinct_id);
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
  await page.locator('#hrafelMetricsSettings').click();assert(await page.locator('#hrafelMetricsConsent').isVisible());
  await page.locator('#testAc').click();await page.waitForTimeout(700);await page.locator('#geri').click();await page.locator('#cik').click();assert.equal(captures.length,2);
  // QA uses separate storage and no start path before consent.
  await page.locator('#hrafelMetricsConsent button').click(); // production opt-in cannot carry over to QA
  await page.goto('https://kuzgungames.com.tr/'+(lang==='en'?'en/':'')+'refleks-testi/?hrafel_qa=1');
  const gate=page.locator('#hrafelMetricsConsent button'),start=page.locator('#basla');
  assert.equal(await gate.getAttribute('aria-pressed'),'false');
  assert(await start.isDisabled());assert(await page.locator('#gunluk').isDisabled());assert(await page.locator('#testAc').isDisabled());assert(await page.locator('#ikiAc').isDisabled());assert(await page.locator('#rakipAc').isDisabled());
  const consentRect=await gate.boundingBox(),playRect=await start.boundingBox(),sceneRect=await page.locator('#manzara').boundingBox();assert(consentRect.y+consentRect.height<sceneRect.y);assert(consentRect.y<playRect.y);assert(consentRect.y+consentRect.height<=h);
  assert.equal(captures.length,2);assert(await page.locator('#hrafelMetricsConsent a').getAttribute('href')===(lang==='en'?'/en/refleks-testi/':'/refleks-testi/'));
  await gate.click();assert(!(await page.locator('#hrafelMetricsConsent').isVisible()));assert(await page.locator('#hrafelMetricsSettings').isVisible());assert(await start.isEnabled());await page.locator('#testAc').click();await page.waitForTimeout(3000);await page.locator('#geri').click();await page.locator('#cik').click();await page.waitForTimeout(500);
  assert.deepEqual(captures.slice(2).map(e=>e.event),['kuzgun_game_start','kuzgun_game_exit']);assert(captures.slice(2).every(e=>e.properties.environment==='test'));assert(captures.slice(0,2).every(e=>e.properties.environment==='production'));assert(presences.some(e=>e.properties.environment==='test'));assert(presences.some(e=>e.properties.environment==='production'));assert(presences.every(e=>e.properties.presence_state==='browsing'));
  await page.locator('#hrafelMetricsSettings').click();assert(await page.locator('#hrafelMetricsConsent').isVisible());assert(await start.isDisabled());assert.equal(captures.length,4);
  console.log('PASS '+lang+' '+w+'px mock capture consent/start/pause/exit/withdrawal; '+captures[1].properties.active_ms+' active ms, zero real outbound requests');
  await context.close();
 }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
