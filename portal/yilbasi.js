'use strict';
/* Mahallenin yilbasi susu: kar, renkli ampuller, afis, Kuzgo'nun beresi.
   TEK AYAR BURADA. Kapatmak: acik:false. Seneye acmak: ilk, son ve yil degisir. Saat Istanbul saatidir.
   Deneme: ?yilbasi=1 her zaman acar, ?yilbasi=0 her zaman kapatir. */
(()=>{
const AYAR={acik:true,ilk:'2026-12-20T00:00:00+03:00',son:'2027-01-08T00:00:00+03:00',yil:'2027'};
const dene=new URLSearchParams(location.search).get('yilbasi'),simdi=Date.now();
const ozel=dene!=='0'&&(dene==='1'||(AYAR.acik&&simdi>=Date.parse(AYAR.ilk)&&simdi<Date.parse(AYAR.son)));
function nostalji(){
 const home=document.querySelector('#home');
 const hedef=home?.querySelector(ozel?'.cadde':'.seo-info');
 if(!hedef||document.getElementById('nostalji'))return;
 const english=document.documentElement.lang==='en';
 const bolumler=[['Geyik Yapma','geyik-yapma-v9h'],['Noel Dayı 2','2-3ym'],['Nez','nez-c8e'],['Vada','vada-rk8']];
 const kutu=document.createElement('section');
 kutu.id='nostalji';
 kutu.setAttribute('aria-labelledby','noel-baslik');
 kutu.innerHTML=`<div class="nd-ic"><div><strong>${ozel?(english?"New Year’s special · ":"Yılbaşına özel · "):''}${english?'Nostalgia Corner':'Nostalji Köşesi'}</strong>
 <h2 id="noel-baslik">Noel Dayı</h2>
 <small>${english?'Turkish cartoons for adults · Watch on Flash Museum':'Yetişkinlere yönelik animasyonlar · Flash Museum’da izle'}</small></div>
 <div class="nd-list">${bolumler.map(([ad,slug])=>`<a href="https://flashmuseum.net/animation/noel-dayi-${slug}/" target="_blank" rel="noopener noreferrer"><span aria-hidden="true">▶</span>${ad}<span aria-hidden="true">↗</span></a>`).join('')}</div></div>`;
 const css=document.createElement('style');
 css.textContent=`
 #nostalji{padding:10px 16px;background:${ozel?'var(--gok1)':'transparent'};scroll-margin-top:90px}
 #nostalji .nd-ic{max-width:1264px;margin:auto;display:flex;align-items:center;justify-content:space-between;gap:16px;padding:16px 24px;border-radius:20px;background:radial-gradient(ellipse at top right,#883558,transparent 64%),#301e49;color:white;font:500 15px/1.35 Rubik,system-ui,sans-serif;text-align:left}
 #nostalji strong{color:#ffda78;font-size:14px}
 #nostalji h2{font:400 30px/1.2 "Paytone One",system-ui,sans-serif;margin:3px 0;color:white}
 #nostalji small{font-size:13px;color:#f5e8fa}
 #nostalji .nd-list{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;width:44%}
 #nostalji a{display:flex;gap:9px;align-items:center;min-height:44px;padding:0 14px;border-radius:12px;background:#fff6de;color:#332045;text-decoration:none;font-weight:700}
 #nostalji a span:first-child{color:#b82748;font-size:12px}
 #nostalji a span:last-child{margin-left:auto}
 #nostalji a:is(:hover,:focus-visible){background:#ffda78;outline:2px solid white;outline-offset:2px}
 @media(max-width:850px){#nostalji{padding:6px 10px}#nostalji .nd-ic{display:block;padding:13px}#nostalji .nd-list{width:100%;margin-top:10px}#nostalji a{padding:0 8px;gap:5px;font-size:14px}#nostalji h2{font-size:25px}}
 `;
 document.head.append(css);
 hedef.before(kutu);
}
nostalji();
if(!ozel)return;
const cadde=document.querySelector('.avenue'),sahne=cadde?.querySelector('.sahne'),sokak=document.querySelector('.sokak');
if(!sahne)return;
const en=document.documentElement.lang==='en',bul=id=>document.getElementById(id);
const parca=(kod,sinif='')=>{const g=document.createElementNS('http://www.w3.org/2000/svg','g');g.setAttribute('class','yb '+sinif);g.setAttribute('aria-hidden','true');g.innerHTML=kod;return g};
const n=v=>Math.round(v*10)/10;

/* Kar ortusu: x'ten baslayan w genisliginde, ust kenari y'de olan yigin. s sarkma, h kabarma. */
function kar(x,w,y,s=8,h=8){
 const adet=Math.max(2,Math.round(w/19)),b=(w+8)/adet,sark=[1,.45,.85,.3,1.1,.6,.9];
 let d=`M${x-4} ${y+1}q-1 ${-h} ${h} ${-h}`;
 const ust=Math.max(1,Math.round((w-h*2)/70)),u=(w+8-h*2)/ust;
 for(let i=0;i<ust;i++)d+=`q${n(u/2)} ${i%2?3:-4} ${n(u)} 0`;
 d+=`q${h+1} 0 ${h} ${h}`;
 for(let i=0;i<adet;i++)d+=`q${n(-b/2)} ${n(s*2*sark[(i+Math.round(w))%7])} ${n(-b)} 0`;
 d+='z';
 return `<path class="yb-g" transform="translate(0 2.5)" d="${d}"/><path class="yb-k" d="${d}"/>`;
}
/* Kar, dukkanin kendi cizimine eklenir; ustune gelince dukkanla birlikte buyur. */
const DUKKAN={
 nobet:[[190,24,414,4,6]],
 kelime:[[308,46,366,5,6],[540,44,366,5,6]],
 plaka:[[888,152,62,5],[1050,152,62,5]],
 mahalle:[[1376,48,218,5]],
 refleks:[[2620,60,236,6]],
 kazi:[[2492,164,456,4,7]],
 kozbekci:[[2674,180,206]],
 eslestir:[[2874,18,313,5],[3048,18,313,5]],
 isiklar:[[3076,144,192],[3104,22,168,5,7]]
};
/* Carsidaki dukkanlar kendi cizim grubunun icinde kaymis durur; kar da ayni grubun icine girer */
for(const [id,liste] of Object.entries(DUKKAN)){const y=bul('yer-'+id),g=y?.querySelector(':scope>g');(['kazi','kozbekci','eslestir','isiklar'].includes(id)?g:y)?.append(parca(liste.map(a=>kar(...a)).join('')))}
/* Tabelalarin ustu: yeri ve eni tabelanin kendisinden okunur, iki dilde de uyar */
for(const t of sahne.querySelectorAll('.tabela')){const [x,y,w]=['x','y','width'].map(a=>+t.getAttribute(a));t.parentNode.append(parca(kar(x-1,w+2,y,4)))}
bul('yer-serit')?.querySelector('.araba')?.append(parca(kar(72,46,-65,4,6)));
/* Kaldirimda biriken kar, dukkanlarin arkasinda kalir */
const ilk=sahne.querySelector('.spot');
const zemin=(y,k)=>{let d=`M-10 ${y}`;for(let i=0;i<36;i++)d+=`q29 ${[9,5,13,7,10,4][(i*k)%6]*2} 118 0`;return d};
ilk?.before(parca(`<path class="yb-g" d="${zemin(507,1)}V494H-10z"/><path class="yb-k" d="${zemin(503,1)}V494H-10z"/><path class="yb-g" d="${zemin(536,5)}V527H-10z"/><path class="yb-k" d="${zemin(533,5)}q0 -8 -20 -8H10q-20 0 -20 8z"/>`));

/* Afis */
const AFIS=en?'Happy New Year':'Mutlu yıllar';
sahne.append(parca(kar(312,38,222)+kar(538,34,222)+kar(334,56,296,4,6)+kar(470,56,296,4,6)
 +kar(866,60,324)+kar(1172,46,324)+kar(1318,42,324)
 +kar(1920,10,272,4,5)+kar(2146,10,272,4,5)+kar(2716,242,238)+[2748,2820,2892].map(x=>kar(x,42,306,4,6)).join('')
 +`<path class="yb-ip" d="M-6 158L30 168M280 180L322 232"/>
<path d="M30 168Q156 196 280 180V264Q156 284 30 256z" fill="#b3231f"/><path d="M30 164Q156 192 280 176V258Q156 278 30 250z" fill="#d8392b"/>
<path d="M38 173Q156 198 272 185M38 243Q156 269 272 251" fill="none" stroke="#ffd45e" stroke-width="3"/>
<g transform="rotate(2 155 220)"><text x="155" y="214" font-size="${en?24:27}" class="st" text-anchor="middle">${AFIS}</text><text x="155" y="249" font-size="34" fill="#ffd45e" text-anchor="middle">${AYAR.yil}</text></g>
<g fill="#ffd45e"><path d="M78 224l4 8 9 1-7 6 2 9-8-5-8 5 2-9-7-6 9-1z"/><path d="M232 229l4 8 9 1-7 6 2 9-8-5-8 5 2-9-7-6 9-1z"/></g>`));
/* Kardan adam ile sokagin agaci */
sahne.append(parca(`<g transform="translate(1366 530)"><ellipse cx="0" cy="0" rx="30" ry="5" fill="#0002"/>
<path d="M-17 -40l-15 -14m3 3l-8 1m8 -1l1 -8M17 -40l14 -15m-3 3l8 0m-8 0l-1 -8" stroke="#6d3f23" stroke-width="3.5" stroke-linecap="round" fill="none"/>
<circle cy="-21" r="22" class="yb-g"/><circle cx="-2" cy="-23" r="21" class="yb-k"/><circle cy="-55" r="16" class="yb-g"/><circle cx="-1" cy="-56" r="15.500" class="yb-k"/>
<path d="M-15 -45q15 9 30 0l1 7q-16 9 -32 0z" fill="#1fa79a"/><path d="M6 -39l8 -1 3 18 -9 2z" fill="#1fa79a"/><path d="M8 -24l9 -2" stroke="#fff" stroke-width="2.500"/>
<g fill="#231c3d"><circle cx="-6" cy="-60" r="2.200"/><circle cx="5" cy="-60" r="2.200"/><circle cx="-1" cy="-28" r="2.200"/><circle cx="-1" cy="-18" r="2.200"/><rect x="-17" y="-73" width="34" height="5" rx="2.500"/><rect x="-11" y="-92" width="22" height="21" rx="3"/></g><rect x="-11" y="-78" width="22" height="5" fill="#d8392b"/>
<path d="M0 -57l18 4 -18 3z" fill="#ff8a1f"/></g>
<g transform="translate(2352 532)"><ellipse rx="38" ry="5" fill="#0002"/><rect x="-7" y="-18" width="14" height="18" fill="#6d3f23"/>
<g fill="#1c7a4d"><path d="M0 -72L42 -14Q0 -2 -42 -14z"/><path d="M0 -104L34 -48Q0 -38 -34 -48z"/><path d="M0 -132L25 -82Q0 -74 -25 -82z"/></g>
<g class="yb-k"><path d="M0 -132l12 24q-6 7 -12 0q-6 7 -12 0z"/><path d="M-34 -48l9 -15q5 10 11 5q1 9 -6 13q-7 -1 -14 -3zM34 -48l-8 -13q-6 9 -12 5q0 8 7 11q7 -1 13 -3zM-42 -14l10 -14q5 11 13 6q0 9 -7 12q-9 -2 -16 -4zM42 -14l-9 -13q-6 10 -13 6q0 8 7 11q8 -2 15 -4z"/></g>
<path d="M0 -146l4.500 8 9 2-6.500 6.500 1 9-8-4-8 4 1-9-6.500-6.500 9-2z" fill="#ffd45e"/>
<g><circle cx="-10" cy="-88" r="4.500" fill="#ff5a4d"/><circle cx="9" cy="-84" r="4.500" fill="#ffd23f"/><circle cx="-4" cy="-60" r="4.500" fill="#4fb4ff"/><circle cx="14" cy="-64" r="4.500" fill="#ff5a4d"/><circle cx="-14" cy="-30" r="4.500" fill="#ffd23f"/><circle cx="4" cy="-22" r="4.500" fill="#ff5a4d"/><circle cx="20" cy="-34" r="4.500" fill="#4fb4ff"/></g></g>`));

/* Renkli ampuller: ayri katmanda durur, yanip sonerken sokagin geri kalani yeniden cizilmez */
const RENK=['#ff5a4d','#ffd23f','#3fd07f','#4fb4ff','#ff8ad0'];
let sira=0;
function hat(x1,y1,x2,y2,sark){
 const mx=(x1+x2)/2,my=(y1+y2)/2+sark*2,adet=Math.round((x2-x1)/27),grup=['','',''];
 for(let i=1;i<adet;i++){
  const t=i/adet,x=n((1-t)**2*x1+2*t*(1-t)*mx+t*t*x2),y=n((1-t)**2*y1+2*t*(1-t)*my+t*t*y2),r=RENK[sira%5];
  grup[sira++%3]+=`<circle class="yb-h" cx="${x}" cy="${y+9}" r="15" fill="${r}"/><rect x="${x-3}" y="${y-1}" width="6" height="6" rx="1.500" class="ink2"/><ellipse cx="${x}" cy="${y+10}" rx="5.500" ry="7" fill="${r}"/><ellipse cx="${n(x-1.8)}" cy="${y+8}" rx="1.500" ry="2.500" fill="#fff" opacity=".7"/>`;
 }
 return `<path class="yb-tel" d="M${x1} ${y1}Q${n(mx)} ${my} ${x2} ${y2}"/>`+grup.map((g,i)=>`<g class="yb-p${i}">${g}</g>`).join('');
}
const kat=document.createElement('div');kat.className='yb-kat';kat.setAttribute('aria-hidden','true');
kat.innerHTML=`<svg viewBox="0 60 4190 280">${hat(204,294,322,250,8)}${hat(572,232,890,92,30)}<g class="yb-kuzgo">${hat(1208,150,1392,226,22)+hat(1426,226,1936,236,34)}</g>${hat(2140,236,2218,190,4)+hat(2308,190,2618,250,20)+hat(2956,236,3594,214,20)+hat(3774,222,4020,206,16)}</svg>`;
sahne.after(kat);

/* Kuzgo'nun beresi ve atkisi: bere yuzle birlikte doner */
const bere=(ic,k)=>{const d=document.createElement('div');d.className=k;d.innerHTML=`<svg viewBox="0 0 125 203" class="yb-tas">${ic}</svg>`;return d.firstChild};
const BERE='<path d="M23 33C12 14 20 1 36 -5C60 -15 93 -9 92 23Q56 10 23 33z" fill="#d8392b" stroke="#07080f" stroke-width="2.600"/><path d="M40 -4Q31 8 37 24M57 -9Q51 4 55 17M74 -6Q74 5 74 16" stroke="#a9241c" stroke-width="2.600" fill="none"/><path d="M19 30Q54 2 93 19Q97 25 94 32Q56 17 25 43Q18 38 19 30z" fill="#fff6e6" stroke="#07080f" stroke-width="2.600"/><path d="M31 27l4 8M43 20l3 9M56 16l2 9M69 15v9M82 17l-1 9" stroke="#d9cdb8" stroke-width="2.200" fill="none"/><circle cx="27" cy="-3" r="10" fill="#fff6e6" stroke="#07080f" stroke-width="2.600"/><path d="M22 -7l3 3M29 -8l-1 4M32 0l-4 1" stroke="#d9cdb8" stroke-width="2"/>';
const ATKI='<path d="M31 84L23 124L43 128L50 92z" fill="#d8392b" stroke="#07080f" stroke-width="2.600" stroke-linejoin="round"/><path d="M26.500 108l19 4M25 116l19 4" stroke="#fff6e6" stroke-width="4"/><path d="M23 124l-1 7M29 125.500l-1 7M36 127l-1 7M42 128l-1 7" stroke="#d8392b" stroke-width="3" stroke-linecap="round"/><path d="M17 72Q60 92 108 74Q113 82 109 90Q60 109 20 89Q14 81 17 72z" fill="#d8392b" stroke="#07080f" stroke-width="2.600" stroke-linejoin="round"/><path d="M39 81l-4 15M60 84v16M83 82l4 15" stroke="#fff6e6" stroke-width="5"/>';
cadde.querySelector('.layer06 .face')?.append(bere(BERE,''));
cadde.querySelector('.layer06 .face')?.after(bere(ATKI,''));

/* Seyrek kar: iki katman, yalniz yer degistirir; sayfayi yeniden cizdirmez */
if(sokak){const k=document.createElement('div');k.className='yb-yagis';k.setAttribute('aria-hidden','true');k.innerHTML='<i></i><i></i>';sokak.append(k)}

const nokta=l=>l.map(([x,y,r,o])=>`radial-gradient(circle at ${x}px ${y}px,rgba(255,255,255,${o}) ${r}px,transparent ${r+.8}px)`).join(',');
const stil=document.createElement('style');
stil.textContent=`
.yb,.yb *{pointer-events:none}.yb-k{fill:#fff}.yb-g{fill:#b5d5ea}[data-vakit=gece] .yb-k{fill:#eef0ff}[data-vakit=gece] .yb-g{fill:#a9aee0}
.yb-ip,.yb-tel{fill:none;stroke:var(--ink2);stroke-width:3}.ipbayrak,.ipbayrak~path{display:none}
.yb-kat{position:absolute;left:0;top:0;width:100%;aspect-ratio:4190/660;pointer-events:none}.yb-kat svg{position:absolute;left:0;top:6.0606%;width:100%;height:42.4242%;overflow:visible;will-change:transform}
.yb-h{opacity:0}[data-vakit=gece] .yb-h{opacity:.3}.avenue:has(.onerili) .yb-kuzgo{display:none}
.layer06 .yb-tas{overflow:visible}
.yb-yagis{position:absolute;inset:0 0 66px;overflow:hidden;pointer-events:none;z-index:1;display:none;-webkit-mask-image:linear-gradient(transparent,#000 70px);mask-image:linear-gradient(transparent,#000 70px)}.yb-yagis i{position:absolute;inset:-420px -30px 0;opacity:.95}
.yb-yagis i:first-child{background:${nokta([[34,60,1.6,.9],[150,20,1.2,.8],[236,170,1.8,.9],[92,240,1.3,.8],[290,300,1.4,.85],[190,330,1.7,.9]])};background-size:331px 360px}
.yb-yagis i:last-child{background:${nokta([[60,90,2.8,.95],[270,40,2.3,.9],[380,250,3,.95],[160,310,2.5,.9]])};background-size:419px 420px}
@media(prefers-reduced-motion:no-preference){
.sokak:has(.moving) .yb-yagis{display:block}
.yb-yagis i:first-child{animation:yb1 17s linear infinite}.yb-yagis i:last-child{animation:yb2 12s linear infinite}
.moving .yb-p0,.moving .yb-p1,.moving .yb-p2{animation:yb3 3.6s infinite}.moving .yb-p1{animation-delay:-1.2s}.moving .yb-p2{animation-delay:-2.4s}
.sokak:has(.moving.hold) .yb-yagis i,.moving.hold :is(.yb-p0,.yb-p1,.yb-p2){animation-play-state:paused}
@keyframes yb1{to{transform:translate3d(0,360px,0)}}
@keyframes yb2{25%{transform:translate3d(9px,105px,0)}50%{transform:translate3d(0,210px,0)}75%{transform:translate3d(-9px,315px,0)}to{transform:translate3d(0,420px,0)}}
@keyframes yb3{0%,45%{opacity:1;animation-timing-function:steps(4)}55%,85%{opacity:.45;animation-timing-function:steps(4)}95%,to{opacity:1}}
}`;
document.head.append(stil);
})();
