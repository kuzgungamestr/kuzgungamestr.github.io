(function(root,f){const api=f();if(typeof module==='object')module.exports=api;else root.CourierFeel=api})(typeof globalThis!=='undefined'?globalThis:this,()=>{
'use strict';
function create(){
 const held=new Map(),pending=new Map();
 function set(id,act){if(![-1,1,'jump'].includes(act)||held.get(id)===act)return false;held.set(id,act);pending.set(id,act);return true}
 function release(id,cancel=false){held.delete(id);if(cancel)pending.delete(id)}
 function read(){const all=[...held.values()];return {left:all.includes(-1),right:all.includes(1),jump:all.includes('jump')}}
 function sample(){const all=[...held.values(),...pending.values()],move=Number(all.includes(1))-Number(all.includes(-1)),jump=[...pending.values()].includes('jump');pending.clear();return {move,jump}}
 function clear(){const ids=[...held.keys()];held.clear();pending.clear();return ids}
 return {set,release,read,sample,clear};
}
function events(before,after){
 const out=[];
 // A coyote or buffered jump is detected by the actual velocity impulse, not just ground state.
 if(after.vy<0&&after.vy<before.vy-100)out.push('jump');
 if(!before.ground&&after.ground&&before.vy>45)out.push('land');
 if(!before.parcel&&after.parcel)out.push('pickup');
 return out;
}
const priority={land:1,jump:2,pickup:3},duration={land:.169,jump:.1705,pickup:.5736};
function cue(events,now,prior){
 const e=events.reduce((a,b)=>(priority[b]||0)>(priority[a]||0)?b:a,'');
 if(!e||prior&&now<prior.until&&priority[e]<=priority[prior.event])return null;
 return {event:e,until:now+duration[e]};
}
function visual(events,s,z){const out=[];for(const kind of events){
 if(kind==='pickup'){out.push({kind,x:z.parcel[0]+8,y:z.parcel[1]+8,time:s.elapsed,duration:.70})}
 else if(kind==='jump'||kind==='land')out.push({kind,x:s.x+8.5,y:s.y+23,time:s.elapsed,duration:.21})
 }return out}
function svg(effects,s,z,reduced=false){
 let result='';
 for(const p of effects){const t=Math.max(0,Math.min(1,(s.elapsed-p.time)/p.duration));if(t>=1)continue;
  if(p.kind==='pickup'){const r=reduced?10:10+12*t;result+='<circle cx="'+p.x+'" cy="'+p.y+'" r="'+r+'" fill="none" stroke="#f7dfab" stroke-width="1.5" opacity="'+(reduced?.8:1-t)+'"/>';continue}
  const spread=reduced?3:3+9*t;for(const side of [-1,1]){const x=p.x+side*spread,y=p.y-2-(reduced?0:4*t);result+='<rect x="'+x+'" y="'+y+'" width="3" height="2" fill="#e5bd85" opacity="'+(reduced?.7:1-t)+'"/>'}
 }
 if(s.parcel&&!s.dead){const [x,y]=z.goal;const color=s.done?'#f6e3ab':'#7ce8a7';result+='<path d="M '+(x-7)+' '+(y-16)+' h 33 M '+(x-7)+' '+(y-16)+' v 5 M '+(x+26)+' '+(y-16)+' v 5" fill="none" stroke="'+color+'" stroke-width="1.5"/>';if(s.done)result+='<path d="M '+(x+2)+' '+(y-24)+' l 5 5 9 -10" fill="none" stroke="#f6e3ab" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>'}
 return result;
}
return {create,events,cue,visual,svg};
});
