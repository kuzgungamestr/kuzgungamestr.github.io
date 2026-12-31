const {ac,chromium,webkit,O}=require('./ortak.cjs');
const ok=(ad,s)=>console.log(s?'GECTI':'KALDI',ad);
const bekle=async(p,f,ms=20000)=>{try{await p.waitForFunction(f,null,{timeout:ms});return true}catch{return false}};
const adi=(p,n)=>p.evaluate(n=>{const i=document.getElementById('name');i.value=n;i.dispatchEvent(new Event('input',{bubbles:true}))},n);
const adim=async(ad,f)=>{try{await f()}catch(e){console.log('KALDI',ad,String(e.message).slice(0,300))}};
const gor=()=>window.KsDurum&&!document.getElementById('ks')?.hidden,kart=p=>p.textContent('#ks-kart').catch(()=>'');
// dugme ekranda, en ustte ve dokunulabilir mi
const ustte=(p,s)=>p.evaluate(s=>{const e=document.querySelector(s);if(!e)return 'yok';const r=e.getBoundingClientRect(),x=r.x+r.width/2,y=r.y+r.height/2;if(!r.width||x<0||y<0||x>innerWidth||y>innerHeight)return 'ekran disi '+JSON.stringify(r);const u=document.elementFromPoint(x,y);return u===e||e.contains(u)?true:'ortulu '+(u?.id||u?.className||u?.tagName)},s);
(async()=>{const t=await chromium.launch({args:['--use-fake-ui-for-media-stream','--use-fake-device-for-media-stream']}),w=await webkit.launch();
const dene=(tar,g,ek,B={})=>adim(g+ek,async()=>{const n=g==='okey'?4:2,p=[];for(let i=0;i<n;i++)p.push(await ac(tar,'ABCD'[i],B));const a=p[0];
 await a.goto(O+'/online/?oyun='+g);await adi(a,'Deneme A');await a.click('#create');await a.waitForSelector('.code',{timeout:20000});const kod=(await a.textContent('.code')).trim();
 await a.waitForTimeout(300);ok(g+ek+' yalniz yazi',/Arkadaşın odaya gelince/.test(await kart(a)));if(g==='mac'){await a.locator('#ks-kart').scrollIntoViewIfNeeded();await a.kare('m0-'+g+ek)}
 for(let i=1;i<n;i++){await p[i].goto(O+'/online/#'+kod);await adi(p[i],'Deneme '+'ABCD'[i]);await p[i].click('#join button');await p[i].waitForTimeout(700)}
 ok(g+ek+' yazili dugme',await bekle(a,()=>/Mikrofonla konuş/.test(document.querySelector('#ks-kart button')?.textContent||''))&&await bekle(p[1],()=>!!document.querySelector('#ks-kart button')));
 await a.waitForTimeout(500);await a.kare('m1-'+g+ek);const c=await ustte(a,'#ks-mik');ok(g+ek+' alt mikrofon '+c,c===true);
 for(const x of p)await x.click('[data-op=ready]').catch(()=>{});await a.waitForTimeout(g==='mac'||g==='fener'?4200:2500);await a.kare('m2-'+g+ek);const d=await ustte(a,'#ks-mik');ok(g+ek+' oyunda mikrofon '+d,d===true);
 if(g==='mac'){await a.click('#ks-mik');await a.waitForTimeout(400);await a.kare('m3-'+g+ek);ok(g+ek+' yas sorusu',/yaş grubundasın/.test(await a.textContent('#ks-panel')))}
 for(const x of p)await x.context().close()});
await Promise.all([dene(t,'kutu','-c'),dene(t,'mac','-c'),dene(t,'okey','-c'),dene(t,'tavla','-c')]);
await Promise.all([dene(t,'satranc','-c'),dene(t,'mangala','-c'),dene(t,'fener','-c'),dene(t,'plaka','-c')]);
await Promise.all([dene(w,'mac','-iphone'),dene(w,'mac','-yatay',{en:844,boy:390}),dene(w,'fener','-yatay',{en:844,boy:390})]);
await Promise.all([adim('ses',async()=>{const a=await ac(t,'A'),b=await ac(t,'B');for(const p of [a,b])await p.context().grantPermissions(['microphone'],{origin:O});await a.goto(O+'/online/?oyun=mac');await adi(a,'Deneme A');await a.click('#create');await a.waitForSelector('.code');const kod=(await a.textContent('.code')).trim();await b.goto(O+'/online/#'+kod);await adi(b,'Deneme B');await b.click('#join button');
 for(const p of [a,b]){await p.waitForSelector('#ks-kart button',{timeout:20000});await p.click('#ks-kart button');await p.click('text=15 ve üstü');await p.click('.ks-ikili .ks-altin');await p.click('#ks-panel [aria-label=Kapat]').catch(()=>{})}
 ok('karttan ses',await bekle(a,()=>KsDurum().pc==='connected',30000));await a.click('#ks-kart button');ok('karttan mikrofon',await bekle(b,()=>KsDurum().karsiMik));await a.kare('m4-acik');await b.kare('m4-acik');for(const p of [a,b])await p.click('[data-op=ready]');await b.waitForTimeout(3500);ok('macta ses surer',await b.evaluate(()=>KsDurum().pc==='connected'&&KsDurum().karsiMik));await b.kare('m5-macta');for(const p of [a,b])await p.context().close()}),
 adim('yabanci',async()=>{const a=await ac(t,'A'),b=await ac(t,'B');for(const p of [a,b]){await p.goto(O+'/online/?oyun=mangala');await adi(p,'Yabanci');await p.click('#matchKutu')}ok('yabanci satiri',await bekle(a,()=>/Tanımadığın/.test(document.getElementById('ks-kart')?.textContent||''),30000)&&!(await a.$('#ks-kart button')));await bekle(a,gor);await a.kare('m6-yabanci');for(const p of [a,b])await p.context().close()}),
 adim('kucuk',async()=>{const a=await ac(t,'A'),b=await ac(t,'B');await a.goto(O+'/online/?oyun=tavla');await a.evaluate(()=>localStorage['ks.yas']='0');await adi(a,'Deneme A');await a.click('#create');await a.waitForSelector('.code');const kod=(await a.textContent('.code')).trim();await b.goto(O+'/online/#'+kod);await adi(b,'Deneme B');await b.click('#join button');await bekle(a,gor);ok('14 alti aciklama',/15 yaş ve üstü/.test(await kart(a))&&!(await a.$('#ks-kart button')));for(const p of [a,b])await p.context().close()})]);
await t.close();await w.close()})();
