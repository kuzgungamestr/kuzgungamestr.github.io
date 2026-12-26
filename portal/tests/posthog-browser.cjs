const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {chromium}=require('playwright');
(async()=>{
 const browser=await chromium.launch({executablePath:'/usr/bin/chromium',headless:true,args:['--no-sandbox']});
 try{
 for(const [lang,w,h] of [['tr',390,844],['en',1440,900]]){
  const context=await browser.newContext({viewport:{width:w,height:h},serviceWorkers:'block'});
  let captures=[];
  await context.route('**/*',async route=>{
   const req=route.request(),u=new URL(req.url());
   if(u.hostname==='eu.i.posthog.com'){
    if(req.method()==='POST'){captures.push(req.postDataJSON());}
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
  await page.locator('#testAc').click(); await page.waitForTimeout(1000); await page.locator('#geri').click();await page.locator('#cik').click();assert.equal(captures.length,0);
  await page.locator('section[aria-label*="analyt"],section[aria-label*="analitiği"] button').last().click();
  await page.locator('#testAc').click();await page.waitForTimeout(3800);
  await page.locator('#geri').click();await page.waitForTimeout(1500);await page.locator('#cik').click();
  await page.waitForTimeout(500);assert.deepEqual(captures.map(e=>e.event),['kuzgun_game_start','kuzgun_game_exit']);
  assert(captures[1].properties.active_ms<3800);assert(captures[1].properties.active_ms>0);
  assert.equal(captures[1].properties.language,lang);assert.equal(captures[1].properties.game_mode,'test');assert.equal(captures[1].properties.round,1);assert.equal(captures[1].distinct_id,captures[0].distinct_id);
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
  await page.locator('section[aria-label*="analyt"],section[aria-label*="analitiği"] button').last().click();
  await page.locator('#testAc').click();await page.waitForTimeout(700);await page.locator('#geri').click();await page.locator('#cik').click();assert.equal(captures.length,2);
  console.log('PASS '+lang+' '+w+'px mock capture consent/start/pause/exit/withdrawal; '+captures[1].properties.active_ms+' active ms, zero real outbound requests');
  await context.close();
 }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
