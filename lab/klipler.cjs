const K={};module.exports=K;
/* ---- Kutu Kapismasi: son iki kutu 100.000 ve 1. Oyunun kendi "yarim kalan oyun" kaydindan devam edilir. ---- */
const KUR=(sd,ku)=>`(()=>{const K=KutuMotor;let s=K.yeni(${sd},0);const o=s.kutular.indexOf(${ku}===1?100000:1);s=K.sec(s,s.kutular.indexOf(${ku}));const r=K.zar(${sd}*7);for(const [v,i] of s.kutular.map((v,i)=>[v,i]).filter(x=>x[1]!==s.benim&&x[1]!==o).sort((a,b)=>(a[0]+r()*30000)-(b[0]+r()*30000))){s=K.ac(s,i);if(s.evre==='teklif'&&s.tur<5)s=K.karar(s,false)}
s=K.karar(s,false);localStorage.setItem('kuzgun-kutu-v2',JSON.stringify({rekor:42000,sen:4,kuzgo:5,seri:1,galibiyet:[2,0,0],gun:null,gunSeri:0,tanidi:true}));localStorage.setItem('kuzgun-kutu-surer',JSON.stringify({s,mod:'serbest',isaret:{}}));return [s.evre,s.teklifler,s.sozler.map(z=>[z.tur,z.n,z.dogru])]})()`;
const KCSS="*:focus,*:focus-visible{outline:none!important}body{background:url(/kutu-yarismasi/sokak.svg) 60% 100%/auto 190px no-repeat,radial-gradient(circle at 80% 13%,#fff3cf 0 26px,#fff3cf22 27px 46px,#0000 47px),linear-gradient(#1b2360,#46408f 46%,#2a2560)!important}.oyun{max-width:480px!important;height:650px!important;margin:62px auto 0!important;background:none!important}.sahne{background:none!important}.saha{padding-bottom:6px!important}.perde{height:722px!important;bottom:auto!important;padding-top:52px!important}.pencere{max-height:none!important;padding:16px 20px 8px!important}.soz{padding:7px 0!important;font-size:17px!important}#tamam{margin-top:-4px}.pencere>p:last-of-type{display:none}";
const kutu=(son,isaret)=>({u:'/kutu-yarismasi/',w:480,h:853,d:3,css:KCSS,
 once:[{js:KUR(49,1)},{js:'__tohum(11);0'},{js:"document.querySelector('#surdur').hidden=false;document.querySelector('#surdur').click()",t:1500}],
 film:[{ad:'karar',t:4},{ad:'sozbas',js:"DOK('#bakSoz')",t:.4},{ad:'sozler',t:6},...(isaret?[{ad:'isaret',js:"DOK('[data-i=\"5\"][data-k=y]')",t:1.4}]:[]),{ad:'tamam',js:"DOK('#tamam')",t:.4},{ad:'dusun',t:3.4},{ad:'sec',js:`DOK('${son}')`,t:.2},{ad:'acilis',kadar:"!document.querySelector('#bitis').hidden",en:14},{ad:'bitis',t:4}]});
K.kutu1=kutu('#tut');K.kutu2=kutu('#degis',1);
/* ---- Mahalle Maci: ayni telefonda iki kisi, 4-4, son gol. Iki oyuncuyu da oyunun kendi rakip zekasi oynatir. ---- */
const mac=(sd,lv,dolu)=>({u:'/iki-kisilik-futbol/',w:956,h:1700,d:1.58,
 init:"try{localStorage.setItem('kuzgun-mahalle-derbi-4',JSON.stringify({street:0,level:"+lv+",bird:true,history:[],cups:1}))}catch{};Object.defineProperty(window,'devicePixelRatio',{get:()=>2});",
 css:'*:focus,*:focus-visible{outline:none!important}header{top:84px!important}#badge{top:142px!important}#pads.two{bottom:172px!important}header,#badge,#pads,#box{zoom:1.77}#event{font-size:104px!important;visibility:hidden}#event small{font-size:44px!important;border-radius:26px}',
 once:[{bekle:"!document.querySelector('#kg-open')"},{js:`(()=>{const o=Derbi.tick;Derbi.tick=(s,g)=>{window.ST=s;const q=[Derbi.bot(s,0),Derbi.bot(s,1)];window.__g=q;o(s,q)};__her=()=>{if(!window.__g)return;document.querySelectorAll('#pads button').forEach(b=>{const c=__g[+b.dataset.i],a=b.dataset.a;b.classList.toggle('held',ST.phase==='play'&&(a==='left'?c.axis<0:a==='right'?c.axis>0:a==='jump'?c.jump||ST.p[+b.dataset.i].y>30:c.shoot&&ST.p[+b.dataset.i].kick>0))})};
window.__iz=()=>[ST.b.x,ST.b.y,ST.p[0].x,ST.p[1].x,ST.score.join('-'),ST.phase,+ST.time.toFixed(2),ST.p[0].y,ST.p[1].y,document.querySelector('#event').innerText].map(v=>typeof v==='number'?+v.toFixed(1):v);__ilk(${sd});document.querySelector('#duo').click();__hiz(6)})()`},
 {bekle:dolu},{js:"__hiz(1);[ST.score,ST.phase,ST.time]"}],
 film:[{ad:'bas',t:.5},{ad:'oyun',kadar:"ST.phase==='goal'||ST.phase==='end'",en:14},{ad:'gol',kadar:"ST.phase==='end'",en:3},{ad:'sonuc',t:3.5}]});
K.mac1=mac(3142,1,"window.ST&&ST.score.join()==='4,4'&&ST.phase==='ready'");
K.mac2=mac(2575,1,"window.ST&&ST.score.join()==='4,4'&&ST.phase==='ready'");
/* ---- Mahalle Dolmusu ---- */
const SUR=`(()=>{const K={gas:'KeyW',brake:'KeyS',right:'KeyD',left:'KeyA',door:'KeyE'},on=new Set(),t=(k,b)=>{b=!!b;if(b===on.has(k))return;b?on.add(k):on.delete(k);dispatchEvent(new KeyboardEvent(b?'keydown':'keyup',{code:K[k],key:K[k].slice(3).toLowerCase(),bubbles:true}))};window.TUS=t;let kapi=0;window.HIZ=11;window.YAN=0;
const o=DolmusAday.step;DolmusAday.step=(s,c,d)=>{window.ST=s;return o(s,c,d)};
window.__iz=()=>window.ST?[+ST.speed.toFixed(1),+ST.position.toFixed(1),ST.index,ST.phase,ST.fare?+DolmusAday.fareSeconds(ST).toFixed(2):null,document.querySelector('#talk').textContent,document.querySelector('#hint').textContent]:null;
__her=()=>{const s=window.ST;if(!s||s.phase!=='drive'||document.querySelector('#play').hidden){kapi=0;for(const k of [...on])t(k,false);return}const r=DolmusAday.road(s),a=DolmusAday.current(s),d=r.delta,v=s.speed;
 if(r.can&&Math.abs(d)<1.6){t('gas',0);t('brake',1);if(!kapi++)t('door',1);else t('door',0);return}
 let h=d<.6?0:Math.max(1,Math.sqrt(2*2.7*Math.max(0,d-.7)));h=Math.min(h,HIZ);
 const dm=a.mark-s.position;if(r.red&&dm>2.5)h=Math.min(h,Math.sqrt(2*3*Math.max(0,dm-3.6)));
 const same=r.car!=null&&r.car>s.position&&r.car-s.position<28;let ser=.35;if(same)ser=a.lane>.5?.2:.82;if(r.bump&&dm>0&&dm<34&&!YAN)ser=(a.kind==='B'?1-a.lane:a.lane)<.5?.82:.2;if(YAN&&dm>0&&dm<34)ser=a.lane;if(d<44&&!same)ser=.8;
 const j=a.junction-s.position;if(a.angle&&j>0&&j<20){ser=a.angle<0?.15:.85;h=Math.min(h,8)}
 t('gas',v<h*.95);t('brake',v>h*1.04);t('right',ser-s.lane>.07);t('left',s.lane-ser>.07)}})();0`;
const dol=(hat,cabin,film,hizli)=>({u:'/dolmus-oyunu/',w:720,h:1280,d:2,
 init:"try{localStorage.setItem('kuzgun-dolmus-mahalle-v8',JSON.stringify({taught:true,career:6,cabin:"+!!cabin+",best:[900,800]}));localStorage.setItem('kuzgun-portal-music-v1',JSON.stringify({enabled:false,volume:.4,v:2}))}catch{};",
 css:'#radio{display:none!important}#dash,#navigator,#hint,#talk,#fare,#play>nav,#guest{zoom:2}#play{padding-top:118px!important}#play>nav button{height:58px!important}#fare{bottom:140px!important}#guest{bottom:78px!important}#skip,#want{display:none!important}',
 once:[{js:SUR},{js:hat===7?"document.querySelector('#mamak').click()":`document.querySelector('#routes').click();document.querySelectorAll('#list button')[${hat}].click();document.querySelector('#go').click()`,t:400},...(hizli||[]),{js:'__hiz(1);[ST.id,ST.index,ST.phase]'}],film});
const OT=i=>`DOK(document.querySelectorAll('#fare button')[${i}])`;
const SOR=(ad,i,kal)=>[{ad,kadar:`DolmusAday.fareSeconds(ST)<${kal}`,en:7},{ad:ad+'-cevap',js:OT(i),t:.3},{ad:ad+'-binis',kadar:"ST.phase==='drive'",en:9}];
const BEK="ST.phase==='boarding'&&ST.fare&&ST.fare.answer===null";
K.dol1=dol(0,false,[{ad:'yanas',kadar:BEK,en:8},...SOR('soru1',2,.75),{ad:'yol',kadar:BEK,en:26},...SOR('soru2',1,1.4),{ad:'son',t:2}],
 [{js:'__hiz(4)'},{bekle:"window.ST&&ST.phase==='drive'&&DolmusAday.road(ST).delta<9"}]);
// Mamak: hizli surus, yolcular soylenir, ikinci durakta para ustu yanlis
K.dol2=dol(7,false,[{ad:'yol',js:'HIZ=13.5;YAN=1;0',kadar:BEK,en:34},...SOR('soru',1,1.2),{ad:'son',t:2.5}],[{js:'__hiz(5)'},{bekle:"window.ST&&ST.index===1&&ST.phase==='drive'"}]);
K.dol3=dol(3,true,[{ad:'yol',js:'HIZ=13.5;YAN=1;0',t:20}],[{js:'__hiz(5)'},{bekle:"window.ST&&ST.index===2&&ST.phase==='drive'"}]);
