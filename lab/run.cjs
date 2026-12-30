const {ac,oda,basla,chromium}=require('./ortak.cjs');
(async()=>{const t=await chromium.launch();
for(const g of ['mac','fener','kutu','satranc','tavla']){const a=await ac(t,'A'),b=await ac(t,'B');
 try{await oda(a,b,g);if(g==='mac')await a.kare('0-bekle');await basla(a,b);await a.waitForTimeout(2500);await a.kare('1-'+g);await b.kare('1-'+g)}catch(e){console.log('X',g,e.message.slice(0,300));await a.kare('x-'+g)}
 await a.click('#leave').catch(()=>{});await a.context().close();await b.context().close()}
await t.close()})();
