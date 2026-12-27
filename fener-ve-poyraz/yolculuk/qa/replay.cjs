const {fresh,tick}=require('./motor'),assert=require('node:assert/strict');
for(let name of ['routes','bonus']){
 let paths=require('./'+name+'.json');
 for(let i=0;i<20;i++){
  let s=fresh(i);
  for(let [keys,n] of paths[i]){
   let [r,d,j,w]=keys.split(' ').map(Number),cmd=[{},{}];
   cmd[r]={left:d<0,right:d>0,jump:!!j,wind:!!w};
   while(n--)tick(s,cmd)
  }
  assert.equal(s.phase,'won');assert.equal(s.falls,0);
  assert.ok(s.players.every(p=>p.entry===1));
  if(i){assert.ok(s.seals.every(Boolean));if(name==='bonus')assert.ok(s.relic)}
 }
 console.log(name,'PASS 20 exits, zero falls, correct doors')
}
