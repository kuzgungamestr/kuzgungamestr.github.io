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
