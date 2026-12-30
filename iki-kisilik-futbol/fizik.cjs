const E=require('./derbi'),assert=require('node:assert/strict')
for(let field=0;field<8;field++)for(let team of [false,true]){
 let s=E.fresh({duo:true,team});Object.assign(s,{party:true,field})
 for(let t=0;t<8500&&s.phase!=='end';t++){
   E.tick(s,s.p.map(p=>({axis:Math.sign(s.b.x-p.x),jump:t%(119+p.i*9)===0,shoot:t%(27+p.i)===0,pass:t%103===0})))
   for(let p of [...s.p,s.b])assert(Number.isFinite(p.x+p.y+p.v+p.vy))
   assert.equal(s.p.length,team?4:2)
 }
}
let s=E.fresh({team:true,duo:true});s.phase='play';s.b.x=s.p[2].x+65;s.b.y=39;
E.tick(s,[{},{},{pass:true,shoot:true}]);assert.equal(s.b.kind,'Pas')
console.log('16 saha/takım kombinasyonu + pas geçti')
for(let rule of ['penalty','post','double','volley','head']){
 let s=E.fresh({duo:true,bird:false});s.party=true;s.rule=rule;s.phase='play'
 if(rule==='penalty'){
   for(let t=0;t<5200&&s.phase!=='end';t++)E.tick(s,[{shoot:true,lob:true},{shoot:true}])
   assert.equal(s.winner,0);assert.equal(s.attempt,6);assert.deepEqual(s.score,[3,0])
 }else if(rule==='post'){
   Object.assign(s.b,{x:870,y:149,v:550,vy:0,last:0});E.tick(s);assert.equal(s.score[0],1)
 }else if(rule==='double'){
   E.tick(s);assert.ok(s.second);s.second.x=930;s.second.y=33;E.tick(s);assert.equal(s.score[0],1)
 }else{
   Object.assign(s.b,{x:935,y:42,last:0,kind:'Vole'});E.tick(s);assert.equal(s.score[0],rule==='head'?0:2)
 }
 console.log(rule,'PASS')
}
