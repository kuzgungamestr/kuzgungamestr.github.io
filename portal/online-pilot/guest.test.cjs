'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {PGlite}=require(process.env.PGTEST_MODULE||'@electric-sql/pglite');
(async()=>{
 const db=new PGlite();
 await db.exec("create role anon; create role authenticated; create role service_role bypassrls; create schema auth; create table auth.users(id uuid primary key); grant usage on schema public to anon,authenticated,service_role;");
 for(const x of ['schema-candidate.sql','guest-candidate.sql']) await db.exec(fs.readFileSync(path.join(__dirname,x),'utf8'));
 const get=async(q,a=[])=> (await db.query(q,a)).rows[0]?.v;
 const issue='select public.kuzgun_rank_v1_guest_issue($1,$2,$3) v', verify='select public.kuzgun_rank_v1_guest_verify($1) v', remove='select public.kuzgun_rank_v1_guest_remove($1) v';
 const h='a'.repeat(64),b='b'.repeat(64),wrong='c'.repeat(64);
 for(const role of ['anon','authenticated']){
  await db.exec('set role '+role);
  await assert.rejects(db.query(issue,[h,b,'rank-v1']),/permission denied/);
  await assert.rejects(db.query(verify,[h]),/permission denied/);
  await assert.rejects(db.query('select * from kuzgun_rank_internal.guest_sessions'),/permission denied/);
  await db.exec('reset role');
 }
 await db.exec('set role service_role');
 await assert.rejects(db.query(issue,[h,b,'no']),/invalid consent/);
 const p=await get(issue,[h,b,'rank-v1']); assert.match(p.alias,/^Gezgin-[A-F0-9]{12}$/);assert(!JSON.stringify(p).includes(h));
 const u=await get(verify,[h]);assert.match(u,/^[a-f0-9-]{36}$/);assert.equal(await get(verify,[wrong]),null);
 for(let i=1;i<6;i++) await get(issue,[String(i).repeat(64),b,'rank-v1']);
 await assert.rejects(db.query(issue,['7'.repeat(64),b,'rank-v1']),/guest quota/);
 assert.equal(await get(remove,[u]),true);assert.equal(await get(verify,[h]),null);
 await db.exec('reset role');
 await db.exec("update kuzgun_rank_internal.guest_sessions set expires_at=now()-interval '1 second'");
 await db.exec('set role service_role');assert.equal(await get(verify,['1'.repeat(64)]),null);
 await db.close();console.log('PASS guest consent, unique opaque credential, wrong/expired token, quota, cascade and RLS');
})().catch(e=>{console.error(e);process.exitCode=1});
