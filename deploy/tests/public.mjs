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
  if(m.t==='directory')c.list=m.rooms
 })
 await wait(()=>c.token)
 return c
}
for(const game of ['okey','tavla','mangala','satranc','mac','kutu','plaka','fener']){
 const users=await Promise.all(Array.from({length:game==='okey'?5:3},(_,i)=>client(i)))
 const [host,a]=users
 host.send('match',{game,public:true})
 await wait(()=>host.r)
 a.send('directory',{game})
 await wait(()=>a.list?.length)
 assert.deepEqual(Object.keys(a.list[0]).sort(),['id','used'])
 const target=a.list[0].id
 assert.equal(target.length,32)
 if(game==='okey'){
  for(const c of users.slice(2,4)){c.send('match',{game,public:true});await wait(()=>c.r);assert.equal(c.r.code,host.r.code)}
 }
 const last=users.at(-1)
 for(const c of [a,last])c.send('match',{game,target,public:true})
 await wait(()=>[a,last].every(x=>x.r||x.msg))
 assert.equal([a,last].filter(x=>x.r).length,1)
 assert.equal([a,last].find(x=>x.r).r.code,host.r.code)
 host.send('leave');await sleep(120);users.forEach(c=>c.close())
 console.log(game,'PASS')
}
