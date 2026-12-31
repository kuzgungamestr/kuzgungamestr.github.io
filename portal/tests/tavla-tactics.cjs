const assert=require('node:assert/strict'),T=require('../../tavla-oyna/engine.js'),P=require('../../tavla-oyna/tactics.js');
function all(s,d){const moves=T.legal(s,0,d);return moves.length?moves.flatMap(m=>all(T.apply(s,0,m),T.remove(d,m.die))):[s]}
assert.equal(P.P.length,12);assert.equal(new Set(P.P.map(x=>JSON.stringify(x.pos))).size,12)
for(const p of P.P){assert(T.valid(p.pos));assert.equal(p.dice.length,2);assert.notEqual(...p.dice);const paths=all(p.pos,p.dice),wins=paths.filter(x=>P.goal(p,x));assert(wins.length>0&&wins.length<paths.length);const solutions=P.solutions(p);assert.equal(wins.length,solutions.length);
 for(const line of solutions){let pos=T.copy(p.pos),dice=p.dice.slice();for(const m of line){assert(T.legal(pos,0,dice).some(z=>z.from===m.from&&z.to===m.to&&z.die===m.die));pos=T.apply(pos,0,m);assert(T.valid(pos));dice=T.remove(dice,m.die)}assert(P.goal(p,pos));assert.equal(T.legal(pos,0,dice).length,0)}
 console.log(p.id+1,p.kind,wins.length+'/'+paths.length+' legal solutions');
}
assert.equal(P.day(new Date('2026-12-24T20:59:59Z')),'2026-12-24');assert.equal(P.day(new Date('2026-12-24T21:00:00Z')),'2026-12-25');
const days=new Set;for(let i=1;i<=12;i++)days.add(P.daily('2026-12-'+String(i).padStart(2,'0')));assert.equal(days.size,12);
for(let i=0;i<12;i++)for(let stars=1;stars<=3;stars++)assert.deepEqual(P.query('?tahta='+i,'#hedef='+stars),{index:i,daily:false,target:stars});
for(const val of ['-1','12','foo','0.1','01','Infinity'])assert(P.query('?tahta='+val,'#hedef=3').daily);
console.log('12 real legal boards, daily rotation and 36 share targets passed');
