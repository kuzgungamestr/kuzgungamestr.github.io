const {fresh,tick}=require('./motor'),assert=require('assert');
const s=fresh(),keys=[];
function go(i,d=0,j=false,w=false){
 let a=[{},{}];a[i]={left:d<0,right:d>0,jump:j,wind:w};tick(s,a);
 let k=[i,d,+j,+w].join(' ');
 if(keys.at(-1)?.[0]===k)keys.at(-1)[1]++;else keys.push([k,1]);
 if(s.events.length)console.log(s.time.toFixed(2),s.events.join(','),s.players.map(p=>[p.on,Math.round(p.x)]))
}
function wait(k,i=0){while(k--)go(i)}
function move(i,x,j=false){
 let p=s.players[i];for(let k=0;k<420;k++){
  let d=x-p.x-p.vx*Math.abs(p.vx)/3840;
  if(k>3&&(p.entering||Math.abs(x-p.x)<3&&Math.abs(p.vx)<15&&p.ground))return;
  go(i,Math.abs(d)<1?0:Math.sign(d),!k&&j)
 }
 throw Error('stuck '+x+' '+JSON.stringify(p))
}
move(0,245);wait(60);move(1,680);go(1,1,false,true);wait(92);
move(0,355,true);move(0,180,true);move(0,355,true);go(0,1);wait(60);move(1,870,true);move(1,1045,true);go(1,-1,false,true);wait(145,1);
move(1,859);move(1,651);wait(90);move(0,521);wait(180);
console.log(s.phase,s.falls);assert.equal(s.phase,'won');assert.equal(s.falls,0);require('fs').writeFileSync('run.json',JSON.stringify(keys))
const z=fresh(),p=z.players[0];
Object.assign(z,{key:true,open:1,latch:true});Object.assign(p,{x:518,on:1});
for(let i=0;i<100;i++)tick(z,[{right:true},{}]);
assert.equal(p.entry,1);assert(p.entering);
tick(z,[{},{}]);tick(z,[{left:true},{}]);assert(!p.entering);assert(!z.finish);
const a=fresh();Object.assign(a.players[1],{x:245});for(let i=0;i<80;i++)tick(a,[{},{}]);assert(!a.bridge);
a.players[0].x=245;for(let i=0;i<80;i++)tick(a,[{},{}]);assert.equal(a.bridge,1);
a.players[0].x=100;for(let i=0;i<80;i++)tick(a,[{},{}]);assert(!a.bridge);
a.players[1].y=690;tick(a,[{},{}]);assert.equal(a.falls,1);assert.equal(a.players[1].y,585);
console.log('PASS hold at door, re-exit, wrong role, temporary bridge, fall recovery')
