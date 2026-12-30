'use strict';
const Derbi=(()=>{
const width=960,dt=1/120,G=1510,R=20,line=66,H=149;
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x));
const clubs=['Fırın Sokağı','Çınar Yokuşu','Pazar Aralığı','Okul Sokağı','İstasyon Caddesi'];
const botNames=['Çaylak','Usta','Efsane'];
function reset(s){
 s.p=[0,1].map(i=>({i,d:i?-1:1,x:i?714:246,y:0,v:0,vy:0,jump:0,shot:0,lock:0,kick:0,land:0,step:0,think:0,axis:0}));
 s.second=null;
 s.b={x:480,y:215,v:0,vy:0,angle:0,last:-1,hot:0,kind:'',hits:[0,0],age:0,post:-10};
 if(s.team){
   s.p.push({...s.p[0],i:2,x:120},{...s.p[1],i:3,x:840});
   s.b.hits.push(0,0)
 }
 s.b.v=((s.score[0]+s.score[1])%2?1:-1)*(38+Math.floor(rnd(s)*89));if(s.duo)s.b.v=0;s.phase='ready';s.wait=1.00;s.dead=0;s.bird=null;s.next=Math.max(2,8-(s.age%8));
}
function fresh({duo=false,level=1,street=0,bird=true,cup=false,team=false,seed=1}={}){
 const s={team,duo,level,street,cup,seed,score:[0,0],shots:[0,0],saves:[0,0],time:cup?45:60,target:cup?3:5,extra:false,birdOn:bird,freeze:0,events:[],winner:-1,goals:[],age:0};
 reset(s);return s
}
function rnd(s){s.seed=(Math.imul(s.seed,1664525)+1013904223)>>>0;return s.seed/4294967296}
function emit(s,type,x,y,i=-1){s.events.push({type,x,y,i})}
function bot(s,i){
 const p=s.p[i],b=s.b,L=s.level,d=p.d,dist=(b.x-p.x)*d,home=i?870:90;
 p.think-=dt;let jump=false,shoot=false;
 if(p.think<=0){
  p.think=[.185,.108,.065][L]*(.85+rnd(s)*.32);
  let dest=b.x+b.v*[.04,.12,.16][L]-d*(25+18*rnd(s));
  if(s.street===1&&Math.abs(b.x-home)>515&&Math.abs(b.v)>30)dest=home+d*235;
  if(s.street===2)dest+=d*30;
  if(s.street===4&&b.v*d< -300)dest=home+d*103;
  if(s.time<35&&s.score[1]<s.score[0]&&i===1)dest=b.x-d*25;
  if(b.y>165&&b.v*d<0)dest=b.x+b.v*.21-d*48;
  if(dist<0)dest=b.x-d*44;if(L>0&&b.v*d< -500&&dist<285&&dist>120)dest=p.x-d*58;
  if(b.x*d<home*d)dest=home;
  if(Math.abs(b.v)<125||dist<15)dest=b.x-d*32;
  if(dist<5&&dist>-95)dest=p.x;if(dist<-95)dest=home;
  dest+=([52,24,8][L])*(rnd(s)-.5);
  p.axis=Math.abs(dest-p.x)<12?0:Math.sign(dest-p.x);
  const soon=dist+b.v*d*.12;
  jump=p.y===0&&((b.y>68&&b.y<278&&soon>-40&&soon<136&&rnd(s)<[.25,.56,.86][L])||(Math.abs(s.p[1-i].x-p.x)<95&&b.y>40&&rnd(s)<.21));
  shoot=dist> -92&&dist<112&&b.y-p.y<117&&rnd(s)<[.34,.72,.94][L]
 }
 return {axis:p.axis,jump,shoot,lob:s.street===3||dist>0&&d*(s.p[1-i].x-p.x)>125&&d*(s.p[1-i].x-p.x)<495||s.street===0&&s.age%2<.75}
}
// Üçer atış, ardından eşit sayıda atışla ani ölüm.
function penalty(s,inputs){
 const n=s.attempt||0,side=n%2,d=side?-1:1,k=s.p[1-side],a=s.p[side],b=s.b;
 if(!s.pen){
  s.pen='aim';s.time=4;s.phase='play';s.wait=0;
  Object.assign(a,{x:480-d*44,y:0,kick:0});Object.assign(k,{x:480+d*380,y:0,vy:0});
  Object.assign(b,{x:480,y:R,v:0,vy:0});s.scorer=-1
 }
 s.age+=dt;s.time=Math.max(0,s.time-dt);a.kick=Math.max(0,a.kick-dt);
 if(inputs[1-side]?.jump&&k.y===0)k.vy=595;
 k.vy-=G*dt;k.y=Math.max(0,k.y+k.vy*dt);
 if(s.pen==='aim'&&(inputs[side]?.shoot||!s.time)){
   s.pen='shot';s.shots[side]++;a.kick=.22;
   b.v=d*825;b.vy=inputs[side]?.lob?586:420;
   emit(s,'kick',b.x,b.y,side)
 }
 if(s.pen==='shot'){
   b.vy-=G*dt;b.x+=b.v*dt;b.y=Math.max(R,b.y+b.vy*dt);b.angle+=b.v*dt/R;
   const save=Math.abs(b.x-k.x)<34&&b.y>=k.y-12&&b.y<k.y+113;
   if(save||Math.abs(b.x-480)>426){
    if(save){s.saves[1-side]++;emit(s,'save',b.x,b.y,1-side)}
    else{s.scorer=side;s.score[side]++;s.goals.push({i:side,kind:'Penaltı'});emit(s,'goal',b.x,b.y,side)}
    s.pen='rest';s.wait=1.05;s.phase='goal'
   }
 }else if(s.pen==='rest'&&(s.wait-=dt)<=0){
   s.attempt=n+1;s.pen='';
   if(s.attempt>=6&&s.attempt%2===0&&s.score[0]!==s.score[1]){
    s.phase='end';s.winner=+(s.score[1]>s.score[0]);emit(s,'end',480,200,s.winner)
   }
 }
}
function tick(s,inputs=[]){
 s.events.length=0;if(s.phase==='end')return;
 if(s.rule==='penalty')return penalty(s,inputs);
 if(s.freeze>0){s.freeze-=dt;return}
 if(s.phase==='goal'){
  if((s.wait-=dt)<=0){
   if(s.extra||Math.max(...s.score)>=s.target){s.phase='end';s.winner=s.score[0]>s.score[1]?0:1;emit(s,'end',480,200,s.winner)}
   else reset(s)
  }return
 }
 if(s.phase==='ready'){s.wait-=dt;if(s.wait>0)return;s.phase='play';emit(s,'start',480,200)}
 s.age+=dt;
 if(!s.extra&&(s.time=Math.max(0,s.time-dt))===0){
  if(s.score[0]!==s.score[1]){s.phase='end';s.winner=+(s.score[1]>s.score[0]);emit(s,'end',480,200,s.winner);return}
  s.extra=true;emit(s,'extra',480,200)
 }
 let b=s.b;
 for(let p of s.p){
  let i=p.i,c=inputs[i]||{},axis=clamp(c.axis||0,-1,1);
  p.lock=Math.max(0,p.lock-dt);p.kick=Math.max(0,p.kick-dt);p.land=Math.max(0,p.land-dt);
  p.nod=Math.max(0,(p.nod||0)-dt);p.jump=c.jump?.16:p.jump-dt;if(c.shoot){p.shot=.16;p.lob=c.lob;p.pass=!!c.pass}else p.shot-=dt;
  if(s.party){
    p.trick=Math.max(0,(p.trick||0)-dt);
    p.dive=Math.max(0,(p.dive||0)-dt);
    const near=Math.abs(p.x-b.x)<102&&b.y<90;
    const reverse=axis&&axis*p.lastDir===-1;
    if(!p.y&&!p.lock&&!p.trick&&near&&reverse&&!c.shoot&&!c.jump&&Math.abs(b.v)<390){
      // Yön değiştirince topu destek ayağından diğer ayağa kaldır.
      b.v=axis*295;b.vy=402;b.kind='Çalım';b.hits[i]=.27;
      p.trick=.5;p.kick=.14;p.shot=0;emit(s,'touch',p.x,p.y,i%2)
    }
    if(axis)p.lastDir=axis;
    if(!p.y&&c.jump&&Math.abs(p.x-(p.d>0?85:875))<118&&b.v*p.d< -460&&Math.abs(b.x-p.x)<215){
      p.dive=.24;p.v=p.d*420
    }
    if(!p.y&&near&&!p.lock&&!p.pass&&c.shoot&&axis*p.d<0){
      p.shot=0;p.lock=.19;p.kick=.16;
      if(!p.trick&&b.y<58){b.v=-p.d*100;b.vy=462;b.hits[i]=.29;b.kind='Sektirme';p.trick=.5;emit(s,'touch',p.x,0,i%2)}
    }
  }
  if(p.jump>0&&p.y===0){p.vy=625;p.jump=0;emit(s,'jump',p.x,0,i)}
  let speed=(!s.duo&&i===1?[199,262,322][s.level]:322);
  if(s.rule==='narrow')speed=390;
  if(s.party && c.shoot && axis*p.d<0 && !p.lock && p.y>35)p.flip=.28;
  p.flip=Math.max(0,(p.flip||0)-dt);
  if(s.party && c.shoot && axis*p.d>0 && !p.y && Math.abs(b.x-p.x)<125 && b.v*p.d< -430 && !p.lock){
    p.v=p.d*510;p.slide=.18
  }
  p.slide=Math.max(0,(p.slide||0)-dt);
  if(s.field===3 && !axis && !p.y)p.v-=dt*145;
  p.v+=clamp(axis*speed-p.v,-dt*(p.y?1900:s.field===6?660:3300),dt*(p.y?1900:s.field===6?660:3300));
  p.x=clamp(p.x+p.v*dt,85,875);p.step+=Math.abs(p.v)*dt*.055;
  p.vy-=G*dt;p.y+=p.vy*dt;
  if(p.y<0){if(p.vy<-260){p.land=.13;emit(s,'land',p.x,0,i)}p.y=p.vy=0}
 }
 const [a,z]=s.p;
 if(s.team)for(let j=2;j<4;j++)for(let h=0;h<j;h++){
  let u=s.p[h],v=s.p[j],dx=v.x-u.x;
  if(Math.abs(dx)<44&&Math.abs(v.y-u.y)<68){
   let off=(Math.sign(dx)||1)*(44-Math.abs(dx))*.5;
   v.x=clamp(v.x+off,85,875);u.x=clamp(u.x-off,85,875)
  }
 }
 if(s.field===4&&b.y>50)b.v+=Math.cos(s.age*.65)*dt*215;
 if(Math.abs(a.x-z.x)<(s.team?44:58)&&Math.abs(a.y-z.y)<(s.team?68:89)){
  let m=clamp((a.x+z.x)/2,114,846),d=a.x>z.x?-1:1;a.x=m-d*(s.team?22:29);z.x=m+d*(s.team?22:29)
 }
 if(s.rule==='double'&&!s.second)s.second={...b,y:395,v:185,hits:b.hits.slice()};
 advance(s,b,inputs,a,z);
 if(s.second&&s.phase==='play')advance(s,s.second,inputs,a,z)
}
function advance(s,b,inputs,a,z){
 b.age+=dt;b.hot=Math.max(0,b.hot-dt);b.post-=dt;b.vy-=G*dt;b.v*=.9995;b.x+=b.v*dt;b.y+=b.vy*dt;b.angle+=b.v*dt/R;
 if(b.y<R){b.y=R;if(b.vy<-160)emit(s,'wall',b.x,b.y);b.vy=b.vy<-82?-b.vy*.68:0;b.v*=b.vy?.89:.985}
 if(s.rule==='narrow'&&b.y>H&&b.y<300&&(b.x<170||b.x>790)){b.x=clamp(b.x,170,790);b.v*=-.93}
 if(b.y>444){b.y=444;b.vy=-Math.abs(b.vy)*.7}
 for(let i=0;i<2;i++){
  let x=i?width-line:line,dx=b.x-x,dy=b.y-H,len=Math.hypot(dx,dy)||.01;
  if(len<R+6){let u=dx/len,v=dy/len,t=b.v*u+b.vy*v;b.x=x+u*(R+6);b.y=H+v*(R+6);if(t<0){b.v-=1.86*t*u;b.vy-=1.86*t*v;if(b.post<0){if(s.rule==='post'&&b.last===1-i){
    s.score[1-i]++;s.scorer=1-i;s.phase='goal';s.wait=1.3;s.goals.push({i:1-i,kind:'Direk'});emit(s,'goal',x,H,1-i);return
   }
   emit(s,'post',x,H);b.post=.22;s.freeze=.025}}}
 }
 if((b.x<line-R||b.x>width-line+R)&&b.y<H){
  const i=+(b.x<480);let worth=s.rule==='volley'&&['Vole','Röveşata'].includes(b.kind)&&b.last===i?2:1;
  if(s.rule==='post'||s.rule==='head'&&(!['Kafa','Zirve kafası'].includes(b.kind)||b.last!==i)){
    b.x=i?line+R:width-line-R;b.v=i?390:-390;b.vy=460;emit(s,'post',b.x,b.y);return
  }
  s.score[i]+=worth;s.phase='goal';s.wait=1.60;s.scorer=i;
  let kind=b.last===1-i&&b.kind!=='save'?'Kendi kalesine':b.post>-.65&&b.post> -b.age?'Direkten içeri':b.last===i&&b.age<1.65?b.kind:'';
  s.goals.push({i,kind,time:s.time,worth,player:b.player,assist:b.last===i&&b.passer!=null&&b.passer%2===i&&s.age-b.passTime<4&&b.passer!==b.player?b.passer:null});emit(s,'goal',b.x,b.y,i);return
 }
 if(b.y>=H&&(b.x<line||b.x>width-line)){b.x=clamp(b.x,line,width-line);b.v*=s.field===0?-.98:-.83;emit(s,'wall',b.x,b.y)}
 let candidates=s.p.filter(p=>p.shot>0&&!p.lock&&Math.abs(b.x-p.x)<98&&b.y-p.y<101&&b.y-p.y> -14);
 if(candidates.length===2&&candidates.includes(a)&&candidates.includes(z)&&Math.abs(Math.abs(a.x-b.x)-Math.abs(z.x-b.x))<3){
  b.last=-1;b.passer=null;b.v=0;b.vy=786;b.y+=15;for(let p of s.p){p.shot=0;p.kick=.21;p.lock=.3;b.hits[p.i]=.17}emit(s,'clash',b.x,b.y);s.freeze=.055
 }else if(candidates.length){
  const p=candidates.sort((a,b2)=>Math.abs(a.x-b.x)-Math.abs(b2.x-b.x))[0],i=p.i%2;
  const volley=p.y>15,far=Math.abs((i?line:width-line)-b.x),boost=Math.max(0,p.v*p.d);
  b.v=p.d*((volley?920:770)+boost*.4);b.vy=volley?clamp(117-(b.y-100)*1.7+far*.26,-270,380):p.lob?647:clamp(165+far*.61-b.y*.52,165,595);
  b.kind=volley?'Vole':p.lob?'Aşırtma':boost>220?'Sert şut':'Şut';if(p.flip){b.kind='Röveşata';b.v*=1.14;b.vy=100}
  if(b.last!==i)b.passer=null;
  if(s.team&&p.pass){
    let mate=s.p[p.i^2];b.v=(mate.x-b.x)/.56;b.vy=410;b.kind='Pas';b.passer=p.i;b.passTime=s.age
  }
  b.player=p.i;b.last=i;b.hot=volley?.48:.32;b.hits[p.i]=.18;b.age=0;b.post=-10;p.lock=.39;p.kick=.22;p.shot=0;if(b.kind!=='Pas')s.shots[i]++;
  emit(s,volley?'volley':'kick',b.x,b.y,i);s.freeze=volley?.052:.032
 }
 // Equal aerial challenges rebound vertically, independent of iteration order.
 if(s.p.every(p=>p.y>10&&b.hits[p.i]<=0&&Math.hypot(b.x-p.x,b.y-p.y-92)<54&&b.y-p.y>60)&&Math.abs(Math.abs(a.x-b.x)-Math.abs(z.x-b.x))<5){
  b.v=0;b.vy=640;b.hot=.14;b.last=-1;b.hits=s.p.map(()=>.17);b.kind='';s.freeze=.035;emit(s,'clash',b.x,b.y)
 }
 for(let p of s.p){
  let i=p.i%2;if((b.hits[p.i]-=dt)>0)continue;
  let dx=b.x-p.x,dy=b.y-(p.y+(s.team?68:92)),len=Math.hypot(dx,dy);
  if(len<(s.team?39:54)&&dy> -32&&dx*p.d> -35){
   let passive=!p.y&&Math.abs(p.v)<45,front=dx*p.d>=-34,travel=front?p.d:Math.sign(dx)||p.d;
   b.v=travel*(passive?.24:p.y>0?1:.67)*clamp(355+Math.abs(p.v)*.87+Math.abs(dx)*2,420,865);
   b.vy=passive?147:clamp(257+Math.max(0,p.vy)*.4+dy*3,185,710);const peak=p.y>115&&Math.abs(p.vy)<132&&dx*p.d>=0&&dy>=-5;
   if(peak){
    // Aim below the bar. Once struck, the ball still collides normally.
    const flight=clamp(Math.abs((i?line:width-line)-b.x)/872,.18,1);
    b.v=p.d*872;b.vy=clamp((85-b.y)/flight+G*flight*.5,-540,565);s.freeze=.048
   }
   if(b.last!==i)b.passer=null;p.nod=peak?.2:.13;b.kind=peak?'Zirve kafası':'Kafa';b.player=p.i;b.last=i;b.age=0;b.post=-10;b.hits[p.i]=.17;b.hot=peak?.51:.2;s.shots[i]++;emit(s,peak?'peak':'head',b.x,b.y,i)
  }else if(Math.abs(dx)<(p.dive?73:s.team?37:46)&&b.y>p.y-8&&b.y<p.y+(s.team?57:82)){
   let d=Math.sign(dx)||p.d,save=Math.abs(b.v)>570&&b.v*p.d<0;
   b.x=p.x+d*(p.dive?73:s.team?37:46);b.v=d*(save?300:d*p.d<0?70:Math.max(87,Math.abs(p.v)*.92));b.vy=d*p.d<0?335:save?265:Math.max(92,b.vy*.48);
   if(b.last!==i)b.passer=null;b.player=p.i;b.last=i;b.kind=save?'save':'Plase';b.age=0;b.hits[p.i]=.09;b.hot=0;if(save)s.saves[i]++;emit(s,save?'save':'touch',b.x,b.y,i)
  }
 }
 if(s.birdOn&&!s.bird&&(s.next-=dt)<0){s.bird={x:480,y:292,t:0};emit(s,'bird',480,292)}
 if(s.bird){let k=s.bird;k.t+=dt;k.y=291+Math.cos(k.t*3)*12;if(k.t>.7&&Math.hypot(k.x-b.x,k.y-b.y)<53){b.vy=-Math.max(300,Math.abs(b.vy)*.9);b.v*=.9;emit(s,'birdhit',k.x,k.y);k.t=5}
 if(k.t>4){s.bird=null;s.next=12}}
 if(Math.abs(b.v)<62&&b.y<60&&(!s.duo||s.p.some(p=>Math.abs(p.x-b.x)<155)))b.still=(b.still||0)+dt;else b.still=0;
 if(b.still>1.3){b.vy=693;b.v=(480-b.x)*.7;b.still=0;emit(s,'clash',b.x,b.y)}
}
return {fresh,tick,bot,dt,clubs,botNames}
})();if(typeof module!=='undefined')module.exports=Derbi;

