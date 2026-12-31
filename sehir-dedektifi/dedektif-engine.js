/* Independent scene-first detective rules. Legacy six-question game stays intact. */
(function(root){
'use strict';
const node=typeof module==='object',heritage=node?require('./data.js'):root.CityCases,food=node?require('./food-data.js'):root.FoodCases,names=node?require('./iller-adlari.js'):root.SehirIlAdlari,coordinates=node?require('./koordinatlar.js'):root.SehirKoordinatlar;
const KEY='kuzgun-sehir-dedektif-v3',FIRST='d20261226',TYPES=['stone','plate','ticket','photo'];
const normalize=s=>String(s||'').toLocaleLowerCase('tr-TR').replace(/ı/g,'i').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]/g,'');
const codeFor=s=>names.findIndex(n=>normalize(n)===normalize(s))+1;
const districts=new Map();
for(const [type,rows] of [['miras',heritage],['lezzet',food]])for(const row of rows){
 const code=codeFor(row.city);if(!code)throw Error('Province missing: '+row.city);
 if(!districts.has(code))districts.set(code,{code,city:names[code-1],sources:[]});
 districts.get(code).sources.push({...row,type});
}
const codes=[...districts.keys()].sort((a,b)=>a-b);
const known=[6,34,35,16,7,27,63,42,61,20,50,17,26,1,21,65,31,22,38,53,9].filter(n=>districts.has(n));
if(known.length!==21)throw Error('First week pool');
const dateFmt=new Intl.DateTimeFormat('sv-SE',{year:'numeric',month:'2-digit',day:'2-digit',timeZone:'Europe/Istanbul'});
function day(date=new Date()){return 'd'+dateFmt.format(date).replace(/-/g,'')}
function parseDay(seed){if(typeof seed!=='string'||!/^d20\d{6}$/.test(seed))return null;const t=Date.parse(seed.slice(1,5)+'-'+seed.slice(5,7)+'-'+seed.slice(7,9)+'T00:00:00Z');return Number.isFinite(t)&&new Date(t).toISOString().slice(0,10).replace(/-/g,'')===seed.slice(1)?t:null;}
const validSeed=s=>parseDay(s)!==null||typeof s==='string'&&/^r[0-9a-f]{8}$/.test(s);
function random(seed){let h=2166136261;for(const c of seed){h^=c.charCodeAt(0);h=Math.imul(h,16777619)}let n=h>>>0||1;return()=>{n^=n<<13;n^=n>>>17;n^=n<<5;return (n>>>0)/4294967296}}
function shuffle(items,r){const a=[...items];for(let i=a.length-1;i>0;i--){let j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
function fresh(){let a=new Uint32Array(1);root.crypto.getRandomValues(a);return 'r'+a[0].toString(16).padStart(8,'0')}
function select(seed){
 if(!validSeed(seed))throw Error('Invalid seed');
 const t=parseDay(seed),offset=t===null?-1:Math.floor((t-parseDay(FIRST))/86400000);
 return offset>=0&&offset<7?shuffle(known,random('first-week-v3')).slice(offset*3,offset*3+3):shuffle(codes,random('cities-v3:'+seed)).slice(0,3);
}
function buildObjects(code,r){
 const d=districts.get(code);if(!d)throw Error('Unknown city');
 const primary=d.sources[Math.floor(r()*d.sources.length)],firstType=primary.type==='lezzet'?'plate':'stone',kinds=[firstType,...shuffle(TYPES.filter(t=>t!==firstType),r)];
 const rows=[{row:primary,clue:primary.clues[2]},{row:primary,clue:primary.clues[0]},{row:primary,clue:primary.clues[1]}];
 if(d.sources.length>1){const alt=d.sources.find(s=>s!==primary);rows[1]={row:alt,clue:alt.clues[2]}}
 const other=shuffle(codes.filter(n=>n!==code),r)[0],fd=districts.get(other),fr=fd.sources[Math.floor(r()*fd.sources.length)];
 let clues=[rows[0],...shuffle(rows.slice(1).concat({row:fr,clue:fr.clues[2],fake:true}),r)];
 return clues.map((v,i)=>({index:i,code:v.fake?other:code,fake:!!v.fake,type:kinds[i],text:v.clue,source:v.row.source,sourceLabel:v.row.sourceLabel||'UNESCO'}));
}
function landmark(code,objects){
 const special={27:'baklava',7:'piyaz',63:'pillars',34:'mosque',22:'mosque',35:'library',17:'horse',6:'mound',50:'chimney',20:'terrace',61:'mountain',65:'mountain',42:'mound',9:'fig',53:'tea',1:'food',21:'walls',47:'walls',2:'statues'};if(special[code])return special[code];
 if([78,16,26].includes(code))return 'house';
 if([2,20,50,61,65,36].includes(code))return 'mountain';
 if(objects[0].type==='plate')return 'food';
 return 'heritage'
}
function deck(seed){const r=random('parcel-v3:'+seed);return select(seed).map(code=>{const objects=buildObjects(code,r);return {code,objects,landmark:landmark(code,objects),fact:districts.get(code).sources[0].fact}})}
const rad=x=>x*Math.PI/180;
function distance(from,to){
 if(!Number.isInteger(from)||!Number.isInteger(to)||!coordinates[from-1]||!coordinates[to-1])return null;
 const [la,lo]=coordinates[from-1].map(rad),[lb,lp]=coordinates[to-1].map(rad),dl=lp-lo,dlat=lb-la;
 const a=Math.sin(dlat/2)**2+Math.cos(la)*Math.cos(lb)*Math.sin(dl/2)**2;
 const km=Math.round(6371.009*2*Math.asin(Math.min(1,Math.sqrt(a))));
 const azimuth=(Math.atan2(Math.sin(dl)*Math.cos(lb),Math.cos(la)*Math.sin(lb)-Math.sin(la)*Math.cos(lb)*Math.cos(dl))*180/Math.PI+360)%360;
 return {km,direction:['kuzeyde','kuzeydoğuda','doğuda','güneydoğuda','güneyde','güneybatıda','batıda','kuzeybatıda'][Math.round(azimuth/45)%8],azimuth}
}
function create(round){return {round,open:[true,false,false,false],pins:[],correct:false,fake:null,base:100}}
function reveal(s,i){if(s.correct||!Number.isInteger(i)||i<0||i>3||s.open[i])return false;s.open[i]=true;s.base=Math.max(10,s.base-20);return true}
function guess(s,code){
 if(s.correct||!Number.isInteger(code)||code<1||code>81||s.pins.includes(code))return null;
 s.pins.push(code);if(code===s.round.code){s.correct=true;s.open.fill(true);return {correct:true,score:s.base}}
 s.base=Math.max(10,s.base-15);return {correct:false,score:s.base,...distance(code,s.round.code)}
}
function suspect(s,i){if(!s.correct||s.fake!==null||!Number.isInteger(i)||i<0||i>3)return null;s.fake=i;return {correct:s.round.objects[i].fake,score:points(s),actual:s.round.objects.findIndex(x=>x.fake)}}
function points(s){return s.correct?s.base+(s.fake!==null&&s.round.objects[s.fake]?.fake?30:0):0}
function hardDeck(seed){const rounds=deck(seed);const r=random('baggage:'+seed);return {codes:rounds.map(x=>x.code),objects:shuffle(rounds.flatMap(q=>q.objects.filter(o=>!o.fake).slice(0,2)),r).map((o,i)=>({...o,index:i}))}}
function hardCheck(puzzle,assignments){
 if(!Array.isArray(assignments)||assignments.length!==6||assignments.some(n=>!puzzle.codes.includes(n))||puzzle.codes.some(n=>assignments.filter(x=>x===n).length!==2))return {complete:false,correct:false};
 return {complete:true,correct:assignments.every((n,i)=>n===puzzle.objects[i].code)}
}
function read(storage){try{let s=JSON.parse(storage.getItem(KEY));return {daily:s?.daily&&typeof s.daily==='object'?s.daily:{},captured:Array.isArray(s?.captured)?[...new Set(s.captured.filter(n=>codes.includes(n)))]:[],hard:s?.hard&&typeof s.hard==='object'?s.hard:{}}}catch{return {daily:{},captured:[],hard:{}}}}
function record(storage,{seed,mode,rounds}){
 if(!validSeed(seed)||rounds.length!==3||!rounds.every(s=>s.correct&&s.fake!==null)||!rounds.every((s,i)=>s.round.code===deck(seed)[i].code))return null;
 const s=read(storage),score=rounds.reduce((a,b)=>a+points(b),0);let first=false;
 if(mode==='daily'&&parseDay(seed)!==null&&!Object.hasOwn(s.daily,seed)){s.daily[seed]=score;first=true}
 s.captured=[...new Set([...s.captured,...rounds.map(r=>r.round.code)])];try{storage.setItem(KEY,JSON.stringify(s))}catch{}
 return {score,first,daily:s.daily[seed]??null,captured:s.captured}
}
const api={KEY,FIRST,names,codes,districts,day,validSeed,fresh,select,deck,distance,create,reveal,guess,suspect,points,hardDeck,hardCheck,read,record};
if(node)module.exports=api;else root.Dedektif=api;
})(globalThis);
