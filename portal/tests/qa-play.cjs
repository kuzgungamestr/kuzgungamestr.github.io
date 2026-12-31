'use strict';
const {observeSound,motion,toggle}=require('./qa-signals.cjs');
const assert = require('node:assert/strict');
const scenarios = {
  'dolmus-oyunu/index.html': async (p, hit, row) => {
    const visible = id => p.locator(id).waitFor({state:'visible'});
    await hit('#options');
    const before = await p.locator('#guide').textContent();
    await hit('#guide');
    await p.reload();
    await hit('#options');
    assert.notEqual(await p.locator('#guide').textContent(), before);
    row.save = true;
    await hit('#guide');
    await hit('#resume');
    await hit('#go');
    await visible('#play');
    await hit('#nextTrack');
    const station=await p.evaluate(()=>{
      const keys=Object.keys(localStorage).filter(k=>/^ankara-fm-\d+$/.test(k));
      return keys.length===1?JSON.parse(localStorage[keys[0]]):null;
    });
    assert.equal(station?.index,1,'next station not saved');
    assert.equal(station.on,true);
    row.radio = 'index 1';
    await p.keyboard.down('w');
    await p.waitForFunction(()=>Number(document.querySelector('#speed').textContent)>0);
    await motion(p,row);
    await p.keyboard.up('w');
    await p.keyboard.down('d');
    await p.waitForSelector('[data-key=right].pressed',{state:'attached'});
    await p.keyboard.up('d');
    await hit('#pause');
    await visible('#settings');
    await hit('#resume');
    await hit('#pause');
    await hit('#reset');
    await visible('#play');
    await p.waitForFunction(()=>document.querySelector('#speed').textContent==='0');
    // Yeni oyuncu yalnız gaza basar: Kuzgo'nun yardımıyla ilk yolcu yarım dakikadan önce binmeli.
    const begin=Date.now();
    await p.keyboard.down('w');
    await p.waitForSelector('#play.ders #hint');
    const clash=await p.evaluate(()=>{
      const box=q=>document.querySelector(q).getBoundingClientRect(),h=box('#hint');
      if(h.left<0||h.right>innerWidth)return ['ekran'];
      return ['#dash','#radio','#talk','#skip','nav'].filter(q=>{const b=box(q);return b.width&&h.left<b.right&&h.right>b.left&&h.top<b.bottom&&h.bottom>b.top});
    });
    assert.deepEqual(clash,[],'Lesson hint overlaps '+clash);
    await p.waitForSelector('[data-key=door].focus',{timeout:25000});
    await p.keyboard.up('w');
    await p.keyboard.press('e',{delay:120});
    await p.waitForFunction(()=>Number(document.querySelector('#stat').textContent.split('/')[0])>0,null,{timeout:9000});
    row.firstRider=Date.now()-begin;
    assert(row.firstRider<30000,'First rider took '+row.firstRider+' ms');
    row.drive = true;
  },
  'fener-ve-poyraz/index.html': async (p, hit, row) => {
    if(row.profile==='desktop'){
      const overview=p.locator('#overview');
      assert.equal(await overview.isVisible(),false,'Wide layout hides the overview button');
      for(const value of ['true','false']){
        await p.keyboard.press('m');
        assert.equal(await overview.getAttribute('aria-pressed'),value,'M shortcut');
      }
      row.overviewKey=true;
    }else await toggle(p,hit,'#overview');
    await toggle(p,hit,'#sound');
    row.toggles=true;
    await p.waitForFunction(()=>window.qaPeak()>0.0001,null,{timeout:1200}).catch(e=>{if(e.name!=='TimeoutError')throw e});
    row.audioPeak=await p.evaluate(()=>window.qaPeak());
    await hit('#pause');
    await p.waitForSelector('#menu[open]');
    await hit('#resume');
    await p.waitForSelector('#menu[open]',{state:'detached'});
    assert.equal(await p.evaluate(()=>String(getSelection())), '');
    row.resume = true;
  },
  'mangala-oyna/online.html': async (p, hit, row) => {
    await hit('#create');
    await hit('#approve');
    await p.waitForSelector('#play');
    await p.waitForFunction(()=>window.qaReads>=2 && document.querySelector('#turn').textContent==='Sıra sende',null,{timeout:14000});
    assert.equal(await p.evaluate(()=>JSON.parse(localStorage['kuzgun-mangala-room-v1'])), 'qa-room');
    row.recovery = '503 → same room';
  }
};
async function isolate(ctx,route) {
  if(route==='fener-ve-poyraz/index.html') await ctx.addInitScript(observeSound);
  if (route==='mangala-oyna/online.html') await ctx.addInitScript(()=>{
    window.qaReads=0;
    window.fetch=async (_,options)=>{
      const {action,room}=JSON.parse(options.body);
      if(action==='consent')return Response.json({token:'qa-only'});
      if(action==='room-read' && room==='qa-room'){
        if(++window.qaReads===1)return Response.json({error:'Offline QA'},{status:503});
      }else if(action!=='room-create')throw Error('Unexpected action');
      return Response.json({room:'qa-room',revision:0,seat:0,ready:window.qaReads>=2,state:window.Mangala.initial()});
    };
  });
}
module.exports={scenarios,isolate};
