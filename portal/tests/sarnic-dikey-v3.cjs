const E=require('../../fener-ve-poyraz/sarnic-motor.js'),assert=require('node:assert/strict');
let totalEvents=new Set();let runSeed=0;function offset(i,p){return runSeed?((runSeed*13+i*5+p*7)%7)-3:0}
const tick=(s,i,input={},n=1)=>{for(let k=0;k<n;k++){E.tick(s,E.STEP,i===0?[input,{}]:i===1?[{},input]:[{},{}]);s.events.forEach(x=>totalEvents.add(x))}};
function move(s,i,target){let n=0;while(Math.abs(s.players[i].x+s.players[i].w/2-target)>2&&n++<220&&s.phase==='playing'){let dir=s.players[i].x+s.players[i].w/2<target?'right':'left';tick(s,i,{[dir]:true})}tick(s,i,{},1)}
function flight(s,i,target,jump=true){let p=s.players[i],q=s.platforms[target],src=s.platforms[p.platform];if(!q||!src)throw Error('bad target');let center=q.x+q.w/2+offset(i,target);
 // walk to nearest safe edge of current support before leap
 let edge=Math.max(src.x+25,Math.min(src.x+src.w-25,center));move(s,i,edge);let n=0,pressed=false;for(;n<250&&s.phase==='playing';n++){let p=s.players[i],cx=p.x+p.w/2,dir=center>cx+2?'right':center<cx-2?'left':null;let input={};if(dir)input[dir]=true;if(jump&&!pressed){input.jump=true;pressed=true}tick(s,i,input);if(p.ground&&p.platform===target)break;if(n>15&&p.ground&&p.platform!==target&&n>45)break;}
 if(s.players[i].platform!==target)throw Error('flight '+i+' '+target+' got '+s.players[i].platform+' x/y='+s.players[i].x+'/'+s.players[i].y+' fall='+s.falls)
 move(s,i,center);return s
}
function boosted(s,target){let q=s.platforms[target],f=s.players[0],src=s.platforms[f.platform],center=q.x+q.w/2+offset(0,target);
 let edge=Math.max(src.x+35,Math.min(src.x+src.w-35,center));move(s,0,edge);move(s,1,Math.max(src.x+25,Math.min(src.x+src.w-25,edge+(center>edge?-30:30))));tick(s,1,{[center>edge?'right':'left']:true},1);tick(s,1,{},1);while(s.windCd>0)tick(s,-1,{},1);tick(s,1,{wind:true},1);let n=0;for(;n<250&&s.phase==='playing';n++){let p=s.players[0],cx=p.x+p.w/2,input={};if(center>cx+2)input.right=true;if(center<cx-2)input.left=true;tick(s,0,input);if(p.ground&&p.platform===target)break;if(n>45&&p.ground&&p.platform!==target)break}
 if(s.players[0].platform!==target)throw Error('boost target '+target+' got '+s.players[0].platform+' x/y='+s.players[0].x+'/'+s.players[0].y+' fall='+s.falls);move(s,0,center)
}
function solve(id){let s=E.begin(E.make(id)),l=E.levels[id];
 flight(s,0,1);flight(s,1,1);flight(s,1,2);flight(s,0,2);move(s,0,s.crystals[0].x);assert(s.flags.light);
 for(let target=3;target<=5;target++){
  const q=s.platforms[target],gap=s.platforms[target-1].y-q.y;
  if(l.plateA===target-1&&l.plateB===target){flight(s,1,target);tick(s,-1,{},5);if(gap>104)throw Error('duet gap must permit Fener');flight(s,0,target)}
  else if(q.kind==='sail'||q.kind==='high'||gap>=104){boosted(s,target);flight(s,1,target)}
  else if(q.hidden){flight(s,1,target);flight(s,0,target)}
  else{flight(s,0,target);flight(s,1,target)}
  if(l.bird&&(target===3||target===4))tick(s,-1,{},160);if(runSeed)tick(s,-1,{},runSeed%4);
  if(target===4)move(s,1,s.crystals[1].x)
 }
 tick(s,-1,{},3);assert.equal(s.phase,'won',JSON.stringify({level:id,flags:s.flags,crystals:s.crystals,players:s.players,falls:s.falls}));assert(s.falls===0);return E.score(s)
}
let count=0,min=Infinity,max=0;assert.equal(E.levels.length,20);for(runSeed=0;runSeed<10;runSeed++)for(let i=0;i<E.levels.length;i++){let r=solve(i);count++;min=Math.min(min,r.time);max=Math.max(max,r.time)}assert.equal(count,200);
const L=E.levels; // one avatar alone cannot unlock the exit
for(let i=0;i<L.length;i++){let s=E.begin(E.make(i));for(let k=0;k<1200;k++)E.tick(s,E.STEP,[{right:true,jump:k%60===0},{}]);assert.notEqual(s.phase,'won')}
let a=E.begin(E.make(0)),p=a.platforms[2];assert(!E.visible(a,p));const old=a.players[1].x;
a.players[0].y=620;tick(a,0,{},4);assert(a.falls===1&&a.players[1].x===old&&a.players[0].checkpoint===0);assert(a.phase==='playing');
let w=E.begin(E.make(0));let oldRadius=E.radius(w);tick(w,1,{wind:true},1);assert(E.radius(w)<oldRadius);let hot=w.windHeat;tick(w,1,{wind:true},20);assert(w.windHeat<hot);tick(w,-1,{},400);assert(E.radius(w)>oldRadius-1);
let hazard=E.begin(E.make(6));hazard.players[0].x=344;tick(hazard,0,{right:true},60);assert(hazard.falls>=1&&hazard.phase==='playing');assert(hazard.players[1].checkpoint===0);
console.log('20 rooms, 200 varied solutions, both roles, water recovery, wind dim and cooldown, physical spikes', {count,min,max,events:[...totalEvents]});
