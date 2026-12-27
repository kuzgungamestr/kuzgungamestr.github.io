/* Kuzgun oyunlarinin ortak efekt sesleri. Sesler gercek kayitlardir (portal/audio/SOURCES.md),
   oyun basina tek mp3 dosyasi iner. Efektler acik baslar; tercih sitenin geri kalaniyla ayni yerde durur. */
'use strict';
(()=>{
const ANAHTAR='kuzgun-portal-sound-v1',Ctx=window.AudioContext||window.webkitAudioContext,Cevrimdisi=window.OfflineAudioContext||window.webkitOfflineAudioContext;
const PAKET=/*PAKET*/{"fener":{"dosya":"poyraz.mp3","ilk":0.0515,"olay":{"dokun":[[0.05,0.235],[0.3551,0.211],[0.6362,0.204]],"zipla":[[0.9102,0.19],[1.1702,0.19],[1.4302,0.19]],"in":[[1.6902,0.216],[1.9766,0.216],[2.263,0.217],[2.5495,0.217]],"isik":[[2.8365,0.26],[3.1665,0.26]],"muhur":[[3.4965,0.29],[3.8565,0.29],[4.2165,0.29]],"kapi":[[4.5765,0.759]],"kazan":[[5.4058,2.0]],"ufle":[[7.4758,0.365],[8.0922,0.365],[8.7122,0.365]],"tasi":[[9.3311,0.48],[9.8811,0.48],[10.4307,0.48]],"yelken":[[10.9805,0.594],[11.6447,0.6],[12.3143,0.598]],"levha":[[12.9826,0.26],[13.3126,0.26],[13.6426,0.26]],"cark":[[13.9726,0.47],[14.5126,0.47]],"suya":[[15.0526,0.727],[15.8494,0.698],[16.6173,0.689]],"diken":[[17.3761,0.209],[17.6552,0.21]],"kaybet":[[17.9352,1.148]]},"dongu":{"damla":[19.2028,6.0]}},"kuzgo":{"dosya":"/portal/oyun/ses/kuzgo-v1.mp3","ilk":0.0684,"olay":{"gak":[[0.05,0.565],[0.685,1.005],[1.76,0.5],[2.33,0.94],[3.34,0.63]],"gakMerak":[[4.04,0.4],[4.51,0.46]],"gakSevin":[[5.04,0.97],[6.08,0.82]],"gakKiz":[[6.97,1.64],[8.68,1.04]],"gakKisa":[[9.79,0.48],[10.34,0.47]],"kanat":[[10.88,0.505],[11.455,0.685],[12.21,0.75]]}}}/*PAKET*/;
const kok=document.documentElement.dataset,oyun=kok.sesPaket||{courier:'cati'}[kok.soundProfile]||kok.soundProfile;
const paketler=[oyun,'kuzgo'].filter(x=>PAKET[x]);
const BUYUK=new Set(['kazan','kaybet','kotu','dustu','gol','sonGol','macBitis']),KISIK=new Set(['say','kalp','dokun']);
let acik=true,ctx=null,cikis=null,kucuk=null,nesil=0,buyukSon=0;
try{acik=localStorage.getItem(ANAHTAR)!=='off'}catch{}
const ham=new Map(),tampon=new Map(),olaylar=new Map(),sonuncu=new Map(),sonAn=new Map(),calan=new Set();
for(const p of paketler)for(const ad in PAKET[p].olay)if(!olaylar.has(ad))olaylar.set(ad,{p,l:PAKET[p].olay[ad]});
function indir(p){if(!ham.has(p))ham.set(p,fetch(PAKET[p].dosya).then(r=>{if(!r.ok)throw Error('ses '+r.status);return r.arrayBuffer()}).catch(()=>{ham.delete(p);return null}));return ham.get(p)}
// mp3 cozucusu basa birkac ms bosluk ekleyebilir: ilk sesin yerinden olcup duzeltilir
function kay(b,ilk){const d=b.getChannelData(0),n=Math.min(d.length,Math.round(b.sampleRate*.3));let i=0;while(i<n&&Math.abs(d[i])<.04)i++;const f=i/b.sampleRate-ilk;return i<n&&Math.abs(f)>.004&&Math.abs(f)<.09?f:0}
function coz(p){
 if(!tampon.has(p))tampon.set(p,indir(p).then(b=>{if(!b)throw 0;const c=ctx||(Cevrimdisi?new Cevrimdisi(2,1,44100):null);if(!c)throw 0;return new Promise((ol,hata)=>{const s=c.decodeAudioData(b.slice(0),ol,hata);s?.then?.(ol,hata)})}).then(b=>({b,kay:kay(b,PAKET[p].ilk)})).catch(()=>{tampon.delete(p);return null}));
 return tampon.get(p);
}
function hazirla(){
 if(!Ctx)return false;
 try{
  if(!ctx){ctx=new Ctx();cikis=ctx.createGain();cikis.gain.value=.9;cikis.connect(ctx.destination);kucuk=ctx.createGain();kucuk.connect(cikis)}
  if(ctx.state!=='running')ctx.resume().catch(()=>{});
 }catch{return false}
 for(const p of paketler)coz(p);
 return true;
}
// Surekli ses (araba motoru): oyun saniyede birkac kez cagirir, cagri kesilirse kendiliginden susar
let surekli=null,sayac=0;
function dongu(ad,hiz=1,ses=1){
 clearTimeout(sayac);const p=ad&&paketler.find(x=>PAKET[x].dongu?.[ad]);
 if(!p||!acik||document.hidden||ctx?.state!=='running'){if(surekli){birak(surekli,.15);surekli=null}return}
 sayac=setTimeout(dongu,500);const h=coz(p);if(!h.son){h.then(x=>{h.son=x});return}
 const t=ctx.currentTime,g=Math.max(0,Math.min(1,ses)),r=Math.max(.5,Math.min(2,hiz));
 if(surekli?.ad!==ad){
  if(surekli)birak(surekli,.15);const [bas,sure]=PAKET[p].dongu[ad],k=ctx.createBufferSource(),v=ctx.createGain();
  k.buffer=h.son.b;k.loop=true;k.loopStart=bas+h.son.kay;k.loopEnd=k.loopStart+sure;k.playbackRate.value=r;k.ad=ad;k.g=v;v.gain.value=0;k.connect(v);v.connect(kucuk);
  k.onended=()=>{try{k.disconnect();v.disconnect()}catch{}};k.start(0,k.loopStart);surekli=k;
 }
 surekli.playbackRate.setTargetAtTime(r,t,.08);surekli.g.gain.setTargetAtTime(g,t,.08);
}
function sustur(){dongu(null);nesil++;buyukSon=0;for(const k of [...calan])birak(k,.015);calan.clear()}
function birak(v,sure){try{const t=ctx.currentTime;v.g.gain.setValueAtTime(v.g.gain.value,t);v.g.gain.linearRampToValueAtTime(0,t+sure);v.stop(t+sure+.01)}catch{}}
function baslat(ad,o,{b,kay},n){
 // ayni ses ust uste iki kez ayni kayitla calmaz
 let i=o.l.length>1?Math.floor(Math.random()*o.l.length):0;if(o.l.length>1&&i===sonuncu.get(ad))i=(i+1)%o.l.length;sonuncu.set(ad,i);
 const [bas,sure]=o.l[i],t=ctx.currentTime,buyuk=BUYUK.has(ad);
 // ayni olay yeniden gelirse eskisi yumusakca biter; buyuk an kucuk sesleri geri ceker
 for(const v of calan)if(v.ad===ad)birak(v,.04);else if(buyuk&&BUYUK.has(v.ad))birak(v,.15);
 if(calan.size>=8)birak(calan.values().next().value,.03);
 if(buyuk){buyukSon=t+Math.max(.5,Math.min(sure-.4,1.6));kucuk.gain.cancelScheduledValues(t);kucuk.gain.setTargetAtTime(.45,t+.3,.08);kucuk.gain.setTargetAtTime(1,buyukSon,.25)}
 const k=ctx.createBufferSource(),g=ctx.createGain();k.buffer=b;k.ad=ad;k.g=g;
 if(n>1)k.playbackRate.value=Math.pow(2,Math.min(n-1,12)/12);
 k.connect(g);g.connect(buyuk?cikis:kucuk);calan.add(k);k.onended=()=>{calan.delete(k);try{k.disconnect();g.disconnect()}catch{}};
 k.start(0,Math.max(0,bas+kay),sure+.02);
}
function cal(ad,n=1){
 const o=olaylar.get(ad);if(!acik||document.hidden||!o||!ctx)return;
 const an=performance.now();if(an-(sonAn.get(ad)??-1e4)<(KISIK.has(ad)?45:60))return;sonAn.set(ad,an);
 const s=nesil,uyan=ctx.state==='running'?null:ctx.resume();
 const dene=x=>{if(x&&acik&&s===nesil&&!document.hidden&&ctx.state==='running'&&performance.now()-an<(BUYUK.has(ad)?900:350))try{baslat(ad,o,x,n)}catch{}};
 const h=coz(o.p);if(h.son&&!uyan)dene(h.son);else Promise.all([h,uyan]).then(([x])=>{if(x)h.son=x;dene(x)}).catch(()=>{});
}
function boya(){for(const b of document.querySelectorAll('[data-ses]')){b.setAttribute('aria-pressed',String(acik));b.setAttribute('aria-label',acik?'Sesi kapat':'Sesi aç')}}
for(const olay of ['pointerdown','touchend','click','keydown'])document.addEventListener(olay,()=>{if(acik)hazirla()},{capture:true,passive:true});
document.addEventListener('click',e=>{if(!e.target.closest('button[data-ses],a[data-ses]'))return;acik=!acik;try{localStorage.setItem(ANAHTAR,acik?'on':'off')}catch{}if(acik){hazirla();cal('dokun')}else sustur();boya()});
// Efekt dugmesi game-audio.js'e ait olan sayfalarda (data-sound-toggle) ayni tercih burada da gecerli olur
document.addEventListener('click',e=>{const b=e.target.closest('[data-sound-toggle]');if(b)setTimeout(()=>{let v=null;try{v=localStorage.getItem(ANAHTAR)}catch{}acik=v?v!=='off':b.getAttribute('aria-pressed')!=='false';if(acik)hazirla();else sustur();boya()})});
window.addEventListener('storage',e=>{if(e.key===ANAHTAR){acik=e.newValue!=='off';if(!acik)sustur();boya()}});
document.addEventListener('visibilitychange',()=>{if(document.hidden){sustur();ctx?.suspend().catch(()=>{})}else if(acik)ctx?.resume().catch(()=>{})});
window.addEventListener('pagehide',sustur);
// Sayfa acildiktan sonra sakince iner ve cozulur, ilk dokunusta hazir olur
function once(){if(acik&&Ctx&&paketler.length&&!navigator.connection?.saveData)setTimeout(()=>paketler.reduce((s,p)=>s.then(()=>coz(p)),Promise.resolve()),250)}
if(document.readyState==='complete')once();else window.addEventListener('load',once,{once:true});
window.Ses={cal,dongu,sustur,get acik(){return acik}};
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boya,{once:true});else boya();
})();
