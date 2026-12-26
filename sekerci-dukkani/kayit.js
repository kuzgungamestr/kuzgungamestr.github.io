(function(root){'use strict';
const KEY='kuzgun-sekerci-dukkani-v1',T=30;
const dayOk=d=>typeof d==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(d)&&Number.isFinite(Date.parse(d+'T12:00:00Z'))&&new Date(d+'T12:00:00Z').toISOString().slice(0,10)===d;
const int=(x,max=999999)=>Number.isSafeInteger(x)&&x>=0&&x<=max?x:0;
const blank=()=>({best:0,levels:{},days:{},rounds:0});
function clean(x){const r=blank();if(!x||typeof x!=='object')return r;r.best=int(x.best);r.rounds=int(x.rounds,1e6);for(const [k,v] of Object.entries(x.levels||{})){let id=+k;if(id>=1&&id<=T&&Number.isInteger(id)&&v&&typeof v==='object')r.levels[id]={score:int(v.score),stars:int(v.stars,3),moves:int(v.moves,200)}}for(const [k,v] of Object.entries(x.days||{}))if(dayOk(k)&&v&&typeof v==='object')r.days[k]={score:int(v.score),stars:int(v.stars,3),win:v.win===true};return r}
function load(s){try{return clean(JSON.parse(s.getItem(KEY)||'null'))}catch{return blank()}}
function save(s,r){try{s.setItem(KEY,JSON.stringify(clean(r)));return true}catch{return false}}
function next(r){for(let i=1;i<=T;i++)if(!(r.levels[i]?.stars>0))return i;return T}
function stars(s){return s.status==='win'?1+(s.moves>=3?1:0)+(s.moves>=7?1:0):0}
function finish(r,s,mode,day){r=clean(r);r.rounds++;r.best=Math.max(r.best,s.score);const st=stars(s);if(mode==='level'&&s.status==='win'){let old=r.levels[s.level]||{score:0,stars:0,moves:0};r.levels[s.level]={score:Math.max(old.score,s.score),stars:Math.max(old.stars,st),moves:Math.max(old.moves,s.moves)}}if(mode==='daily'&&dayOk(day)&&!Object.hasOwn(r.days,day))r.days[day]={score:s.score,stars:st,win:s.status==='win'};return r}
function hash(str){let h=2166136261;for(const c of str)h=Math.imul(h^c.charCodeAt(0),16777619);return h>>>0}
function daily(day,L){const n=hash('sekerci-'+day),l=L[n%L.length];return {...l,seed:l.seed,day}}
function day(){return new Intl.DateTimeFormat('en-CA',{timeZone:'Europe/Istanbul',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date())}
function challenge(level,score,day=''){return '#sekerci='+[level.id,level.seed>>>0,int(score),day||'bolum'].join('.')}
function parse(h,L){const m=String(h||'').match(/^#sekerci=(\d{1,2})\.(\d{1,10})\.(\d{1,6})\.(bolum|\d{4}-\d{2}-\d{2})$/);if(!m)return null;const l=L[+m[1]-1];if(!l||+m[2]!==l.seed||m[4]!=='bolum'&&!dayOk(m[4]))return null;return {level:l,score:+m[3],day:m[4]==='bolum'?'':m[4]}}
root.SekerKayit={KEY,blank,clean,load,save,next,stars,finish,hash,daily,day,challenge,parse};if(typeof module!=='undefined')module.exports=root.SekerKayit;
})(typeof window==='undefined'?globalThis:window);
