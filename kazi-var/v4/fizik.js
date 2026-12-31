/* Kazı Var V4: metres, seconds, kg. Independent fixed-step 3D physics. */
(function(g,f){const a=f(typeof module==='object'&&module.exports?require('../eserler.js'):g.KaziEser);if(typeof module==='object'&&module.exports)module.exports=a;else g.Kazi3Fizik=a})(globalThis,A=>{
'use strict';
const H=4.35,FLOOR=-1.25,DEPOT={x:0,z:5.55,y:.25,r:1.55},DT=1/120,TIME=75;
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),v=(x=0,y=0,z=0)=>({x,y,z}),copy=a=>v(a.x,a.y,a.z),len=a=>Math.hypot(a.x,a.y,a.z),dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y,a.z-b.z),flat=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z),add=(a,b,k=1)=>{a.x+=b.x*k;a.y+=b.y*k;a.z+=b.z*k;return a};
function rng(seed){let n=2166136261;for(const c of seed)n=Math.imul(n^c.charCodeAt(0),16777619);return()=>{n+=0x6D2B79F5;let t=n;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return ((t^t>>>14)>>>0)/4294967296}}
function layout(seed,pit){const r=rng(seed+'-'+pit),era=A.era(pit),a=[...era];for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}
 const cells=[];for(let j=0;j<3;j++)for(let i=0;i<4;i++)cells.push([i*2.75-4.125,j*2.55-2.65]);for(let i=cells.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[cells[i],cells[j]]=[cells[j],cells[i]]}
 const goals=a.slice(0,3).map(o=>o.id),objects=a.map((o,i)=>{const rad=.28+o.r*.013, x=cells[i][0]+(r()-.5)*.6,z=cells[i][1]+(r()-.5)*.5;return {uid:'a'+i,id:o.id,kind:o.kind,mass:o.mass,r:rad,fragile:o.fragile,buried:i===1||i===5||(pit>2&&i===6),p:v(x,FLOOR+rad,z),vel:v(),rot:v(0,r()*6.28,0),spin:v(),damage:0,state:'free'}});for(let j=0;j<4;j++){const r0=.43+r()*.25;objects.push({uid:'r'+j,id:null,kind:'rock',mass:3.2+r()*2,r:r0,fragile:false,buried:false,p:v(cells[8+j][0],FLOOR+r0,cells[8+j][1]),vel:v(),rot:v(r(),r()*6.28,r()),spin:v(),damage:0,state:'free'})}
 return {objects,goals}}
function start(seed,pit=0,carry={}){const l=layout(seed,pit);return {v:4,seed,pit,remaining:TIME,score:carry.score||0,finds:[...(carry.finds||[])],results:[...(carry.results||[])],pitScore:0,pitFinds:0,broken:carry.broken||0,gear:carry.gear||'none',goals:l.goals,found:[],objects:l.objects,anchor:v(0,H,0),trolleyVel:v(),target:v(0,H,0),hook:{p:v(0,H-.65,0),vel:v(),length:.65},held:null,phase:'aim',tension:0,elapsed:0,carry:0,events:[],brush:0,brushUid:null,ended:false}}
const body=s=>s.objects.find(o=>o.uid===s.held&&o.state==='held')||null;
function setTarget(s,x,z){if(s.ended||s.phase==='depositing'||!Number.isFinite(x)||!Number.isFinite(z))return false;s.target.x=clamp(x,-5.15,5.15);s.target.z=clamp(z,-3.95,DEPOT.z);return true}
function selected(s){let best=null,d=Infinity;for(const o of s.objects){if(o.state!=='free')continue;const q=flat(o.p,s.target);if(q<d&&q<o.r+.75){best=o;d=q}}return best}
function atDepot(s){const b=body(s);return !!b&&s.phase==='carry'&&flat(s.anchor,DEPOT)<.75&&flat(b.p,DEPOT)<.85&&b.p.y>DEPOT.y+.45&&Math.hypot(b.vel.x,b.vel.z)<1.7}
function event(s,type,o,more={}){s.events.push({type,id:o?.id,uid:o?.uid,kind:o?.kind,...more})}
function release(s,b){b.state='free';b.vel=copy(s.hook.vel);b.spin.y+=.6;s.held=null;s.phase='raising';event(s,'drop',b)}
function deliver(s,b){b.state='delivered';s.held=null;s.phase='raising';event(s,'deposit',b);if(b.id){const goal=s.goals.includes(b.id)&&!s.found.includes(b.id),p=Math.round(A.byId[b.id].points*(goal?2:1)*(1-.4*b.damage));s.score+=p;s.pitScore+=p;s.pitFinds++;if(!s.finds.includes(b.id))s.finds.push(b.id);if(goal)s.found.push(b.id);event(s,'find',b,{points:p,goal});}else{event(s,'rock',b);s.score+=15;s.pitScore+=15;} if(s.objects.every(o=>o.state==='delivered'||o.state==='broken'||!o.id))finish(s)}
function action(s){if(s.ended)return false;const b=body(s);if(b){if(s.phase==='depositing')return false;if(atDepot(s)){s.phase='depositing';s.target.x=DEPOT.x;s.target.z=DEPOT.z;event(s,'unload',b);return true}event(s,'hint',b,{message:'Teslim alanında yükü sabitle.'});return false}if(s.phase==='aim'){s.phase='lowering';event(s,'lower');return true}if(s.phase==='lowering'){s.phase='raising';event(s,'raise');return true}return false}
function brush(s){if(s.ended||s.phase!=='aim'||s.brush>0)return false;const b=selected(s);if(!b||!b.buried||flat(s.anchor,b.p)>1.35){event(s,'hint',null,{message:'Gömülü eseri seç ve vinci üzerine getir.'});return false}s.brush=.8;s.brushUid=b.uid;event(s,'brush',b);return true}
function drop(s){const b=body(s);if(!b||s.phase==='depositing')return false;release(s,b);return true}
function finish(s){if(s.ended)return;s.ended=true;s.phase='end';s.results.push({pit:s.pit,score:s.pitScore,finds:s.pitFinds,goals:s.found.length});event(s,'end')}
function damaged(s,b,energy){if(!b.fragile||energy<(s.gear==='cushion'?6:3.0)||s.elapsed-(b.impactAt??-10)<.16)return;b.impactAt=s.elapsed;b.damage=clamp(b.damage+(energy-(s.gear==='cushion'?4:2))*.061,0,1);if(b.damage>=1){b.state='broken';s.broken++;if(s.held===b.uid){s.held=null;s.phase='raising'}event(s,'break',b)}else if(energy>4.5)event(s,'damage',b,{damage:b.damage})}
function collide(s,a,b){const dx=b.p.x-a.p.x,dy=b.p.y-a.p.y,dz=b.p.z-a.p.z,d=Math.hypot(dx,dy,dz),sum=a.r+b.r;if(d<.001||d>=sum)return;const n=v(dx/d,dy/d,dz/d),ia=a.state==='held'?0.12/a.mass:1/a.mass,ib=b.state==='held'?.12/b.mass:1/b.mass,inv=ia+ib,k=(sum-d+.001)/inv;add(a.p,n,-k*ia);add(b.p,n,k*ib);const rel=(b.vel.x-a.vel.x)*n.x+(b.vel.y-a.vel.y)*n.y+(b.vel.z-a.vel.z)*n.z;if(rel<0){const j=-1.18*rel/inv;add(a.vel,n,-j*ia);add(b.vel,n,j*ib);a.spin.z-=n.x*j*.28;a.spin.x+=n.z*j*.28;b.spin.z+=n.x*j*.28;b.spin.x-=n.z*j*.28;if(-rel>1.2){damaged(s,a,-rel);damaged(s,b,-rel);if(-rel>2.3)event(s,'impact',a)}}}
function step(s,h=DT){if(s.ended)return;s.elapsed+=h;s.remaining=Math.max(0,TIME-s.elapsed);if(s.remaining<=0){finish(s);return}
 const hook=s.hook,b=body(s),load=b?.mass||0,spd=(s.gear==='motor'?4.7:3.7)/(1+load*.075)*(b&&s.phase==='raising'&&b.p.y<1.0?.20:1),acc=11/(1+load*.08);
 // Jerk-limited carriage: real x/z velocity, acceleration, braking.
 for(const k of ['x','z']){const diff=s.target[k]-s.anchor[k],wanted=clamp(diff*3,-spd,spd),dv=clamp(wanted-s.trolleyVel[k],-acc*h,acc*h);s.trolleyVel[k]+=dv;s.anchor[k]+=s.trolleyVel[k]*h;}
 s.anchor.x=clamp(s.anchor.x,-5.2,5.2);s.anchor.z=clamp(s.anchor.z,-4,DEPOT.z);
 if(s.brush>0){s.brush-=h;if(s.brush<=0){const o=s.objects.find(o=>o.uid===s.brushUid);if(o&&flat(s.anchor,o.p)<1.65){o.buried=false;event(s,'reveal',o)}s.brush=0;s.brushUid=null}}
 // Spool length in metres; hoisting speed depends on payload mass.
 if(s.phase==='depositing'&&b)hook.length=Math.min(4.1,hook.length+h*1.9);
 else if(s.phase==='lowering')hook.length=Math.min(5.6,hook.length+h*3.4);
 else hook.length=Math.max(.65,hook.length-h*(s.gear==='motor'?3.65:3.1)/(1+load*.22));
 // 3D pendulum: gravity + velocity damping + inelastic rope constraint. No planar lock.
 const prev=copy(hook.p);hook.vel.y-=9.81*h;const guide=s.phase==='depositing'?5:s.phase==='lowering'?3.5:0;hook.vel.x+=(s.anchor.x-hook.p.x)*guide*h;hook.vel.z+=(s.anchor.z-hook.p.z)*guide*h;hook.vel.x*=Math.exp(-(1.04+guide*.6)*h);hook.vel.z*=Math.exp(-(1.04+guide*.6)*h);hook.vel.y*=Math.exp(-.18*h);add(hook.p,hook.vel,h);
 const delta=v(hook.p.x-s.anchor.x,hook.p.y-H,hook.p.z-s.anchor.z),d=len(delta);if(d>hook.length&&d>.00001){const n=v(delta.x/d,delta.y/d,delta.z/d),ext=d-hook.length;add(hook.p,n,-ext);const outward=hook.vel.x*n.x+hook.vel.y*n.y+hook.vel.z*n.z;if(outward>0)add(hook.vel,n,-outward);s.tension=s.tension*.94+.06*clamp((load+.45)*(9.81+ext/(h*h)*.024)/55,0,1.4)}
 else s.tension*=.975;
 hook.vel.x=(hook.p.x-prev.x)/h;hook.vel.y=(hook.p.y-prev.y)/h;hook.vel.z=(hook.p.z-prev.z)/h;
 const hookFloor=hook.p.z>4.30?.42:FLOOR+.18;if(hook.p.y<hookFloor){hook.p.y=hookFloor;hook.vel.y=0;if(s.phase==='lowering')s.phase='raising'}
 // Contact at hook's jaws, not camera/view. Capture only physically exposed, reachable bodies.
 if(s.phase==='lowering'&&!b){let candidate=null,min=Infinity;for(const o of s.objects){if(o.state!=='free'||o.buried)continue;const p=v(o.p.x,o.p.y+o.r*.7,o.p.z);const q=dist(hook.p,p);const reach=o.r*.62+(s.gear==='magnet'&&A.byId[o.id]?.metal? .38:.23);if(q<reach&&q<min){candidate=o;min=q}}
 if(candidate){candidate.state='held';candidate.vel=copy(hook.vel);s.held=candidate.uid;s.phase='raising';event(s,'grab',candidate)}else if(hook.length>=5.59){s.phase='raising';event(s,'miss')}}
 const held=body(s);
 for(const o of s.objects){if(o.state==='delivered'||o.state==='broken'||o.buried)continue;
  const prior=copy(o.p);o.vel.y-=9.81*h;const drag=Math.exp(-.7*h);o.vel.x*=drag;o.vel.z*=drag;add(o.p,o.vel,h);
  if(o===held){const goal=v(hook.p.x,hook.p.y-o.r*.86-.12,hook.p.z),d2=v(goal.x-o.p.x,goal.y-o.p.y,goal.z-o.p.z); // compliant claw constraint
   add(o.p,d2,.43);o.vel.x=clamp((o.p.x-prior.x)/h,-8,8);o.vel.y=clamp((o.p.y-prior.y)/h,-8,8);o.vel.z=clamp((o.p.z-prior.z)/h,-8,8);
   o.spin.x+=clamp(-o.vel.z*.08-o.rot.x*.3,-2,2)*h;o.spin.z+=clamp(o.vel.x*.08-o.rot.z*.3,-2,2)*h;
  }
  const fy=o.p.z>4.30?DEPOT.y:FLOOR,impact=-o.vel.y;
  if(o.p.y-o.r<fy){o.p.y=fy+o.r;if(o.vel.y<0)o.vel.y=-o.vel.y*.17;o.vel.x*=Math.exp(-6*h);o.vel.z*=Math.exp(-6*h);if(impact>2.7)damaged(s,o,impact);if(impact<.23)o.vel.y=0;if(o.state==='delivering'&&flat(o.p,DEPOT)<DEPOT.r+.35&&o.state!=='broken'){deliver(s,o);continue}}
  for(const [k,min,max] of (o.p.y<.65+o.r?[['x',-5.9+o.r,5.9-o.r],['z',-4.5+o.r,6.55-o.r]]:[['x',-7.6,7.6],['z',-6.0,7.8]]))if(o.p[k]<min||o.p[k]>max){const a=Math.abs(o.vel[k]);o.p[k]=clamp(o.p[k],min,max);o.vel[k]*=-.24;damaged(s,o,a)}
  for(const k of ['x','y','z']){o.rot[k]+=o.spin[k]*h;o.spin[k]*=Math.exp(-2*h)}
 }
 if(s.phase==='depositing'&&held&&held.p.y<=DEPOT.y+held.r+.16){held.state='delivering';held.vel.y=Math.max(-1.2,held.vel.y);s.held=null;s.phase='raising';event(s,'release',held)}
 const active=s.objects.filter(o=>!o.buried&&['free','held','delivering'].includes(o.state));for(let i=0;i<active.length;i++)for(let j=i+1;j<active.length;j++)collide(s,active[i],active[j]);
 if(s.phase==='raising'&&hook.length<=.651){s.phase=s.held?'carry':'aim';if(!s.held)event(s,'ready')}
 if(held&&s.tension>1.16&&s.phase==='carry'&&flat(s.anchor,held.p)>1.65){damaged(s,held,4.8*h*15)}
}
function advance(s,dt){s.carry+=clamp(dt,0,.25);while(s.carry>=DT){step(s);s.carry-=DT}}
function drain(s){return s.events.splice(0)}
function valid(s){return s?.v===4&&typeof s.seed==='string'&&s.seed.length<=64&&Number.isInteger(s.pit)&&s.pit>=0&&s.pit<5&&Number.isFinite(s.remaining)&&s.remaining>=0&&s.remaining<=TIME&&Number.isFinite(s.elapsed)&&s.elapsed>=0&&s.elapsed<=TIME+.1&&Array.isArray(s.objects)&&s.objects.length===12&&s.objects.every(o=>o&&['free','held','delivering','broken','delivered'].includes(o.state)&&Number.isFinite(o.r)&&o.r>.1&&o.r<1.5&&Number.isFinite(o.mass)&&o.mass>0&&o.mass<=8&&['p','vel','rot','spin'].every(k=>o[k]&&['x','y','z'].every(a=>Number.isFinite(o[k][a])&&Math.abs(o[k][a])<1000))&&(!o.id||A.byId[o.id]))&&['anchor','target','trolleyVel'].every(k=>s[k]&&['x','y','z'].every(a=>Number.isFinite(s[k][a])))&&s.hook&&['p','vel'].every(k=>s.hook[k]&&['x','y','z'].every(a=>Number.isFinite(s.hook[k][a])))&&s.hook.length>=.64&&s.hook.length<=5.61&&['aim','lowering','raising','carry','depositing','end'].includes(s.phase)&&Array.isArray(s.finds)&&s.finds.every(id=>A.byId[id])&&Array.isArray(s.goals)&&s.goals.length===3&&s.goals.every(id=>A.byId[id])&&Array.isArray(s.found)&&s.found.every(id=>s.goals.includes(id))&&Array.isArray(s.results)&&s.results.length<=5&&Number.isFinite(s.score)&&s.score>=0&&s.score<50000&&Number.isFinite(s.carry)&&s.carry>=0&&s.carry<1}
return {H,FLOOR,DEPOT,DT,TIME,v,clamp,len,dist,flat,rng,layout,start,setTarget,selected,body,atDepot,action,brush,drop,step,advance,drain,valid,finish};
});
