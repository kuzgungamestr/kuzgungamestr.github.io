const fs=require('node:fs'),assert=require('node:assert/strict');
const {PGlite}=require(process.env.PGTEST_MODULE||'@electric-sql/pglite');
const M=require('../../mangala-oyna/engine.js');
(async()=>{
 const db=new PGlite();
 await db.exec("create role anon; create role authenticated; create role service_role bypassrls; create schema auth; create table auth.users(id uuid primary key); grant usage on schema public to anon,authenticated,service_role;");
 for(const n of ['schema-candidate.sql','guest-candidate.sql','mangala-room-candidate.sql'])await db.exec(fs.readFileSync(n,'utf8'));
 await db.exec('set role service_role');
 const {makeHandler}=await import('./edge/handler.mjs');
 const rpc=async(name,o)=>{
  if(!/^kuzgun_/.test(name))throw Error('wrong rpc');
  let keys=Object.keys(o),v=Object.values(o).map(x=>typeof x==='object'&&x!==null?JSON.stringify(x):x);
  try{return (await db.query('select public.'+name+'('+keys.map((k,i)=>k+'=> $'+(i+1)).join(',')+') v',v)).rows[0].v}catch(e){throw {kind:/quota/.test(e.message)?'quota':/room unavailable/.test(e.message)?'room':/stale revision|not your turn/.test(e.message)?'move':'server'}}
 };
 const h=makeHandler({rpc,secret:'local-test-only'});
 const call=async(b,t='',origin='https://kuzgungames.com.tr')=>{
  const r=await h(new Request('https://edge.local/',{method:'POST',headers:{'content-type':'application/json','x-kuzgun-guest':t,origin},body:JSON.stringify(b)}));return {status:r.status,body:await r.json()}
 };
 assert.equal((await call({action:'room-create'})).status,401);
 assert.equal((await call({action:'consent',policy:'rank-v1'},'','https://evil.test')).status,403);
 assert.equal((await call({action:'consent',policy:'wrong'})).status,400);
 const a=(await call({action:'consent',policy:'rank-v1'})).body,b=(await call({action:'consent',policy:'rank-v1'})).body,c=(await call({action:'consent',policy:'rank-v1'})).body;
 assert.match(a.token,/^[a-f0-9]{64}$/);
 let r=(await call({action:'room-create'},a.token)).body,id=r.room;assert.match(r.code,/^[a-f0-9]{24}$/);
 assert.equal((await call({action:'room-move',room:id,revision:0,well:0},a.token)).status,409);
 let j=await call({action:'room-join',code:r.code},b.token);assert.equal(j.body.seat,1);
 assert.equal((await call({action:'room-join',code:r.code},c.token)).status,404);
 assert.equal((await call({action:'room-read',room:id},c.token)).status,404);
 assert.equal((await call({action:'room-move',room:id,revision:0,well:0,score:999},a.token)).status,400);
 let s=r.state;
 for(let i=0;!s.done&&i<200;i++){
  const t=s.turn===0?a.token:b.token,other=s.turn===0?b.token:a.token,w=M.legal(s)[0],rev=s.moves;
  assert.equal((await call({action:'room-move',room:id,revision:rev,well:w},other)).status,409);
  let out=await call({action:'room-move',room:id,revision:rev,well:w},t);assert.equal(out.status,200);s=out.body.state;assert(M.valid(s));
  assert.equal((await call({action:'room-move',room:id,revision:rev,well:w},t)).status,409);
 }
 assert(s.done);assert.equal(M.sum(s.b),48);
 assert.equal((await call({action:'remove'},a.token)).status,200);
 assert.equal((await call({action:'room-read',room:id},a.token)).status,401);
 assert.equal((await call({action:'room-read',room:id},b.token)).status,404);
 await db.close();console.log('PASS actual HTTP request handler + isolated PostgreSQL: opt-in, wrong origin, no token, real two-seat game, stale moves, outsider, deletion');
})().catch(e=>{console.error(e);process.exitCode=1});
