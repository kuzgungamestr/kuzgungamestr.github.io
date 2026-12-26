(function(root,factory){const v=factory();if(typeof module==='object')module.exports=v;else root.SalkimKayit=v})(globalThis,function(){
'use strict';
const KEY='kuzgun-salkim-sacak-v1';
const names=['Hacer teyzenin rafı','İsmail amcanın rafı','Zeynep’in rafı','Cemal ustanın rafı','Fatoş’un rafı','Mahalle bakkalının rafı','Suna’nın rafı','Çınar’ın rafı'];
const validDay=d=>typeof d==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(d)&&Number.isFinite(Date.parse(d+'T12:00:00Z'))&&new Date(d+'T12:00:00Z').toISOString().slice(0,10)===d;
const int=(n,cap=999999)=>Number.isSafeInteger(n)&&n>=0&&n<=cap?n:0;
const blank=()=>({best:0,bestBunch:0,days:{},jars:[],rounds:0});
function clean(x){const r=blank();if(!x||typeof x!=='object')return r;r.best=int(x.best);r.bestBunch=int(x.bestBunch,180);r.rounds=int(x.rounds,100000);
 for(const [d,o] of Object.entries(x.days&&typeof x.days==='object'?x.days:{})){if(validDay(d)&&o&&typeof o==='object')r.days[d]={score:int(o.score),shots:int(o.shots,1000),bunch:int(o.bunch,180),win:o.win===true}}
 r.jars=Array.from(new Set((Array.isArray(x.jars)?x.jars:[]).filter(validDay))).sort();return r}
function load(store){try{return clean(JSON.parse(store.getItem(KEY)||'null'))}catch{return blank()}}
function save(store,r){try{store.setItem(KEY,JSON.stringify(clean(r)));return true}catch{return false}}
function finish(r,s,mode){r=clean(r);r.best=Math.max(r.best,int(s.score));r.bestBunch=Math.max(r.bestBunch,int(s.bestDrop,180));r.rounds++;
 if(mode==='daily'&&validDay(s.day)){if(!Object.hasOwn(r.days,s.day))r.days[s.day]={score:int(s.score),shots:int(s.shots,1000),bunch:int(s.bestDrop,180),win:!!s.win};if(s.score>0&&!r.jars.includes(s.day))r.jars.push(s.day);r.jars.sort()}return r}
function past(today,count=30){if(!validDay(today))return [];let d=new Date(today+'T12:00:00Z');return Array.from({length:count},(_,i)=>{const x=new Date(d);x.setUTCDate(x.getUTCDate()-i-1);return x.toISOString().slice(0,10)})}
const challenge=(seed,level,score,day)=>'#salkim='+[seed>>>0,level,int(score),day].join('.');
function parse(h){const m=String(h||'').match(/^#salkim=(\d{1,10})\.(\d{1,2})\.(\d{1,6})\.(\d{4}-\d{2}-\d{2})$/);if(!m)return null;let seed=+m[1],level=+m[2],score=+m[3];if(seed>4294967295||level<1||level>12||!validDay(m[4]))return null;return {seed,level,score,day:m[4]}}
function daily(day,hash){let seed=hash('salkim-'+day);return {seed,day,level:1+seed%6}}
return {KEY,names,validDay,blank,clean,load,save,finish,past,challenge,parse,daily};
});
