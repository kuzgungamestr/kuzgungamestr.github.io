const assert=require('node:assert/strict'),E=require('../../fener-ve-poyraz/engine.js');
function create(i){let s=E.begin(E.make(i));advance(s,0,.05,{});return s}
function advance(s,id,sec,input){for(let k=0;k<Math.ceil(sec/E.STEP)&&s.phase==='playing';k++)E.tick(s,E.STEP,id===0?[input,{}]:[{},input]);return s}
function to(s,id,x,limit=6){const p=s.players[id];const direction=x>p.x?'right':'left';let count=0;while(Math.abs(s.players[id].x-x)>2.1&&count++<limit/E.STEP&&s.phase==='playing'){E.tick(s,E.STEP,id===0?[{[direction]:true},{}]:[{}, {[direction]:true}]);if(direction==='right'&&s.players[id].x>=x||direction==='left'&&s.players[id].x<=x)break}return s}
function jumpTo(s,id,x){const a=s.players[id].x,dir=x>a?'right':'left';advance(s,id,.025,{[dir]:true,jump:true});to(s,id,x);advance(s,id,1.15,{});return s}
function log(s){console.log(s.level,s.players.map(p=>[p.x.toFixed(1),p.y.toFixed(1)]),s.collected,s.latch,s.pressed,s.phase,s.time.toFixed(2))}
function expect(s,cond,label){if(!cond){log(s);throw Error(label)}}
function exit(s){to(s,0,675);to(s,1,704);advance(s,0,.1,{});expect(s,s.phase==='won','win');return s}
let a=create(0);to(a,0,178);to(a,1,222);jumpTo(a,1,326);expect(a,a.collected.every(Boolean),'crystals #1');to(a,1,353);advance(a,0,.1,{});expect(a,E.active(a,'wind'),'wind');exit(a);log(a);
let b=create(1);to(b,0,131);expect(b,E.active(b,'bar'),'hold');to(b,1,432);expect(b,E.active(b,'bar')&&b.latch.bar,'latch');to(b,0,212);to(b,1,380);jumpTo(b,1,490);expect(b,b.collected.every(Boolean),'crystals #2');exit(b);log(b);
let c=create(2);to(c,0,204);to(c,1,246);jumpTo(c,1,455);expect(c,c.falls===0,'gap');to(c,1,486);expect(c,E.active(c,'bridge'),'bridge');to(c,1,450);jumpTo(c,1,558);expect(c,c.collected.every(Boolean),'crystals #3');exit(c);log(c);
let d=create(3);to(d,0,173);to(d,1,215);jumpTo(d,1,349);to(d,1,395);advance(d,0,.1,{});expect(d,E.active(d,'duet'),'duet');to(d,0,248);expect(d,d.collected.every(Boolean),'crystals #4');exit(d);log(d);
let e=create(4);to(e,0,123);expect(e,E.active(e,'relay')&&!e.latch.relay,'hold not bridge');to(e,1,246);jumpTo(e,1,455);to(e,1,477);expect(e,e.latch.relay,'relay bridge');to(e,0,580);to(e,1,459);jumpTo(e,1,570);expect(e,e.collected.every(Boolean),'final crystals');exit(e);log(e);
let loss=create(2);for(let j=0;j<3;j++){to(loss,0,365);advance(loss,0,1.1,{right:true})}expect(loss,loss.phase==='lost','fall limit');console.log('5/5 solved; three falls lost.');
// Timed lock: must be activated from elevated Poyraz pad, stays active briefly after leaving, expires.
let t=create(5);to(t,0,427);to(t,1,227);jumpTo(t,1,317);to(t,1,353);advance(t,1,.06,{});expect(t,E.active(t,'clock'),'clock initially opens');const remaining=t.timed.clock-t.time;assert(remaining>3);to(t,0,565);expect(t,t.latch.clock,'Fener latches permanent gate');to(t,0,602);expect(t,t.collected.every(Boolean),'clock crystals');exit(t);log(t);
let expired=create(5);to(expired,1,227);jumpTo(expired,1,317);to(expired,1,353);advance(expired,1,.05,{});expect(expired,E.active(expired,'clock'),'timer active');to(expired,1,418);advance(expired,0,4.5,{});expect(expired,!E.active(expired,'clock'),'timer expires off pad');to(expired,1,353); // need jump back to platform, not simply walk below
// Two separate bridges: Poyraz can cross first gap, Fener latches second.
let h=create(6);to(h,0,151);to(h,1,183);jumpTo(h,1,350);expect(h,h.falls===0&&h.latch.first,'first bridge');to(h,0,414);expect(h,h.latch.second,'second bridge');to(h,1,529);jumpTo(h,1,619);expect(h,h.collected.every(Boolean),'double crystals');to(h,1,704);advance(h,1,.7,{});exit(h);log(h);
// Jump buffer when input occurs just before first ground contact.
let buf=E.begin(E.make(0));E.tick(buf,E.STEP,[{jump:true},{}]);E.tick(buf,E.STEP,[{},{}]);assert(buf.players[0].vy<0);
console.log('7/7 solved; timed expiry and persistent latch, independent bridges, initial jump buffering');
// Challenge targets are strictly validated, and stars rank before time.
const C=require('../../fener-ve-poyraz/engine.js');
const ca=require('node:assert/strict');
ca.deepEqual(C.challengeTarget('#meydan=solo-3-855'),{mode:'solo',stars:3,time:8.55});
ca.deepEqual(C.challengeTarget('#meydan=duo-2-8640000'),{mode:'duo',stars:2,time:86400});
for(const h of ['#meydan=solo-0-10','#meydan=solo-4-10','#meydan=duo-2-8640001','#meydan=duo-3-0000','#meydan=duo-3-0','#meydan=solo-3-100x','#meydan=unknown-1-2','#meydan=duo-3-12&x=1','<script>','']) ca.equal(C.challengeTarget(h),null);
ca.equal(C.challengeFragment({stars:3,time:8.55},'solo'),'#meydan=solo-3-855');
ca(C.compareTarget({stars:3,time:99}, {stars:2,time:1})>0);
ca(C.compareTarget({stars:3,time:8.54}, {stars:3,time:8.55})>0);
ca.equal(C.compareTarget({stars:3,time:8.55}, {stars:3,time:8.55}),0);
console.log('Friend challenge mode, bounds, malformed inputs, stars/time tie: PASS');

// Alternating roles: two independently held gates, permanent latches and a real gap.
let v=create(7);
to(v,1,250,1.6);expect(v,v.players[1].x<=202.01&&!E.active(v,'first'),'first gate initially blocks Poyraz');
to(v,0,132);expect(v,E.active(v,'first')&&!v.latch.first,'Fener holds first gate');
to(v,1,278);expect(v,v.latch.first,'Poyraz latches first gate');
to(v,0,380);expect(v,E.active(v,'first')&&!v.pressed.goldHold,'first stays open');
to(v,1,250);jumpTo(v,1,329);expect(v,v.collected[1]&&v.players[1].ground,'Poyraz upper seal');
to(v,1,366);expect(v,E.active(v,'second')&&!v.latch.second,'Poyraz holds second gate');
// Step off the blue plate before Fener commits: it closes until Poyraz returns.
to(v,1,311);expect(v,!E.active(v,'second'),'second closes when released');
to(v,1,366);expect(v,E.active(v,'second'),'second reopens');
jumpTo(v,0,503);expect(v,v.falls===0,'Fener crosses chasm');
to(v,0,568);expect(v,v.latch.second,'Fener latches second gate');
to(v,0,600);expect(v,v.collected.every(Boolean),'both seals');
jumpTo(v,1,521);expect(v,v.falls===0&&E.active(v,'second'),'Poyraz follows; second stays open');
exit(v);expect(v,E.score(v).stars===3,'room 8 three stars');log(v);
// Failure resets both gates/seals. No stale held mechanism survives a fall.
let reset=create(7);to(reset,0,132);to(reset,1,278);to(reset,0,450);advance(reset,0,1.0,{});expect(reset,reset.falls===1&&!reset.latch.first&&!E.active(reset,'second')&&!reset.collected.some(Boolean),'room 8 resets');
console.log('8/8 solved; alternating role gates, closure/reopen, gap, both seals, reset: PASS');
