(function(root,f){const api=f();if(typeof module==='object')module.exports=api;else root.SarnicControls=api})(typeof globalThis!=='undefined'?globalThis:this,()=>{
'use strict';
// Collect input transitions between the 120 Hz engine steps; never change
// the engine's jump, collision, speed, time or scoring rules.
const acts=['left','right','jump'];
function create(){
 const held=new Map(),pending=new Map(),rearm=[false,false],last=[false,false];
 function hasJump(role){return [...held.values()].some(x=>x.role===role&&x.act==='jump')}
 function set(id,role,act){
  if((role!==0&&role!==1)||!acts.includes(act))return release(id,true);
  const old=held.get(id);if(old?.role===role&&old.act===act)return;
  held.delete(id);pending.delete(id);if(act==='jump'&&!hasJump(role)&&last[role])rearm[role]=true;
  const value={role,act};held.set(id,value);pending.set(id,value);
 }
 function release(id,cancel=false){held.delete(id);if(cancel)pending.delete(id)}
 function read(includePending=false){const result=[{},{ }];for(const {role,act} of held.values())result[role][act]=true;
  if(includePending)for(const {role,act} of pending.values())result[role][act]=true;return result}
 function sample(){
  const result=read(true),keep=new Map();
  for(let role=0;role<2;role++){
   if(rearm[role]&&result[role].jump&&last[role]){
    result[role].jump=false;for(const [id,x] of pending)if(x.role===role&&x.act==='jump')keep.set(id,x)
   }
   rearm[role]=false;last[role]=!!result[role].jump
  }
  pending.clear();for(const [id,x] of keep)pending.set(id,x);
  return result
 }
 function clear(){held.clear();pending.clear();last.fill(false);rearm.fill(false)}
 return {set,release,read,sample,clear}
}
const priority={land:1,jump:2,plate:3,collect:5,switch:5,timer:5,fall:6,win:7};
const sounds={land:'land',jump:'jump',plate:'plate',collect:'pickup',switch:'gate',timer:'gate',fall:'fall',win:'win'};
const duration={land:.331,jump:.51,plate:.344,collect:.407,switch:.36,timer:.36,fall:.405,win:.332};
function cue(events,now,previous){
 const event=events.reduce((best,x)=>(priority[x]||0)>(priority[best]||0)?x:best,'');
 if(!event)return null;
 // Do not let a footstep or another jump interrupt a seal/lock/fall.
 // High-priority new actions can still take over immediately.
 if(previous&&now<previous.until&&priority[event]<priority[previous.event])return null;
 return {event,sound:sounds[event],until:now+duration[event]}
}
return {create,cue};
});
