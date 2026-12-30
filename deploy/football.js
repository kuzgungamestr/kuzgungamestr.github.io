import {Derbi} from './derbi.js';
export function football(restore){
 const s=restore||Derbi.fresh({duo:true,seed:crypto.getRandomValues(new Uint32Array(1))[0]});
 if(!restore)s.wait=2;
 let inputs=[{axis:0},{axis:0}],events=[];
 const clear=()=>{inputs=[{axis:0},{axis:0}]};
 return {
  play(i,{n}){
   if(!Number.isInteger(n)||n<0||n>15)return;
   const axis=Number(!!(n&2))-Number(!!(n&1));
   inputs[i]={axis,jump:!!(n&4)||inputs[i].jump,shoot:!!(n&8),lob:i?axis>0:axis<0}
  },
  tick(){
   events=[];
   for(let k=0;k<4;k++){
    Derbi.tick(s,inputs);events.push(...s.events);
    for(const c of inputs)c.jump=false
   }
  },
  clear,over:()=>s.phase==='end',view:()=>({...s,events})
 }
}