const A=require('node:assert/strict'),E=require('../../bilgi-yarismasi/engine.js');
const say={};for(let i=0;i<12000;i++){let s=E.fresh(String(i*7),2);const a=s.deck[0].answer;s=E.joker(s,'half');A.equal(s.eliminated.length,2);A.ok(!s.eliminated.includes(a));const k=[0,1,2,3].filter(x=>!s.eliminated.includes(x));const c=say[k.join('')]??={};c[a]=(c[a]||0)+1}
A.equal(Object.keys(say).length,6);for(const c of Object.values(say)){const [x,y]=Object.values(c);A.ok(x/(x+y)>.42&&x/(x+y)<.58,'kalan ikili dogru cevabi belli etmemeli')}
console.log('12000 joker / alti ikili / kalan sik cevabi belli etmiyor PASS');
