(function(root,f){const api=f();if(typeof module==='object')module.exports=api;else root.Sarnic=api})(typeof globalThis!=='undefined'?globalThis:this,()=>{
'use strict';
const W=768,H=384,STEP=1/120,rect=(x,y,w,h)=>({x,y,w,h});
const floor=rect(0,344,768,40),gate=(x,id)=>({...rect(x,35,22,309),id});
const pad=(id,role,x,y,mode='latch')=>({id,role,x,y,w:50,h:16,mode});
const crystal=(role,x,y)=>({role,x,y,w:20,h:24});
const levels=[
 {name:'Kayıp ışık',hint:'Fener alt mührü alır. Poyraz yüksek terasa sıçrayıp rüzgâr mekanizmasını açar.',par:16,start:[[44,314],[92,314]],solids:[floor,rect(278,212,132,15)],gates:[gate(480,'wind')],bridges:[],pads:[pad('wind',1,345,196)],crystals:[crystal(0,175,316),crystal(1,320,185)],exit:rect(655,278,95,66),theme:'sun'},
 {name:'Karşı ağırlık',hint:'Fener altın levhada durunca kapı açılır. Poyraz karşıdaki mandalı çekince kapı açık kalır.',par:18,start:[[42,314],[82,314]],solids:[floor,rect(460,218,115,14)],gates:[gate(312,'bar')],bridges:[],pads:[pad('hold',0,120,328,'hold'),pad('bar',1,420,328)],links:{bar:['hold']},crystals:[crystal(0,207,316),crystal(1,480,191)],exit:rect(657,278,92,66),theme:'deep'},
 {name:'Kırık kemer',hint:'Poyraz uzun sıçrayışıyla yarığı geçer, köprü mandalını çalıştırır. Fener onu takip eder.',par:18,start:[[44,314],[92,314]],solids:[rect(0,344,270,40),rect(440,344,328,40),rect(520,246,94,15)],gates:[],bridges:[{...rect(270,344,170,16),id:'bridge'}],pads:[pad('bridge',1,475,328)],crystals:[crystal(0,200,316),crystal(1,552,219)],exit:rect(657,278,92,66),theme:'water'},
 {name:'Çifte mühür',hint:'Altın levhada Fener beklesin; Poyraz üst kata çıkıp mavi levhaya basınca iki mühür birleşir.',par:20,start:[[40,314],[84,314]],solids:[floor,rect(310,213,150,15),rect(570,255,65,12)],gates:[gate(530,'duet')],bridges:[],pads:[pad('gold',0,160,328,'hold'),pad('blue',1,386,197,'hold')],combination:{id:'duet',all:['gold','blue']},crystals:[crystal(0,245,316),crystal(1,342,186)],exit:rect(657,278,92,66),theme:'night'},
 {name:'Son sarnıç',hint:'Fener kapıyı tutar. Poyraz karşıya sıçrar ve ortak köprü kilidini açar; sonra iki mührü alıp buluşun.',par:23,start:[[36,314],[75,314]],solids:[rect(0,344,270,40),rect(440,344,328,40),rect(532,232,105,15)],gates:[gate(200,'relay')],bridges:[{...rect(270,344,170,16),id:'relay'}],pads:[pad('hold',0,112,328,'hold'),pad('relay',1,465,328)],links:{relay:['hold']},crystals:[crystal(0,576,316),crystal(1,565,205)],exit:rect(660,278,88,66),theme:'final'},
 {name:'Zaman kilidi',hint:'Poyraz saat levhasını açar. 4 saniye içinde Fener kapıyı geçip kalıcı mandalı çalıştırır.',par:22,start:[[36,314],[84,314]],solids:[floor,rect(286,216,126,15)],gates:[gate(470,'clock')],bridges:[],pads:[{...pad('clock',1,342,200,'timer'),duration:4},pad('clock',0,555,328)],crystals:[crystal(0,600,316),crystal(1,307,188)],exit:rect(657,278,92,66),theme:'clock'},
 {name:'Çifte köprü',hint:'Poyraz ilk yarığı geçip köprüyü açsın. Fener orta adadaki ikinci köprü mandalını çalıştırsın. Sonra iki mührü toplayın.',par:24,start:[[35,314],[82,314]],solids:[rect(0,344,208,40),rect(332,344,126,40),rect(600,344,168,40),rect(588,243,72,15)],gates:[],bridges:[{...rect(208,344,124,16),id:'first'},{...rect(458,344,142,16),id:'second'}],pads:[pad('first',1,343,328),pad('second',0,405,328)],crystals:[crystal(0,148,316),crystal(1,613,216)],exit:rect(657,278,92,66),theme:'double'},
 {name:'Nöbet değişimi',hint:'Fener ilk kapıyı tutar; Poyraz karşıdaki mandalı açıp yüksek levhada bekler. Fener yarığı aşar ve ikinci kapıyı sabitler. Poyraz onu takip eder.',par:26,start:[[35,314],[82,314]],solids:[rect(0,344,414,40),rect(496,344,272,40),rect(305,211,106,15)],gates:[gate(224,'first'),gate(523,'second')],bridges:[],pads:[pad('goldHold',0,120,328,'hold'),pad('first',1,263,328),pad('blueHold',1,356,195,'hold'),pad('second',0,557,328)],links:{first:['goldHold'],second:['blueHold']},crystals:[crystal(0,594,316),crystal(1,323,185)],exit:rect(657,278,92,66),theme:'relay'}
];
const roles=[{name:'Fener',speed:163,jump:500,w:24,h:30},{name:'Poyraz',speed:190,jump:640,w:22,h:30}];
const overlap=(a,b)=>a.x<b.x+b.w&&a.x+a.w>b.x&&a.y<b.y+b.h&&a.y+a.h>b.y;
function spawn(l){return l.start.map(([x,y],i)=>({x,y,w:roles[i].w,h:roles[i].h,vy:0,ground:false,previousJump:false,face:1,walk:0,jumpBuffer:0,coyote:0,landPulse:0,move:0}))}
function make(level=0){return {level,players:spawn(levels[level]),latch:{},pressed:{},timed:{},collected:[false,false],phase:'ready',time:0,falls:0,events:[]}}
function begin(s){s.phase='playing';return s}
function active(s,id){const l=levels[s.level];return !!(s.latch[id]||s.pressed[id]||(s.timed[id]??0)>s.time||(l.links?.[id]||[]).some(k=>s.pressed[k]))}
function solids(s){const l=levels[s.level];return [...l.solids,...l.gates.filter(x=>!active(s,x.id)&&!s.players.some(p=>overlap(p,x))),...l.bridges.filter(x=>!!s.latch[x.id])]}
function stand(p,r){return p.x+p.w>r.x+2&&p.x<r.x+r.w-2&&Math.abs((p.y+p.h)-(r.y+r.h))<7&&p.vy>=0}
function updatePads(s){const l=levels[s.level],pressed={};for(const pad of l.pads){if(stand(s.players[pad.role],pad)){if(pad.mode==='latch'){if(!s.latch[pad.id])s.events.push('switch');s.latch[pad.id]=true}else if(pad.mode==='timer'){const key=pad.id+':timer';pressed[key]=true;if(!s.pressed[key]){s.timed[pad.id]=s.time+pad.duration;s.events.push('timer')}}else pressed[pad.id]=true}}for(const id of Object.keys(pressed))if(!s.pressed[id])s.events.push('plate');s.pressed=pressed;if(l.combination&&l.combination.all.every(id=>pressed[id])){if(!s.latch[l.combination.id])s.events.push('switch');s.latch[l.combination.id]=true}}
function resetRoom(s){s.players=spawn(levels[s.level]);s.latch={};s.pressed={};s.timed={};s.collected=[false,false]}
function tick(s,dt,inputs=[{},{}]){
 if(s.phase!=='playing')return s;dt=Math.max(0,Math.min(.033,Number(dt)||0));s.time+=dt;s.events=[];let terrain=solids(s);
 for(let i=0;i<2;i++){let p=s.players[i],r=roles[i],input=inputs[i]||{},move=Number(!!input.right)-Number(!!input.left);p.move=move;p.landPulse=Math.max(0,p.landPulse-dt*6);if(move){p.face=move;p.walk+=dt*12}
  // Short input buffer and coyote window compensate for a near-edge mobile tap.
  p.coyote=p.ground?.09:Math.max(0,p.coyote-dt);p.jumpBuffer=Math.max(0,p.jumpBuffer-dt);
  if(input.jump&&!p.previousJump)p.jumpBuffer=.11;
  if(p.jumpBuffer>0&&(p.ground||p.coyote>0)){p.vy=-r.jump;p.ground=false;p.coyote=0;p.jumpBuffer=0;s.events.push('jump')}p.previousJump=!!input.jump;
  const dx=move*r.speed*dt;p.x+=dx;for(const q of terrain){if(overlap(p,q)){if(dx>0)p.x=q.x-p.w;else if(dx<0)p.x=q.x+q.w}}
  p.x=Math.max(0,Math.min(W-p.w,p.x));
  p.vy+=1250*dt;const dy=p.vy*dt;p.y+=dy;p.ground=false;
  for(const q of terrain){if(overlap(p,q)){if(dy>0){p.y=q.y-p.h;if(p.vy>160){s.events.push('land');p.landPulse=1}p.vy=0;p.ground=true}else if(dy<0){p.y=q.y+q.h;p.vy=0}}}
 }
 if(s.players.some(p=>p.y>H+35)){s.falls++;s.events.push('fall');if(s.falls>=3)s.phase='lost';else resetRoom(s);return s}
 updatePads(s);const l=levels[s.level];
 for(const c of l.crystals){if(!s.collected[c.role]&&overlap(s.players[c.role],c)){s.collected[c.role]=true;s.events.push('collect')}}
 if(s.collected.every(Boolean)&&s.players.every(p=>overlap(p,l.exit)&&p.ground)){s.phase='won';s.events.push('win')}
 return s
}
function score(s){if(s.phase!=='won')return {stars:0,time:0,points:0};const l=levels[s.level];return {stars:s.falls===0&&s.time<=l.par?3:s.falls<=1?2:1,time:Math.round(s.time*100)/100,points:Math.max(100,1000-Math.round(s.time*8)-s.falls*150)}}
// Shared challenges encode self-reported targets, never authoritative scores.
function challengeTarget(hash){const m=/^#meydan=(solo|duo)-([123])-([1-9][0-9]{0,7})$/.exec(hash||'');if(!m)return null;const cs=Number(m[3]);if(cs>8640000)return null;return {mode:m[1],stars:Number(m[2]),time:cs/100}}
function challengeFragment(r,mode){const hash='#meydan='+mode+'-'+r.stars+'-'+Math.round(r.time*100);return challengeTarget(hash)?hash:''}
function compareTarget(r,target){return r.stars-target.stars||Math.round(target.time*100)-Math.round(r.time*100)}
return {W,H,STEP,levels,roles,make,begin,tick,active,solids,overlap,score,challengeTarget,challengeFragment,compareTarget}
});
