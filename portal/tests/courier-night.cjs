const A=require('assert/strict'), D=require('../../cati-kuryesi/game.js'), N=require('../../cati-kuryesi/night.js');
const paths=[[42.8],[36.9,356.6],[42.8,237.4,334.8],[21,285.1],[41.8,153,319.9],[32.9,297,401.3]];
let night=N.fresh(),sum=0;
function run(i,thresholds){let s=D.fresh(i),j=0;for(let k=0;k<1000&&!s.done&&!s.dead;k++){let jump=j<thresholds.length&&s.x>=thresholds[j];if(jump)j++;D.tick(s,1,jump)}return s}
const fail=run(0,[]);A(fail.dead);night=N.finishAttempt(night,fail);sum+=fail.steps;A.equal(night.falls,1);A.equal(night.delivered,0);
for(let i=0;i<6;i++){const s=run(i,paths[i]);A(s.done&&!s.dead&&s.parcel,'must solve zone '+i);night=N.finishAttempt(night,s);sum+=s.steps;A.equal(night.delivered,i+1);console.log(i+1,D.zones[i].name,s.elapsed.toFixed(2))}
A.equal(night.ticks,sum);A.equal(night.falls,1);A(N.better(night,null));let best=N.record(night);A(!N.better(night,best));A(N.better({...night,falls:0,ticks:night.ticks+100},best));A(N.better({...night,ticks:night.ticks-1},best));A(!N.better({...night,delivered:5},best));A.equal(N.valid({ticks:-1,falls:0}),null);A.throws(()=>N.finishAttempt(night,run(5,paths[5])));A.throws(()=>N.finishAttempt(N.fresh(),run(2,paths[2])));console.log('6/6 levels, failed attempt, exact ticks, records, bounds PASS',night)
