// Yeni oyunlarin ortak ses motoru: gercek kayit paketi, ilk dokunus, kapatma, tekrar etmeyen kayitlar.
const vm=require('vm'),fs=require('fs'),path=require('path'),assert=require('node:assert/strict'),cp=require('child_process');
const kok=path.join(__dirname,'../..'),kod=fs.readFileSync(path.join(kok,'portal/oyun/ses.js'),'utf8');
assert(!/createOscillator|createBuffer\(/.test(kod),'kodla uretilen ses kalmadi');
const paket=JSON.parse(kod.match(/\/\*PAKET\*\/(.*?)\/\*PAKET\*\//s)[1]);
for(const [ad,p] of Object.entries(paket)){const sure=+cp.execFileSync('ffprobe',['-v','error','-show_entries','format=duration','-of','default=nw=1:nk=1',path.join(kok,p.dosya)]).toString();for(const [o,l] of Object.entries(p.olay))for(const [b,d] of l)assert(b>=.05&&d>0&&b+d<=sure,ad+' '+o)}
const olay=f=>[...fs.readFileSync(f,'utf8').matchAll(/^- ([\w ,/]+):/gm)].flatMap(m=>m[1].split(/[,/]/).map(x=>x.trim()));
for(const o of olay(path.join(kok,'kutu-yarismasi/SESLER.md')))assert(paket.kutu.olay[o]||paket.kuzgo.olay[o],'kutu '+o);
for(const [ad,p] of Object.entries(paket))for(const [b,d] of Object.values(p.dongu||{}))assert(b>.05&&d>1&&b+d+.04<=+cp.execFileSync('ffprobe',['-v','error','-show_entries','format=duration','-of','default=nw=1:nk=1',path.join(kok,p.dosya)]).toString(),ad+' dongu');
for(const o of olay(path.join(kok,'cati-kuryesi/SESLER.md')))assert(paket.cati.olay[o]||paket.kuzgo.olay[o],'cati '+o);
for(const m of fs.readFileSync(path.join(kok,'cati-kuryesi/oyun.js'),'utf8').matchAll(/\bses\((?:[^'()]*\?)?'(\w+)'/g))assert(paket.cati.olay[m[1]]||paket.kuzgo.olay[m[1]],'cati cagrilan '+m[1]);
for(const o of olay(path.join(kok,'tam-bacadan/SESLER.md')))assert(paket.baca.olay[o]||paket.kuzgo.olay[o],'baca '+o);
for(const m of fs.readFileSync(path.join(kok,'tam-bacadan/oyun.js'),'utf8').matchAll(/\bses\((?:[^'()]*\?)?'(\w+)'/g))assert(paket.baca.olay[m[1]]||paket.kuzgo.olay[m[1]],'baca cagrilan '+m[1]);
for(const m of fs.readFileSync(path.join(kok,'kutu-yarismasi/oyun.js'),'utf8').matchAll(/\bses\('(\w+)'\)/g))assert(paket.kutu.olay[m[1]]||paket.kuzgo.olay[m[1]],'cagrilan '+m[1]);
for(const [,o] of fs.readFileSync(path.join(kok,'kelime-bulmaca/SESLER.md'),'utf8').matchAll(/^\| (\w+) \|/gm))if(o!=='Olay')assert(paket.kelime.olay[o]||paket.kuzgo.olay[o],'kelime '+o);
for(const [,o] of fs.readFileSync(path.join(kok,'iki-kisilik-futbol/SESLER.md'),'utf8').matchAll(/^\| (\w+) \|/gm))if(o!=='Olay')assert(paket.football.olay[o],'football '+o);
for(const [k,p,re] of [['football','iki-kisilik-futbol/sokak-ui.js',/\bcue\(([^)]*)\)/g],['dolmus','dolmus-oyunu/yokus-ui.js',/Ses\?\.cal\(([^)]*)\)/g]])for(const m of fs.readFileSync(path.join(kok,p),'utf8').matchAll(re))for(const [,o] of m[1].matchAll(/'(\w+)'/g))assert(paket[k].olay[o]||paket.kuzgo.olay[o],k+' cagrilan '+o);
{const u=fs.readFileSync(path.join(kok,'dolmus-oyunu/yokus-ui.js'),'utf8');for(const o of ['door','doorClose','perfect','brake','green'])assert(u.includes("Ses?.cal('"+o+"')"),'dolmus cagirmiyor '+o);assert(paket.dolmus.dongu.idle&&u.includes("'idle'"),'dolmus motor')}
for(const [,o] of fs.readFileSync(path.join(kok,'sehir-dedektifi/SESLER.md'),'utf8').matchAll(/^\| (\w+) \|/gm))if(o!=='Olay')assert(paket.sehir.olay[o]||paket.kuzgo.olay[o],'sehir '+o);
for(const m of fs.readFileSync(path.join(kok,'sehir-dedektifi/dedektif-ui.js'),'utf8').matchAll(/\bcue\(([^)]*)\)/g))for(const [,o] of m[1].matchAll(/'(\w+)'/g))assert(paket.sehir.olay[o]||paket.kuzgo.olay[o],'sehir cagrilan '+o);
for(const f of ['app-v3.js','tram-core.js'])for(const m of fs.readFileSync(path.join(kok,'kelime-bulmaca',f),'utf8').matchAll(/(?:sound|Ses\?\.cal)\((?:won\?)?'(\w+)'/g))assert(paket.kelime.olay[m[1]]||paket.kuzgo.olay[m[1]],'kelime cagrilan '+m[1]);
const bekle=()=>new Promise(r=>setTimeout(r,5));
async function kur(profil='kutu',kayit='on'){
 const e={},w={},cal=[],dur=[],inen=[];let an=1000,ctx;const dugme={nit:{},setAttribute(k,v){this.nit[k]=v}};
 const G=()=>({gain:{value:1,setValueAtTime(){},linearRampToValueAtTime(){},setTargetAtTime(){},cancelScheduledValues(){}},connect(){},disconnect(){}});
 class AC{constructor(){this.state='suspended';this.currentTime=0;this.destination={};ctx=this}resume(){this.state='running';return Promise.resolve()}suspend(){this.state='suspended';return Promise.resolve()}createGain(){return G()}decodeAudioData(b){return Promise.resolve(b)}createBufferSource(){return{playbackRate:{value:1,setTargetAtTime(v){this.value=v}},connect(){},disconnect(){},start(...a){cal.push({f:this.buffer.f,b:a[1],hiz:this.playbackRate.value,dongu:this.loop&&[this.loopStart,this.loopEnd],k:this})},stop(t){dur.push(t);if(t===undefined)this.onended?.()}}}}
 const document={documentElement:{dataset:{soundProfile:profil}},hidden:false,readyState:'complete',querySelectorAll:()=>[dugme],addEventListener(n,f){(e[n]??=[]).push(f)}};
 const o={document,navigator:{},performance:{now:()=>an},setTimeout,clearTimeout,localStorage:{getItem:()=>kayit,setItem(k,v){kayit=v}},fetch:async f=>{inen.push(f);return{ok:true,arrayBuffer:async()=>({f,slice(){return this},sampleRate:44100,getChannelData:()=>[]})}},window:{AudioContext:AC,addEventListener(n,f){(w[n]??=[]).push(f)}}};
 vm.runInNewContext(kod,o);
 const ates=async(n,dugmeMi=false)=>{for(const f of e[n]||[])f({target:{closest:()=>dugmeMi?dugme:null}});await bekle()};
 return{o,cal,dur,inen,ates,dugme,ses:async(ad,n)=>{an+=200;o.window.Ses.cal(ad,n);await bekle()},ileri:x=>an+=x,kayit:()=>kayit,ctx:()=>ctx}
}
(async()=>{
 const a=await kur();await a.ses('kapak');assert.equal(a.cal.length,0,'dokunmadan ses yok');
 a.ates('pointerdown');a.o.window.Ses.cal('sec');await bekle();assert.equal(a.cal.length,1,'ilk dokunusta calar');
 let once=-1;for(let i=0;i<25;i++){await a.ses('kapak');const b=a.cal.at(-1).b;assert.notEqual(b,once,'ayni kayit ust uste');once=b}
 a.o.window.Ses.cal('kapak');const n=a.cal.length;a.ileri(200);a.o.window.Ses.cal('kapak');a.o.window.Ses.cal('kotu');await bekle();assert.equal(a.cal.length,n+2,'kapak ve sonuc birlikte');
 await a.ses('gak');assert(a.cal.at(-1).f.includes('kuzgo'));for(const k of ['gakMerak','gakSevin','gakKiz','gakKisa','kanat'])await a.ses(k);assert.equal(a.cal.length,n+8);
 await a.ates('click',true);assert.equal(a.kayit(),'off');assert.equal(a.dugme.nit['aria-pressed'],'false');assert(a.dur.at(-1)<=.03,'kapatinca hemen susar');const s=a.cal.length;await a.ses('kazan');assert.equal(a.cal.length,s);
 await a.ates('click',true);assert.equal(a.kayit(),'on');await a.ses('kazan');assert(a.cal.length>s);
 const k=await kur('kutu','off');await k.ates('pointerdown');await k.ses('sec');assert.equal(k.cal.length,0);assert.equal(k.inen.length,0,'kapaliyken indirmez');
 const c=await kur('courier');await c.ates('pointerdown');await c.ses('mektup',5);assert(c.cal[0].f.includes('cati')&&c.cal[0].hiz>1.2,'mektup incelir');
 const r=await kur('serit');await r.ates('pointerdown');const D=(...x)=>r.o.window.Ses.dongu(...x);D('motorDongu',.9,.5);await bekle();D('motorDongu',1,.5);D('motorDongu',1.4,.6);const m=r.cal.filter(x=>x.dongu);assert.equal(m.length,1,'tek motor');assert(m[0].dongu[1]>m[0].dongu[0]+1&&m[0].k.playbackRate.value===1.4);const ds=r.dur.length;await new Promise(x=>setTimeout(x,600));assert.equal(r.dur.length,ds+1,'cagri kesilince motor susar');D('motorDongu');assert.equal(r.cal.filter(x=>x.dongu).length,2);await r.ates('click',true);D('motorDongu');assert.equal(r.cal.filter(x=>x.dongu).length,2,'kapaliyken motor yok');D('olmayan');
 console.log('PASS gercek kayit paketleri, ilk dokunus, ust uste ses, tekrar etmeyen kayit, kapatma, Kuzgo sesleri');
})().catch(e=>{console.error(e);process.exitCode=1});
