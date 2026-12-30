import assert from 'node:assert/strict';
import {createAccountHandler} from './edge.mjs';
import {empty} from './core.mjs';
const origin='https://account-test.example';
let payload=empty(),revision=0,casConflicts=0,enabled=true,reads=0;
const a='aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',b='bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb',c='cccccccc-cccc-4ccc-8ccc-cccccccccccc';
const jwt=(x)=>'test.'+x+'.sig';
const verifyUser=async token=>({'test.a.sig':{id:a,email_confirmed_at:'2026-01-01',email:'qa-a@example.invalid'},'test.a2.sig':{id:a,email_confirmed_at:'2026-01-01'},'test.b.sig':{id:b,email_confirmed_at:'2026-01-01'},'test.c.sig':{id:c,email_confirmed_at:'2026-01-01'},'test.unverified.sig':{id:c,email_confirmed_at:null},'test.anon.sig':{id:c,email_confirmed_at:'2026-01-01',is_anonymous:true}}[token]||null);
const rpc=async(name,args)=>{if(name.endsWith('_read_v1')){reads++;return enabled?[{revision,payload}]:[]}if(casConflicts>0){casConflicts--;return false}if(args.p_revision!==revision)return false;payload=args.p_payload;revision++;return true}
let qaAllowed=new Set([a,b,c]);
const handler=createAccountHandler({rpc,verifyUser,allowedOrigins:[origin],allowUser:async id=>qaAllowed.has(id)});
async function call(who,action,args={},expect=200,customOrigin=origin){
 const headers={Origin:customOrigin,'Content-Type':'application/json'};if(who)headers.Authorization='Bearer '+jwt(who);
 const r=await handler(new Request('https://api.example/chess',{method:'POST',headers,body:JSON.stringify({action,...args})}));const data=await r.json();assert.equal(r.status,expect,JSON.stringify(data));return data
}
const before=reads;await call(null,'profile',{},401);await call('fake','profile',{},401);await call('unverified','profile',{},401);await call('anon','profile',{},401);await call('a','profile',{},403,'https://bad.example');assert.equal(reads,before,'invalid identity cannot touch DB');
qaAllowed.delete(c);await call('c','profile-status',{},403);assert.equal(reads,before,'non-allowlisted user cannot touch game state');qaAllowed.add(c);
payload=empty();revision=0;enabled=false;await call('a','profile',{},503);enabled=true;
assert.equal((await call('a','profile-status')).profile,null);
casConflicts=1;const A=await call('a','profile',{token:'f'.repeat(64),user_id:b});
const A2=await call('a2','profile',{token:'0'.repeat(64)});const B=await call('b','profile',{token:A.token,user_id:a});
assert.equal(A.profile.alias,A2.profile.alias);assert.notEqual(A.profile.alias,B.profile.alias);assert.equal(A.token,'account');assert.equal(B.token,'account');assert.equal(Object.keys(payload.players).length,2);
await call('a','transfer-create',{},403);await call('b','transfer-use',{code:'0'.repeat(32)},403);
for(const p of Object.values(payload.players))p.last=Date.now()-8*3600*1000;
assert.equal((await call('a2','profile-status')).profile.alias,A.profile.alias,'profile persists beyond test TTL');
await call('a','queue',{control:'3+2'},400);
assert.equal((await call('a','queue',{control:'10+0'})).waiting,true);
assert.deepEqual(await call('a2','cancel-queue'),{ok:true,matched:false});
const pending=await call('a','queue',{control:'10+0'});assert.equal(pending.waiting,true);
const match=await call('b','queue',{control:'10+0'});assert.ok(match.room?.id);
const lost=await call('a2','cancel-queue');assert.equal(lost.matched,true);assert.equal(lost.room.id,match.room.id);
await call('c','read',{room:match.room.id,token:'account'},403);await call('b','read',{room:'not-existing'},404);
await call(match.seat==='w'?'b':'a','move',{room:match.room.id,revision:999,from:'e2',to:'e4'},409);
const white=match.seat==='w'?'b':'a',black=white==='b'?'a':'b';
await call(white,'move',{room:match.room.id,revision:0,from:'e2',to:'e5'},400);
for(const [i,[actor,from,to]] of [[white,'f2','f3'],[black,'e7','e5'],[white,'g2','g4'],[black,'d8','h4']].entries())await call(actor,'move',{room:match.room.id,revision:i,from,to});
const resultA=await call('a2','read',{room:match.room.id}),resultB=await call('b','read',{room:match.room.id});
assert.equal(resultA.result.winner,'b');assert.deepEqual(resultA.result,resultB.result);assert.equal(resultA.moves.length,4);
assert.equal((await call('a','profile-status')).profile.games,1);assert.equal((await call('b','profile-status')).profile.games,1);
assert.equal((await call('a','leaderboard',{control:'10+0'})).rows.length,2);
assert(!JSON.stringify(payload).includes('@example.invalid'));assert(!JSON.stringify(payload).includes(a));assert(!JSON.stringify(resultA).includes(a));
await call('a','delete-profile');assert.equal((await call('a2','profile-status')).profile,null);assert.equal((await call('b','profile-status')).profile.alias,B.profile.alias);
console.log('PASS: no/invalid/unverified/anonymous JWT, origin rejection before DB; disabled gate; CAS retry; stable account identity, token spoof blocked; 8h persistence; bounded rank pool, cancel race, room isolation, illegal/stale move, mate and rating once, profile deletion scoped; no email/UID/token in public responses');
