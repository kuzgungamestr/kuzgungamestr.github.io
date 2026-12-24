/* Original practice racks. The same Okey engine determines every legal answer. */
(function(root,factory){const api=factory(typeof module==='object'?require('./engine.js'):root.Okey);if(typeof module==='object')module.exports=api;else root.OkeyPuzzles=api})(typeof globalThis==='object'?globalThis:this,O=>{
'use strict';
const T=(c,n,copy=0)=>(c*13+n-1)*2+copy,R=(c,...ns)=>ns.map(n=>T(c,n)),set=(n,...colors)=>colors.map(c=>T(c,n));
const pair=(c,n)=>[T(c,n),T(c,n,1)];
const bank=[
 {title:'Perleri birleştir',indicator:T(0,4),hand:[...R(1,12,13,1),...R(2,2,3,4,5),...R(3,7,8,9,10),...set(8,0,1,2),T(0,11)],hint:'Üçlü ve dörtlü serileri koru. Aynı sayının üç farklı rengini birlikte düşün.'},
 {title:'Dört renk',indicator:T(1,6),hand:[...set(9,0,1,2,3),...R(0,1,2,3,4),...R(2,5,6,7),...R(3,10,11,12),T(2,13)],hint:'Dört renkli dokuzlular geçerli bir per. Okeyi sıradan taşla karıştırma.'},
 {title:'Yedi çift',indicator:T(0,4),hand:[...pair(1,1),...pair(1,4),...pair(2,2),...pair(2,8),...pair(3,5),...pair(3,11),...pair(0,13),T(0,2)],goal:'pairs',hint:'Aynı renk ve sayıdan iki taş bir çifttir. Farklı renklerdeki eşit sayılar çift sayılmaz.'},
 {title:'Sahte okey',indicator:T(0,4),hand:[T(0,3),T(0,4,1),104,...R(1,5,6,7,8),...R(2,9,10,11,12),...set(11,0,1,3),T(3,5)],hint:'Sahte okey yalnız kırmızı 5 sayılır. Kırmızı 3–4–5 serisini düşün.'},
 {title:'Gerçek joker',indicator:T(0,4),hand:[...R(1,12,1),T(0,5),...R(2,2,3,4,5),...R(3,7,8,9,10),...set(8,0,1,2),T(2,13)],hint:'Kırmızı 5 gerçek okey; siyah 12–13–1 serisindeki boşluğu kapatabilir.'},
 {title:'On üçten sonra bir',indicator:T(2,13),hand:[...R(0,12,13,1),...R(1,2,3,4,5),...R(3,8,9,10,11),...set(7,0,1,2),T(2,10)],hint:'Aynı renk 12–13–1 geçerlidir. 13–1–2 ise geçerli değildir.'},
 {title:'Renk ve sayı',indicator:T(3,11),hand:[...R(0,5,6,7,8),...R(1,9,10,11),...R(2,1,2,3),...set(4,0,1,2,3),T(3,6)],hint:'Dörtlü aynı sayı, üçlü seri ve renkleri birbirinden ayrı değerlendir.'},
 {title:'Jokerli çiftler',indicator:T(1,9),hand:[T(0,1),T(1,10),...pair(0,7),...pair(1,3),...pair(2,4),...pair(2,11),...pair(3,6),...pair(3,13),T(2,9)],goal:'pairs',hint:'Gerçek okey tek kalan bir taşın ikinci eşi olabilir.'},
 {title:'Bitiş taşı',indicator:T(3,6),hand:[...R(0,1,2,3,4),...R(1,7,8,9),...R(2,10,11,12),T(0,3,1),...set(3,1,2,3),T(0,13)],hint:'Elin tamamı geçerli perlere bölünebilir. Fazla taşı ararken bir perin içindeki taşı çıkarma.'},
 {title:'Okey atarak bit',indicator:T(2,8),hand:[...R(0,6,7,8,9),...R(1,1,2,3),...R(3,10,11,12),...set(5,0,1,2,3),T(2,9)],goal:'joker',hint:'Diğer 14 taş zaten geçerli. Bu görev özellikle gerçek okeyi atarak bitişi istiyor.'},
 {title:'İki uzun seri',indicator:T(1,1),hand:[...R(0,2,3,4,5,6),...R(2,7,8,9,10,11),...set(12,0,1,2,3),T(3,3)],hint:'Perler üçle sınırlı değildir; beş taşlık ardışık seriler de geçerli.'},
 {title:'Son bir taş',indicator:T(3,13),hand:[...R(0,3,4,5,6),...R(1,5,6,7,8),...R(2,10,11,12),...set(2,0,1,3),T(2,4)],hint:'Üç farklı renkteki ikililer bir per oluşturur. Sarı 1 gerçek okey olur.'}
];
const modulo=(n,d)=>(n%d+d)%d;
const day=(date=new Date())=>{const d=new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/Istanbul',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(date);const p=Object.fromEntries(d.map(x=>[x.type,x.value]));return p.year+'-'+p.month+'-'+p.day};
const dailyId=(d=day())=>modulo(Math.floor((Date.parse(d+'T00:00:00Z')-Date.parse('2026-12-24T00:00:00Z'))/86400000),bank.length);
function solve(p,id){
 if(!p.hand.includes(id))return null;
 if(p.goal==='joker'&&O.real(id,p.indicator)!==-1)return null;
 const fin=O.win(p.hand.filter(x=>x!==id),p.indicator);
 return fin&&(!p.goal||p.goal==='joker'||fin.kind===p.goal)?fin:null
}
function solutions(p){return p.hand.filter(id=>solve(p,id))}
function shuffled(p,i){let ns=p.hand.slice(),seed=(i+1)*92821;for(let j=ns.length-1;j>0;j--){seed=(Math.imul(seed,1664525)+1013904223)>>>0;const k=seed%(j+1);[ns[j],ns[k]]=[ns[k],ns[j]]}return ns}
function stars(s){return s.solved==null?0:Math.max(1,3-s.wrong.length-(s.hint?1:0))}
function sanitize(p,s){const wrong=Array.isArray(s?.wrong)?[...new Set(s.wrong.filter(x=>Number.isInteger(x)&&p.hand.includes(x)&&!solve(p,x)))].slice(0,3):[];return {wrong,hint:s?.hint===true,solved:wrong.length<3&&Number.isInteger(s?.solved)&&solve(p,s.solved)?s.solved:null}}
const ended=s=>s.solved!==null||s.wrong.length>=3;
function target(rawId,rawStars){
 if(typeof rawId!=='string'||!/^(0|[1-9][0-9]?)$/.test(rawId)||+rawId>=bank.length||typeof rawStars!=='string'||!/^[0-3]$/.test(rawStars))return null;
 return {id:+rawId,stars:+rawStars}
}
return {bank,day,dailyId,solve,solutions,shuffled,stars,sanitize,ended,target};
});
