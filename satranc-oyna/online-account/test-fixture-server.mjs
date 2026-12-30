import http from 'node:http';
import {readFile,stat} from 'node:fs/promises';
import {resolve,extname} from 'node:path';
import {createAccountHandler} from './edge.mjs';
import {empty} from './core.mjs';
const port=8954,origin='http://127.0.0.1:'+port,base=resolve('public');
const users={a:{id:'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',email:'qa-a@example.invalid',email_confirmed_at:'2026-01-01T00:00:00Z',aud:'authenticated',role:'authenticated',app_metadata:{provider:'email'},user_metadata:{}},b:{id:'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb',email:'qa-b@example.invalid',email_confirmed_at:'2026-01-01T00:00:00Z',aud:'authenticated',role:'authenticated',app_metadata:{provider:'email'},user_metadata:{}}};
const b64=x=>Buffer.from(JSON.stringify(x)).toString('base64url');
const jwt=k=>b64({alg:'HS256',typ:'JWT'})+'.'+b64({sub:users[k].id,exp:Math.floor(Date.now()/1000)+3600,iat:Math.floor(Date.now()/1000),role:'authenticated',aud:'authenticated'})+'.'+k;
let state=empty(),revision=0;
const api=createAccountHandler({allowedOrigins:[origin],allowUser:async()=>true,verifyUser:async t=>Object.entries(users).find(([k,u])=>t.split('.').at(-1)===k)?.[1]||null,rpc:async(name,args)=>{if(name.endsWith('_read_v1'))return[{revision,payload:state}];if(args.p_revision!==revision)return false;state=args.p_payload;revision++;return true}});
const types={'.html':'text/html','.js':'text/javascript','.mjs':'text/javascript','.css':'text/css','.json':'application/json','.webp':'image/webp','.wasm':'application/wasm','.ogg':'audio/ogg','.woff2':'font/woff2','.glb':'model/gltf-binary'};
const json=(res,status,data)=>{res.writeHead(status,{'content-type':'application/json','access-control-allow-origin':origin,'access-control-allow-headers':'*','access-control-allow-methods':'GET,POST,OPTIONS'});res.end(JSON.stringify(data))};
http.createServer(async(req,res)=>{try{
 const url=new URL(req.url,origin);
 if(url.pathname==='/account-api'){const chunks=[];for await(const c of req)chunks.push(c);const response=await api(new Request(origin+'/account-api',{method:'POST',headers:{...req.headers,origin},body:Buffer.concat(chunks)}));res.writeHead(response.status,Object.fromEntries(response.headers));res.end(await response.text());return}
 if(url.pathname.startsWith('/auth/v1/')){
  if(req.method==='OPTIONS'){res.writeHead(204,{'access-control-allow-origin':origin,'access-control-allow-headers':'*','access-control-allow-methods':'GET,POST,OPTIONS'});res.end();return}
  const chunks=[];for await(const c of req)chunks.push(c);let j={};try{j=JSON.parse(Buffer.concat(chunks).toString())}catch{}
  if(url.pathname.endsWith('/token')){const k=j.email==='qa-a@example.invalid'?'a':j.email==='qa-b@example.invalid'?'b':null;if(!k||j.password!=='fixture-password')return json(res,400,{msg:'invalid credentials',code:'invalid_credentials'});return json(res,200,{access_token:jwt(k),refresh_token:'fixture-refresh-'+k,expires_in:3600,token_type:'bearer',user:users[k]})}
  if(url.pathname.endsWith('/logout'))return json(res,200,{});
  if(url.pathname.endsWith('/user')){let k=req.headers.authorization?.split('.').at(-1);return json(res,users[k]?200:401,users[k]||{})}
  return json(res,400,{msg:'not implemented in fixture'});
 }
 let path=resolve(base,'.'+url.pathname);if(!path.startsWith(base+'/')&&path!==base)return json(res,403,{});if(path===base)path=resolve(base,'index.html');let contents=await readFile(path);
 if(path===resolve(base,'index.html'))contents=contents.toString().replace('<meta name="robots"','<meta name="kuzgun-account-api" content="'+origin+'/account-api"><meta name="kuzgun-auth-url" content="https://account-fixture.supabase.co"><meta name="kuzgun-auth-key" content="sb_publishable_fixture_not_real">' +(url.searchParams.get("provider")==="google"?'<meta name="kuzgun-auth-google" content="enabled">':url.searchParams.get("provider")==="none"?'':'<meta name="kuzgun-auth-email" content="enabled">')+'<meta name="robots"');
 res.writeHead(200,{'content-type':types[extname(path)]||'application/octet-stream'});res.end(contents);
 }catch(e){res.writeHead(404);res.end('not found')}}).listen(port,'127.0.0.1',()=>console.log('Fixture ready',origin));
