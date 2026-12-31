const http=require('http'),fs=require('fs'),path=require('path'),z=require('zlib'),{execFileSync,spawnSync}=require('child_process');
const T={html:'text/html; charset=utf-8',css:'text/css',js:'text/javascript',svg:'image/svg+xml',webp:'image/webp',png:'image/png',jpg:'image/jpeg',woff2:'font/woff2',json:'application/json',mp3:'audio/mpeg',mp4:'video/mp4'};
if(process.argv[2]==='srv'){http.createServer((q,r)=>{let p=decodeURIComponent(q.url.split(/[?#]/)[0]);if(p.endsWith('/'))p+='index.html';fs.readFile(path.join(process.cwd(),p),(e,b)=>{if(e){r.writeHead(404);return r.end()}const t=T[p.split('.').pop()]||'application/octet-stream',h={'content-type':t,'cache-control':'max-age=600'};if(/text|json|svg/.test(t)){b=z.gzipSync(b);h['content-encoding']='gzip'}r.writeHead(200,h);r.end(b)})}).listen(8124);return}
const s=require('child_process').spawn(process.execPath,[__filename,'srv'],{stdio:'ignore'});
const chrome=require('playwright').chromium.executablePath();
for(const u of ['/en/?hrafel_qa=1&yilbasi=1','/?hrafel_qa=1&yilbasi=1','/en/?hrafel_qa=1&yilbasi=0'])for(let i=0;i<3;i++){
 const o=spawnSync('npx',['--yes','lighthouse@12.8.2','http://localhost:8124'+u,'--quiet','--output=json','--only-categories=performance','--chrome-flags=--headless=new --no-sandbox'],{env:{...process.env,CHROME_PATH:chrome},maxBuffer:1e9});
 try{const j=JSON.parse(o.stdout),a=j.audits;console.log(u.slice(0,5),'PUAN',Math.round(j.categories.performance.score*100),['first-contentful-paint','largest-contentful-paint','total-blocking-time','cumulative-layout-shift','speed-index'].map(k=>k.split('-').map(x=>x[0]).join('')+' '+a[k].displayValue).join(', '),'KB',Math.round(a['total-byte-weight'].numericValue/1024),'dom',a['dom-size']?.numericValue,'LCP',JSON.stringify(a['largest-contentful-paint-element']?.details?.items?.map(x=>x.items.map(y=>y.node?y.node.snippet.slice(0,120):y.phase?y.phase+' '+Math.round(y.timing):0))))}catch(e){console.log('HATA',String(o.stderr).slice(-300))}
}
s.kill();
