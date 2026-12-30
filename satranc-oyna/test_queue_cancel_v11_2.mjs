import assert from 'node:assert/strict';import{act,empty}from'./remote-test/core.mjs';import{spawn}from'node:child_process';
function pure(){let data=empty();return(action,body={})=>{const x=act(data,{action,...body});data=x.data;assert(x.status===200,JSON.stringify(x.result));return x.result}}
async function scenarios(api){
 let a=await api('profile'),b=await api('profile');
 let opts={control:'10+0'};
 assert((await api('queue',{token:a.token,...opts})).waiting);
 let canceled=await api('cancel-queue',{token:a.token});assert.deepEqual(canceled,{ok:true,matched:false});
 assert((await api('queue',{token:b.token,...opts})).waiting,'cancel-first must not match');
 await api('cancel-queue',{token:b.token});
 assert((await api('queue',{token:a.token,...opts})).waiting);
 const found=await api('queue',{token:b.token,...opts});assert(found.room?.ranked);
 const raced=await api('cancel-queue',{token:a.token});assert.equal(raced.matched,true);assert.equal(raced.ok,false);assert.equal(raced.room.id,found.room.id);assert.notEqual(raced.seat,found.seat);assert.equal(raced.room.result,null);
 console.log('PASS canceled-before-pair prevents pairing; pair-before-cancel returns same active match, no forfeits');
}
await scenarios(pure());
let srv=spawn(process.execPath,['server.mjs'],{env:{...process.env,PORT:'8098'},stdio:'ignore'});
try{await new Promise(r=>setTimeout(r,500));await scenarios(async(action,body={})=>{let r=await fetch('http://127.0.0.1:8098/api',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action,...body})});let x=await r.json();assert.equal(r.status,200,JSON.stringify(x));return x});}finally{srv.kill()}
