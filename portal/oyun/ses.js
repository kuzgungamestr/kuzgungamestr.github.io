/* Kuzgun oyunlarinin ortak efekt sesleri. Sesler gercek kayitlardir (portal/audio/SOURCES.md),
   oyun basina tek mp3 dosyasi iner. Efektler acik baslar; tercih sitenin geri kalaniyla ayni yerde durur. */
'use strict';
(()=>{
const ANAHTAR='kuzgun-portal-sound-v1',Ctx=window.AudioContext||window.webkitAudioContext,Cevrimdisi=window.OfflineAudioContext||window.webkitOfflineAudioContext;
const PAKET=/*PAKET*/{"kutu":{"dosya":"/portal/oyun/ses/kutu-v1.mp3","ilk":0.0515,"olay":{"dokun":[[0.05,0.25],[0.37,0.225],[0.665,0.225]],"sec":[[0.96,0.355],[1.385,0.41],[1.865,0.365]],"salla":[[2.3,0.615],[2.9849,0.63],[3.6849,0.58]],"kalp":[[4.3349,0.525]],"kapak":[[4.9299,0.675],[5.6749,0.685],[6.4299,0.705],[7.2049,0.705]],"iyi":[[7.9799,1.65],[9.6999,1.645],[11.4149,1.665]],"orta":[[13.1499,1.32],[14.5399,1.34],[15.9499,1.315]],"kotu":[[17.3349,2.485],[19.8898,2.515],[22.4748,2.525]],"telefon":[[25.0698,1.095],[26.2348,1.08]],"ahize":[[27.3848,0.43],[27.8848,0.425]],"say":[[28.3798,0.049],[28.4991,0.035],[28.6041,0.05],[28.7241,0.045]],"para":[[28.8391,1.435],[30.3441,1.38]],"kazan":[[31.7941,5.06]],"kaybet":[[36.9241,3.535]]}},"cati":{"dosya":"/portal/oyun/ses/cati-v1.mp3","ilk":0.0515,"olay":{"dokun":[[0.05,0.25],[0.37,0.225],[0.665,0.225]],"zipla":[[0.96,0.55],[1.58,0.415],[2.065,0.455],[2.59,0.55]],"kon":[[3.21,0.275],[3.5549,0.285],[3.9099,0.275],[4.2549,0.29],[4.6149,0.29]],"ip":[[4.9749,0.565],[5.6099,0.38]],"tente":[[6.0599,0.79],[6.9199,0.77],[7.7599,0.73]],"semsiye":[[8.5599,0.56],[9.1899,0.45]],"kus":[[9.7099,0.69],[10.4699,0.72],[11.2599,0.71]],"mektup":[[12.0399,0.285],[12.3949,0.275],[12.7399,0.37]],"paket":[[13.1799,0.64],[13.8899,0.645]],"can":[[14.6049,1.25]],"kontrol":[[15.9249,0.62]],"dustu":[[16.6149,1.055],[17.7399,0.92],[18.7299,0.685]],"teslim":[[19.4849,1.655]],"kazan":[[21.2098,3.095]],"kaybet":[[24.3748,3.245]]}},"nobet":{"dosya":"/portal/oyun/ses/nobet-v1.mp3","ilk":0.0515,"olay":{"dokun":[[0.05,0.25],[0.37,0.225],[0.665,0.225]],"adim":[[0.96,0.82],[1.85,0.865],[2.785,0.79],[3.645,0.875]],"araba":[[4.59,0.92],[5.58,1.145]],"kagit":[[6.7949,0.47],[7.3349,0.435],[7.8399,0.475]],"isaret":[[8.3849,0.18],[8.6349,0.185],[8.8899,0.135]],"kase":[[9.0949,0.4],[9.5649,0.345],[9.9799,0.35]],"bariyer":[[10.3999,1.075],[11.5449,1.065]],"telsiz":[[12.6799,1.065],[13.8149,1.065],[14.9498,1.065]],"telefon":[[16.0848,1.095],[17.2498,1.08]],"ahize":[[18.3998,0.43],[18.8998,0.425]],"ihtar":[[19.3948,0.835],[20.2998,0.825]],"tik":[[21.1948,0.115],[21.3798,0.09],[21.5398,0.105],[21.7148,0.105]],"kazan":[[21.8898,2.97]],"kaybet":[[24.9298,3.245]],"gece":[[28.2447,8.385]]}},"serit":{"dosya":"/portal/oyun/ses/serit-v1.mp3","ilk":0.0515,"olay":{"dokun":[[0.05,0.25],[0.37,0.225],[0.665,0.225]],"motor":[[0.96,1.3]],"gec":[[2.33,0.175],[2.575,0.19],[2.835,0.18],[3.085,0.205],[3.36,0.21]],"kil":[[3.64,0.51],[4.22,0.645],[4.9349,0.625],[5.6299,0.645]],"ceviz":[[6.3449,0.13],[6.5449,0.12],[6.7349,0.12],[6.9249,0.12],[7.1149,0.115]],"bidon":[[7.2999,0.56],[7.9299,0.595]],"hazir":[[8.5949,0.38]],"turbo":[[9.0449,1.245],[10.3599,1.175]],"savur":[[11.6049,0.41],[12.0849,0.43],[12.5849,0.41]],"carp":[[13.0649,1.165],[14.2999,1.165]],"sinyal":[[15.5349,0.54]],"koyun":[[16.1449,0.97],[17.1849,1.0]],"rampa":[[18.2549,0.385],[18.7098,0.365]],"indi":[[19.1448,0.34],[19.5548,0.355]],"az":[[19.9798,0.665]],"kazan":[[20.7148,2.985]],"kaybet":[[23.7698,3.245]]},"dongu":{"motorDongu":[27.1348,2.9]}},"plaka":{"dosya":"/portal/oyun/ses/plaka-v1.mp3","ilk":0.0515,"olay":{"dokun":[[0.05,0.25],[0.37,0.225],[0.665,0.225]],"kontak":[[0.96,1.42]],"yol":[[2.45,8.26]],"vites":[[10.78,0.305],[11.155,0.31]],"dogru":[[11.535,0.465],[12.07,0.42],[12.56,0.395],[13.0249,0.465]],"gecis":[[13.5599,0.685],[14.3149,0.565],[14.9499,0.565],[15.5849,0.545]],"sinyal":[[16.1999,0.105],[16.3749,0.105]],"fren":[[16.5499,0.69],[17.3099,0.66]],"korna":[[18.0399,0.43],[18.5399,0.48],[19.0899,0.46]],"kamyon":[[19.6199,0.71]],"defter":[[20.3999,0.615],[21.0849,0.595]],"cay":[[21.7498,1.02],[22.8398,0.975]],"simit":[[23.8848,0.495],[24.4498,0.495]],"tus":[[25.0148,0.13],[25.2148,0.13],[25.4148,0.13],[25.6148,0.125]],"damga":[[25.8098,0.27],[26.1498,0.265],[26.4848,0.275],[26.8298,0.27]],"kapis":[[27.1698,0.19],[27.4298,0.2]],"kazan":[[27.6998,2.73]],"kaybet":[[30.4998,2.975]]}},"refleks":{"dosya":"/portal/oyun/ses/refleks-v1.mp3","ilk":0.0515,"olay":{"dokun":[[0.05,0.25],[0.37,0.225],[0.665,0.225]],"tur":[[0.96,0.23],[1.26,0.23],[1.56,0.23],[1.86,0.225]],"vurus":[[2.155,0.18],[2.405,0.18],[2.655,0.18],[2.905,0.19]],"sen":[[3.165,0.395],[3.63,0.355]],"simsek":[[4.0549,0.98],[5.1049,0.985]],"yanlis":[[6.1599,0.36],[6.5899,0.425],[7.0849,0.47]],"salla":[[7.6249,0.385],[8.0799,0.38],[8.5299,0.38]],"tuttu":[[8.9799,0.215],[9.2649,0.225]],"kirildi":[[9.5599,0.585],[10.2149,0.575]],"ceviz":[[10.8599,0.135],[11.0649,0.125],[11.2598,0.125],[11.4548,0.12]],"sinek":[[11.6448,0.77],[12.4848,0.79],[13.3448,0.785]],"sap":[[14.1998,0.17],[14.4398,0.17]],"kart":[[14.6798,0.09],[14.8398,0.09],[14.9998,0.09],[15.1598,0.09],[15.3198,0.1]],"ibre":[[15.4898,0.145],[15.7048,0.145]],"say":[[15.9198,0.14],[16.1298,0.14],[16.3398,0.14]],"kazan":[[16.5498,2.985]],"kaybet":[[19.6048,3.245]]}},"bilgi":{"dosya":"/portal/oyun/ses/bilgi-v1.mp3","ilk":0.0515,"olay":{"dokun":[[0.05,0.25],[0.37,0.225],[0.665,0.225]],"kart":[[0.96,0.2],[1.23,0.2],[1.5,0.2]],"soru":[[1.77,0.245],[2.085,0.255],[2.41,0.2]],"sec":[[2.68,0.16],[2.91,0.165],[3.1449,0.165]],"gerilim":[[3.3799,0.705]],"dogru":[[4.1549,0.51],[4.7349,0.5]],"yanlis":[[5.3049,0.4],[5.7749,0.41]],"basamak":[[6.2549,0.21],[6.5349,0.21],[6.8149,0.215],[7.0999,0.22],[7.3899,0.21]],"dusus":[[7.6699,0.875],[8.6149,0.815]],"sahanlik":[[9.4999,0.695],[10.2649,0.635]],"hediye":[[10.9699,0.365],[11.4049,0.368]],"joker":[[11.8425,0.325]],"tik":[[12.2375,0.07],[12.3775,0.07]],"sure":[[12.5175,0.535]],"kalp":[[13.1225,0.43]],"zirve":[[13.6225,1.94]],"kazan":[[15.6325,2.755]],"kaybet":[[18.4575,3.245]]}},"kelime":{"dosya":"/portal/oyun/ses/kelime-v1.mp3","ilk":0.0515,"olay":{"dokun":[[0.05,0.25],[0.37,0.225],[0.665,0.225]],"tas":[[0.96,0.14],[1.17,0.135],[1.375,0.15],[1.595,0.13],[1.795,0.145]],"geri":[[2.01,0.22],[2.3,0.22],[2.59,0.235]],"ray":[[2.8949,0.355],[3.3199,0.365],[3.7549,0.35]],"zil":[[4.1749,1.02],[5.2649,1.02],[6.3549,1.015]],"git":[[7.4399,0.63],[8.1399,0.63],[8.8399,0.63]],"fren":[[9.5399,0.53],[10.1399,0.525]],"kap":[[10.7349,0.41],[11.2149,0.41]],"birak":[[11.6949,0.36],[12.1249,0.375]],"durak":[[12.5699,0.365],[13.0049,0.365]],"kazan":[[13.4399,2.325]],"kaybet":[[15.8349,3.245]]}},"sehir":{"dosya":"/portal/oyun/ses/sehir-v1.mp3","ilk":0.0515,"olay":{"dokun":[[0.05,0.25],[0.37,0.225],[0.665,0.225]],"paket":[[0.96,0.405],[1.435,0.375]],"esya":[[1.88,0.17],[2.12,0.17],[2.3599,0.17]],"igne":[[2.5999,0.09],[2.7599,0.09],[2.9199,0.095],[3.0849,0.09]],"sehir":[[3.2449,0.435],[3.7499,0.455]],"ipKop":[[4.2749,0.29],[4.6349,0.295]],"sahte":[[4.9999,0.465],[5.5349,0.46]],"yanlis":[[6.0649,0.27],[6.4049,0.265],[6.7399,0.27]],"bavul":[[7.0799,0.605],[7.7549,0.6]],"damga":[[8.4249,0.39],[8.8849,0.345],[9.2998,0.34]]}},"football":{"dosya":"/portal/oyun/ses/football-v1.mp3","ilk":0.0515,"olay":{"dokun":[[0.05,0.25],[0.37,0.225],[0.665,0.225]],"basla":[[0.96,0.595],[1.625,0.685]],"topAl":[[2.38,0.155],[2.6049,0.15]],"sut":[[2.8249,0.325],[3.2199,0.335],[3.6249,0.34]],"kurtaris":[[4.0349,0.315],[4.4199,0.32]],"duvar":[[4.8099,0.28],[5.1599,0.285],[5.5149,0.285],[5.8699,0.28]],"gol":[[6.2199,1.49],[7.7799,1.48],[9.3299,1.48]],"sonGol":[[10.8799,2.75]],"lamba":[[13.6999,0.8]],"kuzgoKon":[[14.5699,0.605],[15.2449,0.595]],"kuzgoSek":[[15.9099,0.49],[16.4699,0.49]],"kuzgoGetir":[[17.0299,0.665],[17.7649,0.655]],"macBitis":[[18.4898,3.035]]}},"dolmus":{"dosya":"/portal/oyun/ses/dolmus-v1.mp3","ilk":0.0515,"olay":{"dokun":[[0.05,0.25],[0.37,0.225],[0.665,0.225]],"door":[[0.96,0.485],[1.515,0.485]],"doorClose":[[2.07,0.475]],"perfect":[[2.6149,0.37],[3.0549,0.365]],"brake":[[3.4899,0.58],[4.1399,0.55]],"green":[[4.7599,0.155],[4.9849,0.14]]},"dongu":{"idle":[5.2449,4.59998]}},"mangala":{"dosya":"/portal/oyun/ses/mangala-v1.mp3","ilk":0.0515,"olay":{"dokun":[[0.05,0.235],[0.3551,0.211],[0.6362,0.204]],"basla":[[0.9102,0.264],[1.2443,0.283]],"topla":[[1.5969,0.23],[1.8969,0.23],[2.1967,0.197]],"tas":[[2.4638,0.156],[2.6893,0.157],[2.9167,0.167],[3.1533,0.158],[3.3812,0.165]],"hazine":[[3.616,0.211],[3.897,0.225],[4.1919,0.219]],"cift":[[4.4805,0.616],[5.1666,0.616],[5.8523,0.546]],"kalan":[[6.4684,0.651],[7.1894,0.643]],"ipucu":[[7.9024,0.186],[8.1584,0.185]],"yanlis":[[8.4129,0.234],[8.7165,0.224]],"kazan":[[9.0103,2.679]],"kaybet":[[11.759,0.62]],"yaprak":[[12.449,0.42],[12.9388,0.419]]},"dongu":{"ruzgar":[13.4777,6.0]}},"kuzgo":{"dosya":"/portal/oyun/ses/kuzgo-v1.mp3","ilk":0.0684,"olay":{"gak":[[0.05,0.565],[0.685,1.005],[1.76,0.5],[2.33,0.94],[3.34,0.63]],"gakMerak":[[4.04,0.4],[4.51,0.46]],"gakSevin":[[5.04,0.97],[6.08,0.82]],"gakKiz":[[6.97,1.64],[8.68,1.04]],"gakKisa":[[9.79,0.48],[10.34,0.47]],"kanat":[[10.88,0.505],[11.455,0.685],[12.21,0.75]]}}}/*PAKET*/;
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
