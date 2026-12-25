/* Kuzgun oyunlarinin ortak efekt sesleri. Dosya indirmez, sesler o anda uretilir.
   Efektler acik baslar; tercih sitenin geri kalaniyla ayni yerde durur. */
'use strict';
(()=>{
const ANAHTAR='kuzgun-portal-sound-v1',Ctx=window.AudioContext||window.webkitAudioContext;
let acik=true,ctx=null,cikis=null,gurultu=null;
try{acik=localStorage.getItem(ANAHTAR)!=='off'}catch{}
function hazirla(){
 if(!Ctx)return false;
 try{
  if(!ctx){
   ctx=new Ctx();cikis=ctx.createGain();cikis.gain.value=.55;
   const sik=ctx.createDynamicsCompressor();cikis.connect(sik);sik.connect(ctx.destination);
   gurultu=ctx.createBuffer(1,ctx.sampleRate,ctx.sampleRate);const d=gurultu.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
  }
  if(ctx.state!=='running')ctx.resume().catch(()=>{});
 }catch{return false}
 return true;
}
function zarf(g,t,sure,ses,giris=.005){g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(Math.max(.0002,ses),t+giris);g.gain.exponentialRampToValueAtTime(.0001,t+sure)}
function ton(f,{t=0,sure=.15,ses=.3,tip='triangle',f2=0,giris}={}){
 const o=ctx.createOscillator(),g=ctx.createGain(),a=ctx.currentTime+t;o.type=tip;o.frequency.setValueAtTime(f,a);if(f2)o.frequency.exponentialRampToValueAtTime(f2,a+sure);
 zarf(g,a,sure,ses,giris);o.connect(g);g.connect(cikis);o.start(a);o.stop(a+sure+.03);
}
function hisir({t=0,sure=.1,ses=.2,f=1200,q=1,tip='bandpass',f2=0,giris}={}){
 const k=ctx.createBufferSource(),b=ctx.createBiquadFilter(),g=ctx.createGain(),a=ctx.currentTime+t;k.buffer=gurultu;k.loop=true;b.type=tip;b.frequency.setValueAtTime(f,a);if(f2)b.frequency.exponentialRampToValueAtTime(f2,a+sure);b.Q.value=q;
 zarf(g,a,sure,ses,giris);k.connect(b);b.connect(g);g.connect(cikis);k.start(a,Math.random()*.7);k.stop(a+sure+.03);
}
const SESLER={
 dokun(){ton(520,{sure:.06,ses:.16})},
 sec(){ton(392,{sure:.1,ses:.22});ton(587,{t:.07,sure:.14,ses:.22})},
 salla(){for(let i=0;i<3;i++)hisir({t:i*.09,sure:.06,ses:.22,f:700+i*120,q:2})},
 kalp(){ton(62,{sure:.16,ses:.75,tip:'sine',f2:42});ton(56,{t:.2,sure:.18,ses:.5,tip:'sine',f2:38})},
 kapak(){hisir({sure:.13,ses:.35,f:500,f2:2600,q:.8});ton(180,{sure:.09,ses:.3,f2:320})},
 iyi(){[523,659,784].forEach((f,i)=>ton(f,{t:i*.07,sure:.2,ses:.22}))},
 orta(){ton(440,{sure:.13,ses:.18})},
 kotu(){ton(220,{sure:.32,ses:.3,tip:'sawtooth',f2:110});ton(165,{t:.02,sure:.42,ses:.25,f2:70});hisir({sure:.2,ses:.2,f:200,q:.7,tip:'lowpass'})},
 telefon(){for(let k=0;k<2;k++)for(let i=0;i<9;i++)ton(i%2?1180:960,{t:k*.62+i*.045,sure:.05,ses:.16,tip:'square'})},
 ahize(){hisir({sure:.05,ses:.3,f:1800});ton(300,{sure:.05,ses:.2})},
 say(){ton(900,{sure:.03,ses:.07,tip:'square'})},
 para(){ton(988,{sure:.09,ses:.2,tip:'square'});ton(1319,{t:.08,sure:.3,ses:.2,tip:'square'})},
 kazan(){[523,659,784,1047,784,1047].forEach((f,i)=>ton(f,{t:i*.11,sure:.26,ses:.26}));[262,392,523].forEach((f,i)=>ton(f,{t:i*.22,sure:.4,ses:.2,tip:'sine'}))},
 kaybet(){[392,349,311,262].forEach((f,i)=>ton(f,{t:i*.17,sure:.3,ses:.22}))},
 gak(){[0,.19].forEach(t=>{ton(430,{t,sure:.15,ses:.24,tip:'sawtooth',f2:250});hisir({t,sure:.13,ses:.2,f:1300,q:1.5})})}
};
let sonAd='',sonAn=0;
function cal(ad,...a){
 if(!acik||document.hidden||!SESLER[ad]||!ctx)return;
 const an=performance.now();if(ad===sonAd&&an-sonAn<40)return;sonAd=ad;sonAn=an;
 try{if(ctx.state==='running')SESLER[ad](...a);else ctx.resume().then(()=>performance.now()-an<300&&SESLER[ad](...a)).catch(()=>{})}catch{}
}
function boya(){for(const b of document.querySelectorAll('[data-ses]')){b.setAttribute('aria-pressed',String(acik));b.setAttribute('aria-label',acik?'Sesi kapat':'Sesi aç')}}
for(const olay of ['pointerdown','touchend','click','keydown'])document.addEventListener(olay,()=>{if(acik)hazirla()},{capture:true,passive:true});
document.addEventListener('click',e=>{if(!e.target.closest('[data-ses]'))return;acik=!acik;try{localStorage.setItem(ANAHTAR,acik?'on':'off')}catch{}if(acik){hazirla();cal('dokun')}else ctx?.suspend().catch(()=>{});boya()});
window.addEventListener('storage',e=>{if(e.key===ANAHTAR){acik=e.newValue!=='off';boya()}});
document.addEventListener('visibilitychange',()=>{if(document.hidden)ctx?.suspend().catch(()=>{});else if(acik)ctx?.resume().catch(()=>{})});
window.Ses={cal,ton:(...a)=>{if(acik&&ctx?.state==='running')ton(...a)},hisir:(...a)=>{if(acik&&ctx?.state==='running')hisir(...a)},ekle:o=>Object.assign(SESLER,o),get acik(){return acik}};
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boya,{once:true});else boya();
})();
