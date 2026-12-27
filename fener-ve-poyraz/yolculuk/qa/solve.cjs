const {fresh,tick,rooms}=require('./motor'),assert=require('assert'),fs=require('fs');
let all=[require('./run.json')],errors=0;
function solve(i,detour){
 const s=fresh(i),keys=[],info=s.room;
 function go(r=0,d=0,j=false,w=false){
  if(s.phase==='won')return;
  let ip=[{},{}];ip[r]={right:d>0,left:d<0,jump:j,wind:w};tick(s,ip);
  const code=[r,d,+j,+w].join(' ');
  if(keys.at(-1)?.[0]===code)keys.at(-1)[1]++;else keys.push([code,1])
 }
 function wait(n,r=0,w=false){while(n--)go(r,0,false,w)}
 function move(r,x,j=false){
  const p=s.players[r];for(let k=0;k<240;k++){
   let d=x-p.x-p.vx*Math.abs(p.vx)/(s.by[p.on]?.ice?1680:3840);
   if(k>4&&(p.entering||Math.abs(x-p.x)<4&&Math.abs(p.vx)<18&&p.ground||p.warped&&k>30&&p.on===s.devices.find(d=>d.kind==='A')?.to.id&&s.by[p.on].cx!==x&&Math.abs(p.x-s.by[p.on].cx)<4))return;
   go(r,Math.abs(d)<1?0:Math.sign(d),j&&!k)
  }
  throw Error('travel '+r+' '+x+' at '+p.on)
 }
 function hop(r,k){
  let a=s.players[r],q=s.by[k];
  if(a.on===k)return;
  if(q.timed)while(Math.cos((s.time+.78)*1.7)<.27)go(r);
  if(!q.live&&!q.timed)throw Error('inactive '+k);
  let prev=a.on;move(r,q.cx,a.y>=q.y);
  if(a.on!==k&&!s.devices.some(d=>d.kind==='A'&&d.from===q&&d.to.id===a.on))throw Error('from '+prev+' wanted '+k+' got '+a.on)
 }
 const progress=[0,0];
 for(let stage=0;stage<12;stage++){
  for(let r=0;r<2;r++){
   let id=info.paths[r][progress[r]],q=s.by[id];if(!q||!q.live&&!q.timed)continue;
   const partner=s.players[1-r];
   if(r===1&&s.devices.some(d=>d.kind==='B'&&d.to.id===s.players[1].on&&!d.on)){wait(170,1,true);if(!s.devices.find(d=>d.kind==='B').on)continue}
   if(s.devices.some(d=>'RP'.includes(d.kind)&&d.from.id===s.players[r].on&&!d.on&&r===+(d.kind==='P')))continue;
   hop(r,id);progress[r]++;
   if(s.devices.some(d=>d.kind==='C'&&d.from===q&&!d.on)){
    move(r,q.cx+58);move(r,q.cx)
   }
   if(detour===r+id&&!s.relic){
    hop(r,info.extra);hop(r,id)
   }
   wait(s.devices.some(d=>d.kind==='B'&&d.to.id===s.players[1].on)?330:90,1,true)
  }
  if(progress.every((k,r)=>k===info.paths[r].length))break
 }
 wait(270,1,true);
 if(!s.key)throw Error('locked '+progress+' '+s.devices.map(d=>d.kind+d.on)+' '+s.players.map(p=>p.on))
 for(let r=0;r<2;r++){
  let a=s.players[r],target=s.exits[r],path=info.paths[r];
  if(!a.entering&&a.on!==target.id){
   for(let n=path.length-2;n>=0&&!a.entering;n--){
    if(s.by[path[n]].timed)while(Math.cos((s.time+1.13)*1.7)<.25)go(r);
    hop(r,path[n]);if(a.on===target.id)break
   }
  }
  wait(88)
 }
 wait(250);assert.equal(s.phase,'won');assert.equal(s.falls,0);if(detour)assert(s.relic);all[i]=keys;
 console.log(i+1,info.name,s.time.toFixed(2),'PASS')
}
const bonus=process.argv.includes('--bonus');
for(let i=1;i<20;i++){
 let last;
 for(let d of bonus?rooms[i].paths.flatMap((path,r)=>path.map(k=>r+k)):[null]){
  try{solve(i,d);break}catch(e){last=e}
 }
 if(!all[i]){errors++;console.error(i+1,last.message)}
}
fs.writeFileSync(bonus?'bonus.json':'routes.json',JSON.stringify(all));process.exitCode=errors?1:0
