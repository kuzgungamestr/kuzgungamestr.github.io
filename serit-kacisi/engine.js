(function(root,f){const api=f();if(typeof module==='object')module.exports=api;else root.Rally=api})(typeof globalThis!=='undefined'?globalThis:this,()=>{
'use strict';
const stages=[
 {name:'Bozkır Parkuru',tag:'ANKARA · 01',length:760,base:27,max:44,par:26,seed:19,theme:'plain',zones:[[130,[0]],[235,[2]],[340,[1]],[455,[0,1]],[585,[2]],[680,[1]]]},
 {name:'Ege Kıyısı',tag:'SAHİL · 02',length:920,base:29,max:48,par:28,seed:41,theme:'coast',zones:[[110,[2]],[200,[0]],[315,[1,2]],[410,[0]],[535,[1]],[630,[2]],[740,[0,2]],[840,[1]]]},
 {name:'Dağ Virajları',tag:'YAYLA · 03',length:1050,base:30,max:50,par:31,seed:57,theme:'mountain',zones:[[110,[1]],[205,[0,2]],[305,[1,2]],[420,[0]],[540,[2]],[640,[0,1]],[755,[2]],[860,[1]],[960,[0,2]]]},
 {name:'Gece Finali',tag:'GECE · 04',length:1200,base:32,max:53,par:34,seed:83,theme:'night',zones:[[100,[0,1]],[190,[2]],[290,[0]],[380,[1,2]],[475,[0]],[575,[0,2]],[680,[1]],[775,[2]],[875,[0,1]],[980,[2]],[1090,[0,2]]]}
];
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
function create(level=0){const t=stages[level];return {level,d:0,time:0,x:1,lane:1,speed:0,health:3,hits:0,cleared:0,combo:0,maxCombo:0,phase:'ready',events:[],splits:[],obstacles:t.zones.flatMap(([z,lanes],i)=>lanes.map((lane,j)=>({id:i+'-'+j,z,lane,type:(i+level)%3===1?'car':'cone',done:false}))),zones:t.zones.map(([z])=>({z,done:false,hit:false})),flash:0};}
function start(s){if(s.phase==='ready')s.phase='running';return s}
function lane(s,step){if(s.phase==='running')s.lane=clamp(s.lane+step,0,2)}
function target(s,value){if(s.phase==='running')s.lane=clamp(value|0,0,2)}
function tick(s,dt,input={}){if(s.phase!=='running')return s;dt=clamp(Number(dt)||0,0,.05);const course=stages[s.level];s.events=[];s.time+=dt;s.flash=Math.max(0,s.flash-dt);const targetSpeed=input.brake?12:input.boost?course.max:course.base,accel=input.brake?38:15;s.speed+=clamp(targetSpeed-s.speed,-accel*dt,accel*dt);const prev=s.d,px=s.x;s.x+=clamp(s.lane-s.x,-3.5*dt,3.5*dt);s.d+=s.speed*dt;
 for(const o of s.obstacles){if(o.done)continue;if(prev<=o.z&&s.d>=o.z){const ratio=(o.z-prev)/(s.d-prev||1),crossX=px+(s.x-px)*ratio;o.done=true;if(Math.abs(crossX-o.lane)<.56){s.hits++;s.health=Math.max(0,s.health-1);s.speed*=.54;s.flash=.48;s.combo=0;s.events.push('hit');s.zones.find(z=>z.z===o.z).hit=true}}}
 for(const z of s.zones){if(!z.done&&s.d>=z.z){z.done=true;s.splits.push(Math.round((s.time-dt*(1-(z.z-prev)/(s.d-prev||1)))*100));if(!z.hit){s.cleared++;s.combo++;s.maxCombo=Math.max(s.maxCombo,s.combo);s.events.push('clear')}}}
 if(s.health===0){s.phase='lost';s.events.push('lost')}else if(s.d>=course.length){s.d=course.length;s.phase='won';s.events.push('win')}return s}
function result(s){if(s.phase!=='won')return {stars:0,points:0};const c=stages[s.level],stars=s.hits===0&&s.time<=c.par?3:s.hits<=1?2:1;return {stars,points:Math.max(10,Math.round(150*s.cleared+50*s.health+Math.max(0,c.par+15-s.time)*8+20*s.maxCombo)),time:Math.round(s.time*100)/100}}
// Shared targets contain actual completed-run checkpoint timestamps; no verified leaderboard.
function parseTarget(stage,raw){
 if(typeof stage!=='string'||!/^[1-4]$/.test(stage)||typeof raw!=='string'||raw.length>90||!/^([1-3])-([1-9]\d{0,4})-([1-9]\d{0,4})(-[1-9]\d{0,4})+$/.test(raw))return null;
 const level=+stage-1,c=stages[level],[stars,time,points,...splits]=raw.split('-').map(Number);
 if(time>18000||time<Math.floor(c.length/c.max*100)||points<10||points>150*c.zones.length+150+(c.par+15)*8+20*c.zones.length||splits.length!==c.zones.length||stars===3&&time>c.par*100||splits.some((n,i)=>n>=time||i>0&&n<=splits[i-1]||n<Math.floor(c.zones[i][0]/c.max*100)))return null;
 return {level,stars,time,points,splits};
}
function compare(r,t){return Math.sign(r.stars-t.stars||t.time-Math.round(r.time*100)||r.points-t.points)}
function shareTarget(s){
 if(s.phase!=='won')return null;
 const r=result(s),raw=[r.stars,Math.round(r.time*100),r.points,...s.splits].join('-');
 return parseTarget(String(s.level+1),raw)?raw:null
}
return {stages,create,start,tick,lane,target,result,clamp,parseTarget,compare,shareTarget}
});
