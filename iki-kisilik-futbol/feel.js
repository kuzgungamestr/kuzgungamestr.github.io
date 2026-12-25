/* Input latching and audiovisual feedback only; game physics remains in MATCH. */
(function(root,f){const api=f();if(typeof module==='object')module.exports=api;else root.MatchFeel=api})(typeof globalThis!=='undefined'?globalThis:this,()=>{
'use strict';
const keymap=[['KeyA','KeyD','KeyW','KeyS'],['ArrowLeft','ArrowRight','ArrowUp','ArrowDown']];
function create(w,h,mid){
 const held=new Map(),pending=new Map(),keys=new Set(),taps=new Set();
 const inside=p=>p&&Number.isFinite(p.x)&&Number.isFinite(p.y)&&p.x>=0&&p.y>=0&&p.x<=w&&p.y<=h;
 function begin(id,p,mode){if(!inside(p))return false;const side=p.y<mid?0:1;if(mode==='solo'&&side===0||[...held.values()].some(v=>v.side===side))return false;pending.delete(side);held.set(id,{side,p});pending.set(side,p);return true}
 function move(id,p){const v=held.get(id);if(!v)return false;v.p=inside(p)?p:null;if(v.p)pending.set(v.side,v.p);else pending.delete(v.side);return true}
 function end(id,cancel=false){const v=held.get(id);if(!v)return false;held.delete(id);if(cancel)pending.delete(v.side);return true}
 function key(code,down,repeat=false){if(!keymap.flat().includes(code))return false;if(down){if(!repeat&&!keys.has(code)){keys.add(code);taps.add(code)}}else keys.delete(code);return true}
 function targets(players,mode,consume=true){
  const out=[null,null];for(let i=0;i<2;i++){if(mode==='solo'&&i===0)continue;const k=keymap[i],on=code=>keys.has(code)||(consume&&taps.has(code)),dx=Number(on(k[1]))-Number(on(k[0])),dy=Number(on(k[3]))-Number(on(k[2])),p=players[i],v=[...held.values()].find(v=>v.side===i);
   out[i]=v?.p||(consume&&pending.get(i))||(dx||dy?{x:p.x+dx*110,y:p.y+dy*110}:null)
  }if(consume){pending.clear();taps.clear()}return out
 }
 function clear(){const ids=[...held.keys()];held.clear();pending.clear();keys.clear();taps.clear();return ids}
 return {begin,move,end,key,targets,clear,pointers:()=>[...held.values()].filter(v=>v.p)}
}
const priority={wall:1,kick:2,untrap:3,goal:4};
const durations={wall:.51,kick:.13955,untrap:.55,goal:.29288};
function cue(events,now,previous){
 const event=events.reduce((best,e)=>(priority[e.type]||0)>(priority[best]||0)?e.type:best,'');
 if(!event)return null;
 if(previous&&now<previous.until&&priority[event]<=priority[previous.event])return null;
 return {event,sound:event==='untrap'?'start':event,until:now+durations[event]}
}
function meaningful(event,ball){return !['kick','wall'].includes(event.type)||Math.hypot(ball.vx,ball.vy)>=32}
return {create,cue,keymap,meaningful};
});
