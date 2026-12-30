import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
const {PGlite}=await import(process.env.PGLITE_MODULE || '@electric-sql/pglite');
const db=new PGlite();
const qa='aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa', unknown='bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb';
try{
 await db.exec('create role anon;create role authenticated;create role service_role bypassrls;create schema auth;create table auth.users(id uuid primary key);');
 await db.exec(await readFile(new URL('./schema.sql',import.meta.url),'utf8'));
 await db.query('insert into auth.users values($1),($2)',[qa,unknown]);
 for(const role of ['anon','authenticated']){
  await db.exec('set role '+role);
  await assert.rejects(db.query('select * from kuzgun_chess_account_internal.state'),/permission denied/);
  await assert.rejects(db.query('select * from kuzgun_chess_account_internal.qa_allowlist'),/permission denied/);
  await assert.rejects(db.query('select * from public.kuzgun_chess_account_read_v1()'),/permission denied/);
  await assert.rejects(db.query('select public.kuzgun_chess_account_allowed_v1($1)',[qa]),/permission denied/);
  await assert.rejects(db.query("select public.kuzgun_chess_account_cas_v1(0,'{}')"),/permission denied/);
  await db.exec('reset role');
 }
 await db.exec('set role service_role');
 assert.equal((await db.query('select * from public.kuzgun_chess_account_read_v1()')).rows.length,0);
 assert.equal((await db.query('select public.kuzgun_chess_account_allowed_v1($1) as allowed',[qa])).rows[0].allowed,false);
 await db.exec('reset role');
 await db.query("insert into kuzgun_chess_account_internal.qa_allowlist values($1, now()+interval '1 hour'),($2, now()-interval '1 hour')",[qa,unknown]);
 await db.exec("update kuzgun_chess_account_internal.state set enabled=true,remaining=2 where id=1;set role service_role");
 assert.equal((await db.query('select public.kuzgun_chess_account_allowed_v1($1) as allowed',[qa])).rows[0].allowed,true);
 assert.equal((await db.query('select public.kuzgun_chess_account_allowed_v1($1) as allowed',[unknown])).rows[0].allowed,false);
 assert.equal((await db.query('select * from public.kuzgun_chess_account_read_v1()')).rows.length,1);
 assert.equal((await db.query("select public.kuzgun_chess_account_cas_v1(0,'{}') as ok")).rows[0].ok,true);
 assert.equal((await db.query("select public.kuzgun_chess_account_cas_v1(0,'{}') as ok")).rows[0].ok,false);
 assert.equal((await db.query('select * from public.kuzgun_chess_account_read_v1()')).rows.length,1);
 assert.equal((await db.query('select * from public.kuzgun_chess_account_read_v1()')).rows.length,0);
 console.log('PASS: PostgreSQL WASM default closed, anon/authenticated denied, service role only, expiring QA allowlist, two-read quota, CAS stale rejected.');
}finally{await db.close()}
