'use strict';
// Real browser integration on the repository, with no live analytics or remote requests.
const {chromium,webkit}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const root=fs.realpathSync(path.join(__dirname,'../..')),origin='https://qa.invalid';
const games=[
 ['plaka','/plaka-oyunu/','/plaka-oyunu/','#basla'],
 ['miras','/sehir-dedektifi/','/sehir-dedektifi/','#play'],
 ['lezzet','/sehir-dedektifi/?tema=lezzet','/sehir-dedektifi/eski.html','#daily'],
 ['bilgi','/bilgi-yarismasi/','/bilgi-yarismasi/','#basla'],
 ['kutu','/kutu-yarismasi/','/kutu-yarismasi/','#basla'],
 ['nobet','/gunun-nobeti/','/gunun-nobeti/','#gunluk'],
 ['kelime','/kelime-bulmaca/','/kelime-bulmaca/','#start'],
 ['hafiza','/hafiza-oyunu/','/hafiza-oyunu/','#yeniden'],
 ['isik','/isiklari-sondur/','/isiklari-sondur/','#yeniden'],
 ['refleks','/refleks-testi/','/refleks-testi/','#basla'],
 ['kazi','/kazi-var/','/kazi-var/','#arcade'],
 ['fener','/fener-ve-poyraz/','/fener-ve-poyraz/','#rooms'],
 ['mac','/iki-kisilik-futbol/','/iki-kisilik-futbol/','#solo'],
 ['satranc','/satranc-aksam-masasi/','/satranc-aksam-masasi/','#startQuick'],
 ['tavla','/tavla-oyna/','/tavla-oyna/','#start'],
 ['mangala','/mangala-oyna/','/mangala-oyna/','#start'],
 ['okey','/okey-oyna/','/okey-oyna/','#start']
];
async function profile(engine,viewport,mobile) {
 const browser=await engine.launch({headless:true});
 try {
  for(const [id,source,finalPath,selector] of games){
   const ctx=await browser.newContext({viewport,hasTouch:mobile,isMobile:mobile,serviceWorkers:'block',colorScheme:'dark',reducedMotion:'reduce'});
   try {
    await ctx.route('**/*',async r=>{
      const u=new URL(r.request().url());if(u.origin!==origin||r.request().method()!=='GET')return r.abort();
      let name=u.pathname.replace(/^\//,'');if(name.endsWith('/'))name+='index.html';
      if(!/^[\w./-]+$/.test(name)||name.includes('..'))return r.abort();
      const disk=path.join(root,name);
      if(!fs.existsSync(disk)||!fs.statSync(disk).isFile()||!fs.realpathSync(disk).startsWith(root+path.sep))return r.abort();
      return r.fulfill({path:disk,headers:{'X-DNS-Prefetch-Control':'off'}});
    });
    const page=await ctx.newPage();page.setDefaultTimeout(12000);
    if(id==='plaka'){
      await page.goto(origin+'/yayinci-oyunlari/',{waitUntil:'domcontentloaded'});
      assert.equal(await page.locator('.format .launch').count(),17);
      assert.equal(await page.locator('.format .classic').count(),5);
      for(const [group,count] of [['sohbet',9],['meydan',2],['birlikte',6]]){
        await page.locator('.group-nav a[href="#'+group+'"]').click();
        assert.equal(await page.locator('#'+group+' .format').count(),count);
        assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true,'hub horizontal overflow');
      }
    }
    await page.goto(origin+'/yayinci-oyunlari/orijinal.html?oyun='+id,{waitUntil:'domcontentloaded'});
    const iframe=page.locator('#game'),inside=page.frameLocator('#game');
    await inside.locator(selector).waitFor({state:'visible'});
    assert.equal(await iframe.getAttribute('src'),source);
    assert.equal(await page.locator('#alternatives').isVisible(),['plaka','miras','lezzet','bilgi','kutu'].includes(id));
    const gameFrame=page.frames().find(f=>new URL(f.url()).pathname===finalPath);
    assert(gameFrame,id+' did not load the original document');
    const before=await gameFrame.locator(selector).textContent();
    assert(before.trim(),id+' original menu action missing');
    const original=await ctx.newPage();await original.goto(origin+source,{waitUntil:'domcontentloaded'});
    await original.locator(selector).waitFor({state:'visible'});
    assert.equal(await original.locator(selector).textContent(),before,id+' menu differs from original');
    await original.close();
    const frameBefore=await iframe.boundingBox();assert(frameBefore&&frameBefore.width>0&&frameBefore.height>0);
    await page.locator('#layout').click();
    const wide=await iframe.boundingBox();assert(wide&&Math.abs(wide.width/wide.height-16/9)<0.035,id+' 16:9 viewport');
    assert.equal(await iframe.getAttribute('src'),source);
    assert.equal(await gameFrame.locator(selector).textContent(),before);
    await page.locator('#layout').click();
    await inside.locator(selector).waitFor({state:'visible'});
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true,id+' horizontal overflow');
    console.log('PASS',engine.name(),viewport.width,id,'original menu and 16:9 sizing');
   } finally {await ctx.close()}
  }
 } finally {await browser.close()}
}
(async()=>{await profile(chromium,{width:1366,height:768},false);await profile(webkit,{width:390,height:844},true)})().catch(e=>{console.error(e);process.exitCode=1});
