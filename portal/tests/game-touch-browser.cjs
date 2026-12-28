
const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),{spawn}=require('node:child_process'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'../..'),base='http://127.0.0.1:18773', out=path.join(require('node:os').tmpdir(),'kuzgun-touch-'+process.pid);fs.mkdirSync(out,{recursive:true});
const pages=JSON.parse(fs.readFileSync(path.join(__dirname,'game-touch.cjs'),'utf8').match(/const pages=(\[[\s\S]*?\]);/)[1]);
const server=http.createServer((req,res)=>{let url=new URL(req.url,base),p=path.resolve(root,'.'+decodeURIComponent(url.pathname));if(!p.startsWith(root+path.sep)&&p!==root){res.writeHead(403);return res.end()}if(fs.existsSync(p)&&fs.statSync(p).isDirectory())p=path.join(p,'index.html');if(!fs.existsSync(p)){res.writeHead(404);return res.end()}let mime={'.html':'text/html; charset=utf-8','.css':'text/css','.js':'text/javascript; charset=utf-8','.json':'application/json','.svg':'image/svg+xml','.png':'image/png','.webp':'image/webp','.jpg':'image/jpeg','.woff2':'font/woff2','.mp3':'audio/mpeg'}[path.extname(p)]||'application/octet-stream';res.writeHead(200,{'Content-Type':mime,'Cache-Control':'no-store'});fs.createReadStream(p).pipe(res)});
const chromePath=process.env.CHROME_PATH||'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
async function main(){await new Promise(r=>server.listen(18773,'127.0.0.1',r));const chrome=spawn(chromePath,['--headless=new','--disable-background-networking','--disable-extensions','--disable-sync','--no-first-run','--remote-debugging-port=18774','--remote-debugging-address=127.0.0.1','--user-data-dir='+out,'--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','about:blank'],{windowsHide:true,stdio:'ignore'});
let ws,id=0,pending=new Map();
try{
 let t;for(let i=0;i<60;i++){try{t=(await (await fetch('http://127.0.0.1:18774/json/list')).json()).find(x=>x.type==='page');if(t)break}catch{}await sleep(250)}assert(t,'Chrome unavailable');
 ws=new WebSocket(t.webSocketDebuggerUrl);await new Promise((r,j)=>{ws.onopen=r;ws.onerror=j});ws.onmessage=e=>{const m=JSON.parse(e.data);if(m.id&&pending.has(m.id)){let p=pending.get(m.id);pending.delete(m.id);m.error?p.reject(Error(JSON.stringify(m.error))):p.resolve(m.result)}};
 const send=(method,params={})=>new Promise((resolve,reject)=>{let n=++id;pending.set(n,{resolve,reject});ws.send(JSON.stringify({id:n,method,params}))});
 const ev=async(expression)=>(await send('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true})).result.value;
 const wait=async(f)=>{for(let i=0;i<60;i++){try{if(await f())return}catch{}await sleep(100)}throw Error('timeout')};
 await send('Network.enable');await send('Network.setBlockedURLs',{urls:['https://*','http://*goatcounter*','http://*posthog*']});
 await send('Page.enable');await send('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:3,mobile:true});await send('Emulation.setTouchEmulationEnabled',{enabled:true,maxTouchPoints:2});
 async function load(page){await send('Page.navigate',{url:base+'/'+page+'?hrafel_qa=1'});await wait(()=>ev("document.readyState==='complete' && location.pathname.endsWith("+JSON.stringify(page)+")"));await sleep(150)}
 async function check(page){await load(page);let result=await ev("(()=>{const q=[...document.querySelectorAll('button,[role=button],canvas')];const editable=[...document.querySelectorAll('input,textarea,[contenteditable=true]')].filter(e=>!['checkbox','radio','button','submit','range','color','hidden'].includes(e.type));return {style:[...document.styleSheets].some(x=>x.href?.includes('game-touch.css?v=1')),body:getComputedStyle(document.body).userSelect,controls:q.length,wrong:q.filter(e=>getComputedStyle(e).userSelect!=='none').map(e=>e.id||e.tagName),editing:editable.filter(e=>getComputedStyle(e).userSelect!=='text').map(e=>e.id||e.tagName)}})()");assert(result.style,page+' stylesheet missing');assert.equal(result.body,'none',page);assert.deepEqual(result.wrong,[],page+' controls');assert.deepEqual(result.editing,[],page+' editable controls');console.log('PASS',page,result.controls+' controls');}
 for(const p of pages){if(p.endsWith('/eski.html')||p.endsWith('/online.html')||p.endsWith('/ranked.html')||p.endsWith('/yayin.html'))continue;try{await check(p)}catch(e){console.log('FAIL',p,e.message);throw e}}
 await load('fener-ve-poyraz/index.html');
 const point=async(sel)=>ev("(()=>{const r=document.querySelector("+JSON.stringify(sel)+").getBoundingClientRect();return {x:Math.round(r.left+r.width/2),y:Math.round(r.top+r.height/2)}})()");
 async function tap(sel,delay=100){const p=await point(sel);await send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[p]});await sleep(delay);await send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await sleep(180)}
 await tap('#pause');await wait(()=>ev("document.querySelector('#menu')?.open"));
 // Chromium cannot reproduce iOS native handles; verifies selection state, actual activation and pause/resume.
 await tap('#resume',900);assert.equal(await ev("String(getSelection())"),'','long touch selected text');
 if(await ev("document.querySelector('#menu').open"))await tap('#resume');
 await wait(()=>ev("!document.querySelector('#menu').open"));
 await tap('#pause');await wait(()=>ev("document.querySelector('#menu').open"));await tap('#resume');await wait(()=>ev("!document.querySelector('#menu').open"));
 console.log('PASS Fener long press, start, pause, resume');
 await send('Emulation.setDeviceMetricsOverride',{width:1366,height:768,deviceScaleFactor:1,mobile:false});await send('Emulation.setTouchEmulationEnabled',{enabled:false});await load('fener-ve-poyraz/index.html');const pause=await point('#pause');await send('Input.dispatchMouseEvent',{type:'mousePressed',button:'left',clickCount:1,...pause});await send('Input.dispatchMouseEvent',{type:'mouseReleased',button:'left',clickCount:1,...pause});await wait(()=>ev("document.querySelector('#menu')?.open"));
 const p=await point('#resume');await send('Input.dispatchMouseEvent',{type:'mousePressed',button:'left',clickCount:1,x:p.x-15,y:p.y});await send('Input.dispatchMouseEvent',{type:'mouseMoved',button:'left',buttons:1,x:p.x+20,y:p.y});await send('Input.dispatchMouseEvent',{type:'mouseReleased',button:'left',clickCount:1,x:p.x+20,y:p.y});assert.equal(await ev("String(getSelection())"),'');console.log('PASS desktop selection suppression');
 }finally{ws?.close();chrome.kill();server.close()}}
main().catch(e=>{console.error(e);process.exitCode=1});
