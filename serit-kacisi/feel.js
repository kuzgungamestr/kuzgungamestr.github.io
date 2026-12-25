(function(root,f){const api=f();if(typeof module==='object')module.exports=api;else root.RallyFeel=api})(typeof globalThis!=='undefined'?globalThis:this,()=>{
'use strict';
function create(){
 const held=new Map(),pending=new Map();
 function set(id,pedal){if(!['boost','brake'].includes(pedal)||held.has(id))return false;held.set(id,pedal);pending.set(id,pedal);return true}
 function release(id,cancel=false){held.delete(id);if(cancel)pending.delete(id)}
 function read(sample=false){const out={boost:false,brake:false};for(const p of held.values())out[p]=true;if(sample){for(const p of pending.values())out[p]=true;pending.clear()}return out}
 function clear(){const ids=[...held.keys()];held.clear();pending.clear();return ids}
 return {set,release,read,clear}
}
function choose(events,pedal,now,prior){
 const next=events.includes('hit')?'crash':events.includes('clear')?'split':pedal;
 if(!next)return null;
 const priority={brake:1,boost:1,split:2,crash:3},duration={brake:.376,boost:.671,split:.095,crash:.579};
 if(prior&&now<prior.until&&priority[next]<priority[prior.event])return null;
 if(prior&&now<prior.until&&prior.event===next)return null;
 return {event:next,until:now+duration[next]}
}
return {create,choose};
});
