'use strict';
// Server-only candidate. Never accept a score, puzzle, seed, seat, or state
// from the client as authoritative. The caller supplies a trusted run/room.
const R=require('../../kelime-bulmaca/rota-v3.js');
const M=require('../../mangala-oyna/engine.js');
const own=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);
function fail(msg){throw new Error(msg)}
function shape(o,keys){if(!o||typeof o!=='object'||Array.isArray(o)||Object.keys(o).some(k=>!keys.includes(k)))fail('invalid action')}
function str(v,max=32){if(typeof v!=='string'||!v.length||v.length>max)fail('invalid string');return v}
function boundedInt(n,min,max){if(!Number.isSafeInteger(n)||n<min||n>max)fail('invalid integer');return n}
function verifyWord({puzzle,seed,hard=false},actions){
 if(!Array.isArray(actions)||actions.length<1||actions.length>600)fail('invalid log length');
 if(!puzzle||!Array.isArray(puzzle.entries)||puzzle.entries.length!==6||typeof seed!=='string')fail('invalid trusted run');
 const s=R.initial(puzzle,{seed,hard,steal:true});
 for(const a of actions){
  if(R.status(s)!=='playing')fail('action after result');
  shape(a,['type','id','key','letter','slot']);let ok;
  switch(a.type){
   case 'select':shape(a,['type','id','key']);ok=R.setActive(puzzle,s,str(a.id),own(a,'key')?str(a.key):null);break;
   case 'letter':shape(a,['type','letter']);ok=R.physical(puzzle,s,str(a.letter,2));break;
   case 'tile':shape(a,['type','slot']);if(hard)fail('not hard mode input');ok=R.take(puzzle,s,boundedInt(a.slot,0,7));break;
   case 'erase':shape(a,['type','key']);ok=R.remove(puzzle,s,own(a,'key')?str(a.key):null);break;
   case 'recover':shape(a,['type']);ok=R.recover(puzzle,s);break;
   case 'ask':shape(a,['type']);ok=R.ask(puzzle,s);if(ok)R.setActive(puzzle,s,s.active,ok.key);break;
   case 'check':shape(a,['type']);ok=R.check(puzzle,s);if(ok.type==='ignored')ok=null;else if(ok.type==='correct')R.next(puzzle,s);break;
   default:fail('unknown action')
  }
  if(!ok)fail('illegal action')
 }
 if(R.status(s)==='playing')fail('incomplete run');
 return {score:R.score(s),status:R.status(s),solved:s.solved.length,errors:s.mistakes,hard};
}
function playMangala(room,memberId,action){
 shape(action,['version','well']);boundedInt(action.version,0,1e6);boundedInt(action.well,0,13);
 if(!room||!Array.isArray(room.members)||room.members.length!==2||!room.members.every(x=>typeof x==='string'&&x.length)||new Set(room.members).size!==2||!M.valid(room.state)||!Number.isSafeInteger(room.version)||room.version!==room.state.moves)fail('invalid trusted room');
 const seat=room.members.indexOf(memberId);if(seat<0)fail('not a member');
 if(action.version!==room.version)fail('stale revision');
 if(room.state.done||room.state.turn!==seat)fail('not your turn');
 const move=M.move(room.state,action.well);if(!move||!M.valid(move.state))fail('illegal move');
 return {...room,version:room.version+1,state:move.state};
}
module.exports={verifyWord,playMangala};
