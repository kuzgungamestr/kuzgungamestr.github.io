const assert=require('node:assert/strict'),M=require('../../mangala-oyna/engine'),R=require('../../mangala-oyna/cinar-rakip'),C=require('../../mangala-oyna/cinar-motor');
let openings=new Set,initialMoves=new Set;
for(let n=1;n<=200;n++){let s=M.initial(),r=R.rng(R.hash('seed:'+n)),seq=[];for(let j=0;j<8&&!s.done;j++){let i=R.choose(s,'normal',r);seq.push(i);let m=M.move(s,i);assert(m);s=m.state}initialMoves.add(seq[0]);openings.add(seq.join(','))}
assert(openings.size>=10&&initialMoves.size>=2);
let stats={};
for(let [a,b] of [['hard','normal'],['normal','easy'],['hard','easy']]){
 let out={win:0,lose:0,draw:0};
 for(let n=0;n<100;n++){let s=M.initial(n%2),r=R.rng(R.hash(n+':'+a+':'+b));
  while(!s.done&&s.moves<300){let i=R.choose(s,s.turn===0?a:b,r);assert(M.legal(s).includes(i));let m=R.preview(s,i);assert.deepEqual(m.next,M.move(s,i).state);assert(M.valid(m.next));s=m.next}
  assert(s.done);out[s.winner===0?'win':s.winner===1?'lose':'draw']++;
 }
 assert(out.win>=65,a+' should clearly beat '+b);if(a==='normal')assert(out.lose>=3,'easy must win occasionally');stats[a+' vs '+b]=out;
}
let m=C.init({mode:'solo',level:'easy',seed:17});assert(m.planVisible&&M.side(1).includes(m.plan));const p=R.preview(m.board,5);assert(p&&p.places.includes(7));assert(R.disrupt(7,p.events));assert(!R.disrupt(11,p.events));assert.equal(C.move(m,7),null);
let h=C.hint(m);assert(h&&h.charged);assert.equal(h.match.hints,1);assert(!C.hint(h.match).charged);m=h.match;
let n=C.move(m,5);assert(n&&M.valid(n.match.board));m=n.match;assert(C.restore(JSON.parse(JSON.stringify(m))));
let disruption=0,hardGaze=0;
for(let seed=1;seed<=12;seed++){let m=C.init({mode:'solo',level:seed%2?'easy':'hard',seed,total:5,first:seed%2});
 let rounds=0;
 while(true){
  if(m.board.done){rounds++;const r=C.result(m);assert(r);if(r.overall){assert.equal(rounds,5);break}m=C.nextSet(m);assert(m);continue}
  let i=C.human(m)?R.choose(m.board,'normal',R.rng(seed+m.board.moves)):C.bot(m);assert(i!==null);assert(M.legal(m.board).includes(i));let r=C.move(m,i);assert(r);if(r.last.broken)disruption++;m=r.match;if(m.level==='hard'){assert(m.gazeSeen<=2);hardGaze=Math.max(hardGaze,m.gazeSeen)}
  assert(C.restore(JSON.parse(JSON.stringify(m))));
  assert(m.board.moves<300);
 }
}
assert(disruption>0&&hardGaze===2);
let d=C.init({mode:'duo',total:1,seed:1});assert(!d.planVisible&&d.plan===null);assert.equal(C.bot(d),null);assert.equal(C.restore({...d,points:[9,0]}),null);
console.log('Mangala 300 AI matches',stats,'200 openings',openings.size,'plan disruptions',disruption,'5-set saves and preview PASS');
