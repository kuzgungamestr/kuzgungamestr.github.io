import {PGlite} from '@electric-sql/pglite'
import {WebSocketServer,WebSocket} from 'ws'
import fs from 'node:fs'
import http from 'node:http'
const db=new PGlite()
const read=p=>fs.readFileSync(p,'utf8')
await db.exec('create role anon;create role authenticated;create role service_role;'+read('deploy/ko.sql')+read('deploy/presence.sql')+read('deploy/masa.sql')+read('deploy/lobby.sql'))
globalThis.fetch=async(url,opts)=>{
 const {uid,sid,op,args}=JSON.parse(opts.body)
 try{
 const {rows}=op?await db.query('select public.ko_live_v3($1,$2,$3,$4) val',[uid,sid,op,JSON.stringify(args)]):await db.query('select public.ko_presence_v1() val')
 return Response.json(rows[0].val)
 }catch(e){console.log(e.message);throw e}
}
const server=http.createServer(async(req,res)=>{
 if(req.url==='/presence'){const result=await handler(new Request('http://localhost/presence'));res.end(await result.text());return}
 const u=new URL(req.url,'http://127.0.0.1:8953').pathname;
 const file='.'+u+(u.endsWith('/')?'index.html':'')
 const type=file.split('.').at(-1)
 res.setHeader('content-type',({js:'text/javascript',css:'text/css',webp:'image/webp',html:'text/html; charset=utf-8',woff2:'font/woff2',mp3:'audio/mpeg'})[type]||'text/plain')
 if(!fs.existsSync(file))return res.end('')
 if(file==='./online/app.js')return res.end(read(file).replace('wss://zlzxqfovwymihraukyui.supabase.co/functions/v1/kuzgun-online-v1','ws://127.0.0.1:8953/play').replace('https://zlzxqfovwymihraukyui.supabase.co/functions/v1/kuzgun-online-v1/presence','/presence'))
 res.end(fs.readFileSync(file))
})
globalThis.WebSocket=WebSocket
let handler
globalThis.Deno={serve:h=>handler=h,env:{get:()=> 'http://127.0.0.1:8953'}}
fs.writeFileSync('deploy/tests/edge-'+process.pid+'.mjs',read('deploy/index.js').replaceAll("from './","from '../")+'\nexport {session}')
const {session}=await import('./edge-'+process.pid+'.mjs'); fs.unlinkSync('deploy/tests/edge-'+process.pid+'.mjs')
const relay=new WebSocketServer({server})
relay.on('connection',(ws,req)=>{
 console.log('WS',req.url.slice(0,16));ws.on('message',s=>{if(req.url==='/play')console.log('op',JSON.parse(s).op)})
 if(req.url==='/play')return session(ws,Promise.resolve('qa'))
 ws.on('message',s=>{
  const x=JSON.parse(s)
  if(x.event==='phx_join'){ws.channel=x.topic;ws.send(JSON.stringify({...x,event:'phx_reply',payload:{status:'ok'}}))}
  if(x.event==='broadcast')for(const peer of relay.clients)if(peer!==ws&&peer.channel===x.topic)peer.send(String(s))
 })
})
server.listen(8953,'127.0.0.1',()=>console.log('ready'))
