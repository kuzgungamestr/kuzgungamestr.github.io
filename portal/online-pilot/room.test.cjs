'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {PGlite}=require(process.env.PGTEST_MODULE||'@electric-sql/pglite');
const M=require('../../mangala-oyna/engine.js');
(async()=>{
 const db=new PGlite();
 await db.exec("create role anon; create role authenticated; create role service_role bypassrls; create schema auth; create table auth.users(id uuid primary key); grant usage on schema public to anon,authenticated,service_role;");
 for(const x of ['schema-candidate.sql','guest-candidate.sql','mangala-room-candidate.sql'])await db.exec(fs.readFileSync(path.join(__dirname,x),'utf8'));
 const get=async(q,a=[])=> (await db.query(q,a)).rows[0]?.v;
 const roomcreate='select public.kuzgun_room_v1_create($1,$2) v',join='select public.kuzgun_room_v1_join($1,$2) v',read='select public.kuzgun_room_v1_read($1,$2) v',commit='select public.kuzgun_room_v1_commit($1,$2,$3,$4) v';
 await db.exec('set role service_role');const users=[];
 for(const h of ['a','b','c']){await get('select public.kuzgun_rank_v1_guest_issue($1,$2,$3) v',[h.repeat(64),'f'.repeat(64),'rank-v1']);users.push(await get('select public.kuzgun_rank_v1_guest_verify($1) v',[h.repeat(64)]))}
 const [a,b,c]=users,code='d'.repeat(64);
 let r=await get(roomcreate,[a,code]);const id=r.room;assert.equal(r.ready,false);
 await assert.rejects(db.query(commit,[a,id,0,JSON.stringify(M.initial())]),/room unavailable/);
 await assert.rejects(db.query(read,[c,id]),/room unavailable/);
 assert.equal((await get(join,[b,code])).seat,1);assert.equal((await get(read,[a,id])).ready,true);await assert.rejects(db.query(join,[c,code]),/room unavailable/);
 r=await get(read,[a,id]);let s=r.state;
 for(let i=0;!s.done&&i<200;i++){
  assert(M.valid(s));let p=s.turn===0?a:b,other=s.turn===0?b:a;
  const next=M.move(s,M.legal(s)[0]).state;
  await assert.rejects(db.query(commit,[other,id,r.revision,JSON.stringify(next)]),/not your turn/);
  let oldRev=r.revision;r=await get(commit,[p,id,r.revision,JSON.stringify(next)]);
  await assert.rejects(db.query(commit,[p,id,oldRev,JSON.stringify(next)]),/stale revision/);
  assert.deepEqual(r.state,next);s=next;
 }
 assert(s.done);assert.equal(M.sum(s.b),48);assert.equal((await get(read,[b,id])).state.winner,s.winner);
 assert(!JSON.stringify(r).includes(a));await db.exec('reset role');
 for(const role of ['anon','authenticated']){await db.exec('set role '+role);await assert.rejects(db.query(read,[a,id]),/permission denied/);await db.exec('reset role')}
 await db.close();console.log('PASS two independent guest seats; waiting, outsider, stale, wrong turn, 48 stones, complete game '+s.moves+' moves');
})().catch(e=>{console.error(e);process.exitCode=1});
