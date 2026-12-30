import WebSocket from 'ws'
import assert from 'node:assert/strict'
import {setTimeout as sleep} from 'node:timers/promises'
async function wait(test){
 for(let i=0;i<150;i++){if(test())return;await sleep(80)}
 throw Error('timeout '+test)
}
async function client(n,token){
 const ws=new WebSocket('ws://127.0.0.1:8953/play')
 const c={send:(op,args={})=>ws.send(JSON.stringify({op,code:c.r?.code,round:c.r?.round,rev:c.r?.rev,...args})),close:()=>ws.close()}
 ws.on('open',()=>c.send('hello',{token,name:'Test'+n,tables:1}))
 ws.on('message',s=>{
  const m=JSON.parse(s)
  if(m.t==='hello')c.token=m.token
  if(m.t==='room'){c.r=m;assert(!m.body&&!m.data?.hands&&!m.data?.s)}
  if(m.t==='info')c.msg=m.msg
 })
 await wait(()=>c.token)
 return c
}
const players=[]
for(let i=0;i<5;i++)players.push(await client(i))
const a=players[0]
a.send('create',{game:'okey'});await wait(()=>a.r)
for(const c of players.slice(1)){c.send('join',{code:a.r.code});await wait(()=>c.r||c.msg)}
assert(!players[4].r&&players[4].msg.includes('dolu'))
players.pop().close()
await wait(()=>players.every(c=>c.r.players.length===4))
players.forEach(c=>c.send('ready'))
await wait(()=>players.every(c=>c.r.phase==='play'))
assert.equal(new Set(players.flatMap(c=>c.r.data.hand)).size,57)
const guest=players[2],hand=guest.r.data.hand
guest.send('table',{move:'discard',n:hand[0]});await wait(()=>guest.msg)
assert.equal(guest.r.rev,0);guest.close()
players[2]=await client(2,guest.token)
await wait(()=>players[2].r)
assert.equal(players[2].r.seat,2)
assert.deepEqual(players[2].r.data.hand,hand)
a.send('leave');await sleep(500)
players.forEach(c=>c.close())
console.log('OK four hands, full room, wrong turn, restore')
