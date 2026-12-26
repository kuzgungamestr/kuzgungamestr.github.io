const fs=require('node:fs'),A=require('node:assert/strict'),vm=require('node:vm');
const {PGlite}=require(process.env.PGTEST_MODULE||'@electric-sql/pglite');
const E=require('../../kelime-bulmaca/engine.js');
(async()=>{
 const db=new PGlite();await db.exec("create role anon; create role authenticated; create role service_role bypassrls; create schema auth; create table auth.users(id uuid primary key); grant usage on schema public to anon,authenticated,service_role;");
 for(const name of ['schema-candidate.sql','guest-candidate.sql','mangala-room-candidate.sql','word-candidate.sql'])await db.exec(fs.readFileSync(name,'utf8'));
 const W=await import('./word-edge/word.mjs'),{makeHandler}=await import('./word-edge/handler.mjs');
 const fixture=vm.runInNewContext(fs.readFileSync('../../kelime-bulmaca/puzzles.js','utf8')+'\nPUZZLES').filter(p=>W.validPuzzle(p));A.ok(fixture.length>1);
 for(const [i,mode] of ['normal','hard'].entries())await db.query("insert into kuzgun_rank_internal.word_challenges(day,mode,board,seed,enabled) values((now() at time zone 'Europe/Istanbul')::date,$1,$2,$3,true)",[mode,JSON.stringify(fixture[i]),'0472af7197d23564ea2158b29513a761']);
 const deny=await db.query("select has_schema_privilege('anon','kuzgun_rank_internal','USAGE') schema_anon,has_table_privilege('authenticated','kuzgun_rank_internal.word_runs','INSERT') auth_insert,has_function_privilege('anon','public.kuzgun_word_v1_list(uuid,text,text)','EXECUTE') anon_rpc,has_function_privilege('service_role','public.kuzgun_word_v1_commit(uuid,text,uuid,integer,jsonb,integer,integer,text)','EXECUTE') service_rpc");
 A.deepEqual(deny.rows[0],{schema_anon:false,auth_insert:false,anon_rpc:false,service_rpc:true});
 // Service-only RPC bridge (actual isolated PostgreSQL, no production traffic).
 await db.exec('set role service_role');
 const rpc=async(name,o)=>{
  A.match(name,/^kuzgun_/);const keys=Object.keys(o),v=Object.values(o).map(x=>typeof x==='object'&&x!==null?JSON.stringify(x):x);
  try{return (await db.query('select public.'+name+'('+keys.map((k,i)=>k+'=> $'+(i+1)).join(',')+') v',v)).rows[0].v}
  catch(e){throw {kind:/quota/.test(e.message)?'quota':/challenge unavailable/.test(e.message)?'missing':/stale revision/.test(e.message)?'stale':/too fast/.test(e.message)?'fast':'server'}}
 };
 const h=makeHandler({rpc,secret:'test-local-not-live',enabled:true}),closed=makeHandler({rpc,secret:'test-local-not-live'});
 const call=async(b,t='',origin='https://kuzgungames.com.tr',handler=h)=>{
  const r=await handler(new Request('https://edge.local/',{method:'POST',headers:{'content-type':'application/json','x-kuzgun-guest':t,origin},body:JSON.stringify(b)}));return {status:r.status,body:await r.json()}
 };
 A.equal((await call({action:'list',mode:'normal',period:'day'},'',undefined,closed)).status,503);
 A.equal((await call({action:'start',mode:'normal',policy:'word-public-score-v1'})).status,401);
 A.equal((await call({action:'consent',policy:'rank-v1'},'','https://other.test')).status,403);
 A.equal((await call({action:'list',mode:'normal',period:'day'})).body.count,0);
 const a=(await call({action:'consent',policy:'rank-v1'})).body,b=(await call({action:'consent',policy:'rank-v1'})).body;
 A.equal((await call({action:'read',mode:'normal'},a.token)).body,null);
 A.equal((await call({action:'start',mode:'normal',policy:'rank-v1'},a.token)).status,400);
 const start=await call({action:'start',mode:'normal',policy:'word-public-score-v1'},a.token);A.equal(start.status,200);let r=start.body;
 A.equal((await call({action:'start',mode:'normal',policy:'word-public-score-v1'},a.token)).body.id,r.id);
 A.equal((await call({action:'read',mode:'normal'},b.token)).body,null);
 A.equal((await call({action:'move',mode:'normal',id:r.id,revision:0,move:{type:'tile',slot:0}},b.token)).status,409);
 const p=fixture[0];
 // Simulate elapsed time in the isolated database, no forged browser time.
 await db.query("update kuzgun_rank_internal.word_runs set started_at=started_at-interval '15 seconds' where id=$1",[r.id]);
 const seen=new Set();
 for(let i=0;r.game.status==='playing'&&i<120;i++){
  A.ok(!seen.has(r.revision));seen.add(r.revision);
  const e=p.entries.find(e=>e.id===r.game.active),want=E.positions(e).find(x=>x.key===r.game.cursor).c;
  const slot=r.game.rack.indexOf(want);A.ok(slot>=0);
  const move={action:'move',mode:'normal',id:r.id,revision:r.revision,move:{type:'tile',slot}};
  A.equal((await call({...move,score:900},a.token)).status,400);
  const out=await call(move,a.token);A.equal(out.status,200,JSON.stringify(out.body));r=out.body;
  A.equal((await call(move,a.token)).status,409);
  const refresh=await call({action:'read',mode:'normal'},a.token);A.equal(refresh.body.revision,r.revision);
  for(const key of ['answer','seed','pending','decoy','truth'])A.ok(!JSON.stringify(r).includes('"'+key+'"'));
 }
 A.equal(r.game.status,'won');A.equal(r.game.score,900);
 for(const period of ['day','week','all']){
  const list=(await call({action:'list',mode:'normal',period},a.token)).body;
  A.equal(list.count,1);A.equal(list.rows[0].score,900);A.equal(list.mine.rank,1);A.equal(list.rows[0].own,true);A.equal(list.rows[0].alias,a.alias);A.ok(!JSON.stringify(list).includes(r.id));
 }
 A.equal((await call({action:'list',mode:'hard',period:'day'})).body.count,0);
 A.equal((await call({action:'remove'},a.token)).status,200);
 A.equal((await call({action:'read',mode:'normal'},a.token)).status,401);
 A.equal((await call({action:'list',mode:'normal',period:'day'})).body.count,0);
 await db.close();
 console.log('PASS isolated PostgreSQL + actual HTTP handler: deny roles, separate consent, private challenge, one run, max900, replay/outsider/fake score blocked, all periods/modes, cascade deletion.');
})().catch(e=>{console.error(e);process.exitCode=1});
