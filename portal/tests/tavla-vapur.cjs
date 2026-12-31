const assert=require('node:assert/strict'),T=require('../../tavla-oyna/engine.js'),V=require('../../tavla-oyna/vapur-motor.js');
function seed(s){return()=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return s/4294967296}}
const rand=seed(123456),d=()=>1+Math.floor(rand()*6);
let count=0,combined=0,risks=0;for(let game=0;game<12;game++){
 let p=T.fresh(),o=T.opening(d),turn=o.turn,ds=o.dice;
 for(let k=0;k<150&&!p.off.includes(15);k++){
  let known=T.legal(p,turn,ds),all=V.plans(p,turn,ds);
  for(const x of all){let s=T.copy(p),dice=ds.slice();for(const m of x.seq){assert(T.legal(s,turn,dice).some(z=>z.from===m.from&&z.to===m.to&&z.die===m.die));s=T.apply(s,turn,m);dice=T.remove(dice,m.die)}assert.deepEqual(s,x.pos);assert(T.valid(s));assert(!T.legal(s,turn,dice).length)}
  if(known.length){let x=V.bestTurn(p,turn,ds,'normal',rand);assert(x?.seq.length);let from=x.seq[0].from;for(const t of V.targets(p,turn,ds,from)){assert(t.seq.length<=2);if(t.seq.length===2)combined++;if(risks<18&&typeof t.to==='number'&&Math.abs(t.pos.board[t.to-1])===1){let v=V.risk(t.pos,turn,t.to);assert(Number.isInteger(v)&&v>=0&&v<=36);risks++}}p=x.pos}else assert(all.every(x=>x.seq.length===0));
  turn=1-turn;ds=T.expand(d(),d());count++;
 }
 assert(p.off.includes(15));
}
const riskPos={board:Array(24).fill(0),bar:[0,0],off:[14,14]};riskPos.board[8]=1;riskPos.board[5]=-1;assert(T.valid(riskPos));let brute=0;for(let a=1;a<=6;a++)for(let b=1;b<=6;b++){const possible=V.plans(riskPos,1,T.expand(a,b)).some(x=>x.seq.some(m=>m.to===9&&m.hit));if(possible)brute++}assert.equal(V.risk(riskPos,0,9),brute);
assert(combined>0&&risks>0);
const base=require('node:fs').readFileSync(require('node:path').join(__dirname,'../../tavla-oyna/engine.js'),'utf8');assert(base.includes('crypto.getRandomValues'));assert(base.includes('4294967292'));
console.log('Tavla vapur: '+count+' gerçek kural dönüşü, '+combined+' birleşik hedef, '+risks+' risk örneği, kesin 36 zar '+brute);
