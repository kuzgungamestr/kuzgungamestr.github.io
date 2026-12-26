(function(root,factory){const v=factory();if(typeof module==='object')module.exports=v;else root.KediKayit=v})(globalThis,function(){
'use strict';
const KEY='kuzgun-kedi-kuyrugu-v1',blank=()=>({best:0,days:{},album:[],totalTrips:0,totalCats:0});
function clean(v){const s=blank();if(!v||typeof v!=='object')return s;for(const k of ['best','totalTrips','totalCats'])if(Number.isSafeInteger(v[k])&&v[k]>=0)s[k]=v[k];for(const [day,n] of Object.entries(v.days||{}))if(/^\d{4}-\d{2}-\d{2}$/.test(day)&&Number.isSafeInteger(n)&&n>=0)s.days[day]=n;s.album=Array.from(new Set((Array.isArray(v.album)?v.album:[]).filter(x=>Number.isInteger(x)&&x>=0&&x<24)));return s}
function load(storage){try{return clean(JSON.parse(storage.getItem(KEY)||'null'))}catch{return blank()}}
function save(storage,s){try{storage.setItem(KEY,JSON.stringify(clean(s)));return true}catch{return false}}
function finish(record,session,mode){let r=clean(record);r.best=Math.max(r.best,session.score);r.totalTrips+=session.trips;r.totalCats+=session.savedCats;r.album=[...new Set([...r.album,...(mode==='daily'?session.specials:[])])];if(mode==='daily'&&!Object.hasOwn(r.days,session.day))r.days[session.day]=session.score;return r}
function challenge(seed,score,day){return '#kedi='+[seed>>>0,score,day].join('.')}
function parse(h){let m=String(h||'').match(/^#kedi=(\d{1,10})\.(\d{1,5})\.(\d{4}-\d{2}-\d{2})$/);if(!m)return null;let seed=Number(m[1]),score=Number(m[2]);if(seed>4294967295||score>1936||!Number.isFinite(Date.parse(m[3])))return null;return {seed,score,day:m[3]}}
return {KEY,blank,clean,load,save,finish,challenge,parse}
});
