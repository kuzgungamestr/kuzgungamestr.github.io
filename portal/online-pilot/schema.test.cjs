'use strict';
// Run in an isolated local PostgreSQL-compatible WASM DB, not on hosted data.
// Install pinned @electric-sql/pglite 0.6.4 in a temp workspace; PGTEST_MODULE
// may point to that package directory. No user data and no network access.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {PGlite}=require(process.env.PGTEST_MODULE||'@electric-sql/pglite');
async function main(){
 const db=new PGlite();
 await db.exec("create role anon; create role authenticated; create role service_role bypassrls; create schema auth; create table auth.users(id uuid primary key); grant usage on schema public to anon,authenticated,service_role;");
 await db.exec(fs.readFileSync(path.join(__dirname,'schema-candidate.sql'),'utf8'));
 const user1='11111111-1111-4111-8111-111111111111',user2='22222222-2222-4222-8222-222222222222',user3='33333333-3333-4333-8333-333333333333';
 await db.query('insert into auth.users values ($1),($2),($3)',[user1,user2,user3]);
 const get=async (q,args=[]) => (await db.query(q,args)).rows[0]?.v;
 const error=async (q,args,regex)=>assert.rejects(db.query(q,args),regex);
 const game='kelime-bulmaca',mode='gunluk-normal',rules='rota-ranked-v1',hash='a'.repeat(64);
 const consent='select public.kuzgun_rank_v1_consent($1::uuid,$2) v';
 const start='select public.kuzgun_rank_v1_start($1,$2,$3) v';
 const load='select public.kuzgun_rank_v1_load_for_verifier($1,$2) v';
 const finish='select public.kuzgun_rank_v1_finish($1,$2,$3,$4,$5,$6) v';
 const list='select public.kuzgun_rank_v1_list($1,$2,$3,$4,$5) v';
 const remove='select public.kuzgun_rank_v1_remove($1) v';
 for(const role of ['anon','authenticated']){
  await db.exec('set role '+role);
  await error(consent,[user1,'rank-v1'],/permission denied/);
  await error('select * from kuzgun_rank_internal.results',[],/permission denied/);
  await error(list,[game,mode,rules,'today',user1],/permission denied/);
  await db.exec('reset role');
 }
 await db.exec('set role service_role');
 await error(start,[user1,game,mode],/consent required/);
 await error(consent,[user1,'wrong-policy'],/invalid consent/);
 const p1=await get(consent,[user1,'rank-v1']),p2=await get(consent,[user2,'rank-v1']);assert.match(p1.alias,/^Gezgin-[A-F0-9]{12}$/);assert.notEqual(p1.alias,p2.alias);
 await error(start,[user1,game,mode],/challenge unavailable/);assert.deepEqual(await get(list,[game,mode,rules,'today',null]),[]);
 await db.exec('reset role');
 // Local-only synthetic puzzle and clock fixture; there are no published scores.
 await db.query("update kuzgun_rank_internal.modes set enabled=true where game=$1 and mode=$2",[game,mode]);
 await db.query("insert into kuzgun_rank_internal.challenges(game,mode,rules_version,day,seed,public_prompt,private_board) values ($1,$2,$3,(now() at time zone 'Europe/Istanbul')::date,'server-seed','{\"clue\":\"sample\"}'::jsonb,'{\"answer\":\"SECRET\"}'::jsonb)",[game,mode,rules]);
 await db.exec('set role service_role');
 const run1=await get(start,[user1,game,mode]),run2=await get(start,[user2,game,mode]);assert.equal(run1.prompt.clue,'sample');assert(!JSON.stringify(run1).includes('SECRET'));assert(!JSON.stringify(run1).includes('server-seed'));
 assert.equal((await get(start,[user1,game,mode])).run_id,run1.run_id);
 await error(load,[user2,run1.run_id],/run not found/);
 await error(finish,[user2,run1.run_id,900,0,'won',hash],/run not found/);
 assert.equal((await get(load,[user1,run1.run_id])).board.answer,'SECRET');
 await error(finish,[user1,run1.run_id,901,0,'won',hash],/invalid verified result/);
 await error(finish,[user1,run1.run_id,900,0,'won',hash],/invalid timing/);
 await db.exec('reset role');
 await db.exec("update kuzgun_rank_internal.runs set started_at=now()-interval '10 seconds'");
 await db.exec('set role service_role');
 const score1=await get(finish,[user1,run1.run_id,900,0,'won',hash]),score2=await get(finish,[user2,run2.run_id,840,2,'won','b'.repeat(64)]);assert.equal(score1.score,900);assert.equal(score2.score,840);
 assert.deepEqual(await get(finish,[user1,run1.run_id,900,0,'won',hash]),score1);
 await error(finish,[user1,run1.run_id,899,0,'won',hash],/already finalized/);await error(start,[user1,game,mode],/attempt finished/);
 for(const period of ['today','week','all']){
  const ranks=await get(list,[game,mode,rules,period,user2]);assert.equal(ranks.length,2);assert.deepEqual(ranks.map(x=>[x.rank,x.alias,x.score,x.mine]),[[1,p1.alias,900,false],[2,p2.alias,840,true]]);
  assert(!JSON.stringify(ranks).includes(user1));assert(!JSON.stringify(ranks).includes('SECRET'));
 }
 assert.deepEqual(await get(list,[game,'gunluk-zor',rules,'today',user2]),[]);
 await error(list,[game,mode,rules,'unknown',user2],/invalid period/);
 assert.equal(await get(remove,[user1]),true);const left=await get(list,[game,mode,rules,'today',user2]);assert.equal(left.length,1);assert.equal(left[0].alias,p2.alias);
 await db.exec('reset role');
 const cnt=await get('select count(*)::int v from kuzgun_rank_internal.results');assert.equal(cnt,1);
 const policies=await db.query("select relname,relrowsecurity from pg_class c join pg_namespace n on n.oid=c.relnamespace where n.nspname='kuzgun_rank_internal' and relkind='r'");assert.equal(policies.rows.length,5);assert(policies.rows.every(r=>r.relrowsecurity));
 await db.close();console.log('PASS isolated PostgreSQL: RLS, no direct user roles, explicit consent, hidden challenge, membership, time/score constraints, idempotent replay, daily/week/all ranking, mode separation, deletion cascade.');
}
main().catch(e=>{console.error(e);process.exitCode=1});
