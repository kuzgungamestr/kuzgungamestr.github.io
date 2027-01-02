import assert from 'node:assert/strict'
import WebSocket from 'ws'
import {setTimeout as sleep} from 'node:timers/promises'
const origin='https://kuzgungames.com.tr'
const socket='ws://127.0.0.1:8961/kuzgun-online-v1'
const talk='http://127.0.0.1:8962/kuzgun-sohbet-v1'
async function denied(){
 const w=new WebSocket(socket,{origin:'http://localhost'})
 const code=await new Promise((resolve,reject)=>{
 w.once('unexpected-response',(_,r)=>{r.resume();resolve(r.statusCode);r.destroy()})
 w.once('open',()=>{w.close();reject(Error('unexpected open'))})
 w.once('error',reject)
 })
 assert.equal(code,403)
 console.log('PASS origin guard')
}
async function client(n){
 const w=new WebSocket(socket,{origin}), c={}
 c.send=(op,args={})=>w.send(JSON.stringify({op,code:c.room?.code,...args}))
 w.on('message',raw=>{const m=JSON.parse(raw);if(m.t==='hello')c.token=m.token;if(m.t==='room')c.room=m;if(m.t==='home')c.home=true})
 c.close=()=>w.close()
 w.on('open',()=>c.send('hello',{name:'Kontrol'+n,tables:1}))
 c.call=async(op,args={})=>{
 const r=await fetch(talk,{method:'POST',headers:{origin,'content-type':'text/plain'},body:JSON.stringify({op,code:c.room.code,token:c.token,...args})})
 const d=await r.json();return {status:r.status,d}
 }
 await wait(()=>c.token)
 return c
}
async function wait(f){for(let i=0;i<150;i++){if(f())return;await sleep(40)}throw Error('timeout '+f)}
await denied()
for(const game of ['okey','tavla','satranc','plaka','mangala','mac','kutu','fener']){
 const a=await client(1),b=await client(2)
 try{
 a.send('match',{game,public:true});await wait(()=>a.room)
 b.send('match',{game,public:true});await wait(()=>b.room)
 assert(a.room.random&&b.room.random&&a.room.code===b.room.code)
 for(const c of [a,b])for(const kind of ['text','voice']){
 const {d}=await c.call('ac',{kind,on:true});assert.equal(d.random,true);assert.deepEqual(d[kind],[])
 }
 for(const [op,args] of [['yaz',{x:'Selam'}],['sinyal',{d:'{}'}],['telsiz',{d:'YQ==',n:5}]]){
 const {status,d}=await b.call(op,args);assert.equal(status,403);assert.equal(d.kapali,true)
 }
 assert.equal((await b.call('soz',{id:'o1'})).d.ok,1)
 a.send('leave');await wait(()=>a.home)
 console.log('PASS',game,'random consent blocked, text/signaling/recorded audio 403, preset ok')
 }finally{a.close();b.close()}
}
