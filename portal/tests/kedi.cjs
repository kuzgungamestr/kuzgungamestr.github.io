const assert=require('node:assert/strict'),M=require('../../kedi-kuyrugu/motor.js'),D=require('../../kedi-kuyrugu/dunya.js');
for(let seed=0;seed<500;seed++){const s=M.create({seed});assert.equal(s.cats.length,44);assert.equal(s.cats.filter(c=>c.special!==null).length,1);assert(s.cats.every(c=>D.walk(c.x,c.y,14)));assert.equal(new Set(s.cats.map(c=>c.id)).size,44);assert.deepEqual(s.cats,M.create({seed}).cats)}
assert.equal(new Set(Array.from({length:24},(_,i)=>M.dailyCat(new Date(Date.UTC(2026,11,1+i)).toISOString().slice(0,10)))).size,24);
function stepToward(s,x,y,seconds){for(let i=0;i<Math.round(seconds*60);i++){M.steer(s,x-s.player.x,y-s.player.y);M.step(s)}}
let s=M.create({seed:42});stepToward(s,391,650,1.85);assert(s.tail.length>=3);assert.equal(s.score,0);stepToward(s,391,925,2.2);assert(s.score>0);assert(s.trips>=1);assert(s.savedCats>=3);assert(s.longest>=3);
let total=0,positive=0,max=0;
for(let seed=0;seed<200;seed++){const s=M.create({seed}),r=D.rng(seed+45);for(let i=0;i<5400;i++){if(i%120===0){let a=r()*Math.PI*2;M.steer(s,Math.cos(a),Math.sin(a))}M.step(s);assert(D.walk(s.player.x,s.player.y,13));}assert(s.done);assert.equal(s.t,90);assert.equal(s.savedCats,s.cats.filter(c=>c.saved).length);assert(s.cats.filter(c=>c.follow).length===s.tail.length);assert(s.score>=s.savedCats);total+=s.score;positive+=s.score>0;max=Math.max(max,s.score)}
console.log('500 deterministic maps; 200 full simulated random rounds; real steering route',s.score,s.savedCats,s.trips,'random',positive,total/200,max)
const ring=M.create({seed:42});const center=D.ROOF,rad=49;
ring.player={x:center.x+rad,y:center.y,a:Math.PI/2};ring.target=Math.PI/2;ring.trace=[{...ring.player,d:0}];
for(let i=0;i<14;i++)M.gather(ring,ring.cats[i]);ring.bird='stolen';ring.dropAt=100;
for(let n=0;n<400&&ring.bird!=='returned';n++){let a=Math.atan2(ring.player.y-center.y,ring.player.x-center.x)+.24;M.steer(ring,center.x+Math.cos(a)*rad-ring.player.x,center.y+Math.sin(a)*rad-ring.player.y);M.step(ring)}
assert.equal(ring.bird,'returned');assert.equal(ring.tail.length,14);assert(ring.events.some(e=>e.type==='balik'));
const dog=M.create({seed:77});dog.player={x:D.DOG.x+20,y:D.DOG.y+15,a:0};dog.trace=[{...dog.player,d:0}];for(let i=0;i<10;i++)M.gather(dog,dog.cats[i]);M.step(dog);assert(dog.dogAwake);assert.equal(dog.tail.length,5);assert.equal(dog.events.filter(e=>e.type==='hav').length,1);M.step(dog);assert.equal(dog.events.filter(e=>e.type==='hav').length,1);
console.log('Closed-loop bird recovery, dog scattering and no duplicate bark PASS');
// Do not automatically steer away when a direct wall hit blocks the child.
for(let seed=0;seed<100;seed++){
 const idle=M.create({seed});for(let i=0;i<5400;i++){M.step(idle);assert.equal(idle.target,-Math.PI/2)}
 assert.equal(idle.score,0,'never award a player for doing nothing');assert(idle.done)
}
const wall=M.create({seed:2});wall.player={x:14.1,y:400,a:Math.PI};wall.target=Math.PI;for(let n=0;n<60;n++)M.step(wall);assert(Math.abs(wall.player.x-14.1)<1);assert.equal(wall.target,Math.PI);M.steer(wall,0,-1);for(let n=0;n<60;n++)M.step(wall);assert(wall.player.y<380);
console.log('100 idle rounds score zero; blocked direction stays controlled and re-steer recovers PASS');
const K=require('../../kedi-kuyrugu/kayit.js'),fs=require('node:fs'),path=require('node:path');
let mem=new Map(),store={getItem:k=>mem.get(k),setItem:(k,v)=>mem.set(k,v)};
let a=K.blank(),s1={score:77,trips:2,savedCats:9,day:'2026-12-26',specials:[12]};K.save(store,K.finish(a,s1,'daily'));
let b=K.finish(K.load(store),{...s1,score:15,trips:1,savedCats:3,specials:[3]},'daily');K.save(store,b);assert.equal(K.load(store).best,77);assert.equal(b.days[s1.day],77);assert.deepEqual(b.album,[12,3]);assert.equal(b.totalTrips,3);assert.equal(b.totalCats,12);
let c=K.finish(b,{...s1,score:99,specials:[1]},'practice');assert.equal(c.best,99);assert.deepEqual(c.album,[12,3]);assert.equal(c.days[s1.day],77);assert.deepEqual(K.parse(K.challenge(42,77,s1.day)),{seed:42,score:77,day:s1.day});assert.equal(K.parse('#kedi=4294967296.1.2026-12-26'),null);
const root=path.resolve(__dirname,'../..');const html=fs.readFileSync(path.join(root,'kedi-kuyrugu/index.html'),'utf8');assert(html.includes('data-sound-profile="kedi"'));assert(html.includes('data-imza'));assert(html.includes('/portal/sayac.js'));assert(fs.existsSync(path.join(root,'kedi-kuyrugu/paylasim.jpg')));
console.log('Daily first result, record/album accumulation, challenge links and game entry PASS');
// The rebuilt roof has a visibly passable ring for 8, 10 and 12 cats.
for(const [count,rad] of [[8,43],[10,55],[12,65],[17,75]]){
 const s=M.create({seed:42}),center=D.ROOF;
 s.player={x:center.x+rad,y:center.y,a:Math.PI/2};s.target=Math.PI/2;s.trace=[{...s.player,d:0}];
 for(let i=0;i<count;i++)M.gather(s,s.cats[i]);s.bird='stolen';s.dropAt=100;
 for(let i=0;i<500&&s.bird!=='returned';i++){let a=Math.atan2(s.player.y-center.y,s.player.x-center.x)+.24;M.steer(s,center.x+Math.cos(a)*rad-s.player.x,center.y+Math.sin(a)*rad-s.player.y);M.step(s)}
 assert.equal(s.bird,'returned',`counterplay with ${count} cats`);assert(s.fishReturn);assert.equal(s.events.filter(e=>e.type==='balik').length,1);assert(s.tail.length>=count);
}
let w=M.create({seed:22});for(let i=0;i<8;i++)M.gather(w,w.cats[i]);w.birdAt=0;w.player={x:391,y:560,a:0};w.target=0;w.trace=[{...w.player,d:0}];M.step(w);assert(w.birdWarn>=0);assert.equal(w.bird,'waiting');assert(w.events.some(e=>e.type==='kanat'));
for(let i=0;i<45;i++)M.step(w);assert.equal(w.bird,'stolen');assert(w.birdFlight&&w.birdFlight.start>=w.birdWarn+.71);assert.equal(w.events.filter(e=>e.type==='gakKiz').length,1);
const d=M.create({seed:55});for(let i=0;i<6;i++)M.gather(d,d.cats[i]);const original=d.tail.map(k=>k.id);M.deposit(d);assert.equal(d.score,36);assert.equal(d.savedCats,6);assert.deepEqual(d.depositFlight.cats.map(k=>k.id),original);assert.equal(d.tail.length,0);assert.equal(d.depositFlight.savedBefore,0);
console.log('Rebuilt: 8/10/12/17-cat counterplay, warning/flight chronology, physical deposit snapshot PASS');

const stranded=M.create({seed:12});stranded.player={x:391,y:550,a:0};stranded.target=0;for(let i=0;i<9;i++)M.gather(stranded,stranded.cats[i]);stranded.bird='stolen';stranded.birdFlight={start:0,from:{...stranded.player}};stranded.t=2;stranded.dropAt=0;M.step(stranded);assert.equal(stranded.tail.length,8);assert.equal(stranded.bird,'stolen');M.release(stranded,5);M.step(stranded);assert.equal(stranded.bird,'returned');assert(stranded.fishReturn.forced);assert(M.gather(stranded,stranded.cats[20]));console.log('Stolen fish cannot strand a too-short tail: recorded return, gathering resumes PASS');

{const guide=M.create({seed:42});const rc=D.ROOF,rad=44;guide.player={x:rc.x+rad,y:rc.y,a:Math.PI/2};guide.target=Math.PI/2;guide.trace=[{...guide.player,d:0}];for(let i=0;i<8;i++)M.gather(guide,guide.cats[i]);guide.bird='stolen';guide.birdFlight={start:0,from:{...guide.player}};guide.dropAt=100;let observed=false;for(let i=0;i<600&&guide.bird!=='returned';i++){let a=Math.atan2(guide.player.y-rc.y,guide.player.x-rc.x)+.23;M.steer(guide,rc.x+Math.cos(a)*rad-guide.player.x,rc.y+Math.sin(a)*rad-guide.player.y);M.step(guide);observed ||= Math.abs(guide.ringArc)>1}assert(observed);assert.equal(guide.bird,'returned');assert(!guide.fishReturn.forced);console.log('Eight-cat guided ring fills and returns fish without pixel-perfect crossing PASS');}
