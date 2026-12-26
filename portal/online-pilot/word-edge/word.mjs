import E from './engine.mjs';
import R from './rota.mjs';
const shape=(o,keys)=>o&&typeof o==='object'&&!Array.isArray(o)&&Object.keys(o).length===keys.length&&keys.every(k=>Object.hasOwn(o,k));
const key=k=>typeof k==='string'&&/^\d{1,2},\d{1,2}$/.test(k);
const letter=c=>typeof c==='string'&&[...c].length===1&&R.ALPHABET.includes(E.normalize(c));
export function validPuzzle(p){
 try{
  if(!p||!Number.isInteger(p.id)||typeof p.theme!=='string'||p.theme.length>60||!Number.isInteger(p.w)||!Number.isInteger(p.h)||p.w<3||p.h<3||p.w>12||p.h>12||!Array.isArray(p.entries)||p.entries.length!==6)return false;
  if(new Set(p.entries.map(e=>e.id)).size!==6||new Set(p.entries.map(e=>e.answer)).size!==6)return false;
  for(const e of p.entries){
   if(!/^[1-6][DY]$/.test(e.id)||!Number.isInteger(e.num)||!Number.isInteger(e.x)||!Number.isInteger(e.y)||!['across','down'].includes(e.dir)||typeof e.answer!=='string'||e.answer.length<3||e.answer.length>10||![...e.answer].every(c=>R.ALPHABET.includes(c))||typeof e.clue!=='string'||e.clue.length<10||e.clue.length>100||E.normalize(e.clue).includes(e.answer))return false;
   if(E.positions(e).some(x=>x.x<0||x.y<0||x.x>=p.w||x.y>=p.h))return false;
  }
  const cells=E.cells(p);if([...cells.values()].some(c=>c.entries.length>2))return false;
  const seen=new Set([p.entries[0].id]);for(let i=0;i<6;i++)for(const c of cells.values())if(c.entries.some(id=>seen.has(id)))for(const id of c.entries)seen.add(id);
  return seen.size===6;
 }catch{return false}
}
export function fresh(p,mode,seed){
 if(!validPuzzle(p)||!['normal','hard'].includes(mode)||typeof seed!=='string'||seed.length<16)throw Error('invalid trusted challenge');
 const s=R.initial(p,{hard:mode==='hard',seed,steal:true});
 R.bank(p,s);return s;
}
// Return only the information that the player is supposed to see.
// Never serialize internal state, positional bank IDs, decoy flags, seeds,
// answers (apart from already revealed cells), truth flags or pending tiles.
export function view(p,s){
 const rack=s.hard?R.Q:R.bank(p,s).map(t=>t?.letter??null);
 const e=p.entries.find(x=>x.id===s.active), asked=s.asked.at(-1);
 return {puzzle:{w:p.w,h:p.h,theme:p.theme,entries:p.entries.map(x=>({id:x.id,num:x.num,x:x.x,y:x.y,dir:x.dir,length:x.answer.length}))},
  active:s.active,clue:e.clue,solved:[...s.solved],letters:R.letters(p,s),typed:{...s.typed},cursor:R.cursor(p,s),
  stolen:R.blockedKey(s,s.active),rack,hard:s.hard,usedAsk:s.usedAsk,
  hint:asked?{letter:asked.letter,sure:asked.sure}:null,
  score:R.score(s),mistakes:s.mistakes,attempts:{...s.attempts},status:R.status(s)};
}
export function step(p,s,a){
 if(R.status(s)!=='playing'||!a||typeof a.type!=='string')return null;
 let r=null,placed=null;
 switch(a.type){
  case 'tile':if(shape(a,['type','slot'])&&!s.hard&&Number.isInteger(a.slot)&&a.slot>=0&&a.slot<8)r=R.take(p,s,a.slot);if(r)placed={key:r.key,letter:r.letter};break;
  case 'letter':if(shape(a,['type','letter'])&&s.hard&&letter(a.letter))r=R.physical(p,s,a.letter);if(r)placed={key:r.key,letter:r.letter};break;
  case 'select':if(shape(a,['type','key'])&&key(a.key)&&R.open(p,s).some(x=>x.key===a.key)&&!s.typed[a.key])r=R.setActive(p,s,s.active,a.key);break;
  case 'erase':if(shape(a,['type'])||(shape(a,['type','key'])&&key(a.key)&&s.typed[a.key]&&R.open(p,s).some(x=>x.key===a.key)))r=R.remove(p,s,a.key);break;
  case 'recover':if(shape(a,['type']))r=R.recover(p,s);if(r)placed={key:r.key,letter:r.letter};break;
  case 'ask':if(shape(a,['type'])){r=R.ask(p,s);if(r)R.setActive(p,s,s.active,r.key)}break;
 }
 if(!r)return null;
 let event={type:a.type};
 if(placed)event.placed=placed;
 if(a.type==='erase')event.removed={key:r.key,letter:r.letter};
 if(a.type==='ask')event.hint={letter:r.letter,sure:r.sure};
 if(R.ready(p,s)){
  const q=R.check(p,s);event.outcome=q.type;
  if(q.type==='wrong'||q.type==='lost')event.dropped=q.dropped;
  else if(q.type==='correct'||q.type==='won'){
   event.route=q.positions.map(x=>({key:x.key,c:x.c}));event.id=q.id;event.bonus=q.bonus;event.stolen=q.stolen;
   if(q.type==='correct')R.next(p,s);
  }
 }
 R.bank(p,s);return {state:s,event};
}
