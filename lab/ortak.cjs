const {chromium,webkit}=require('playwright'),fs=require('fs'),path=require('path');
const kok=path.join(__dirname,'..'),O='https://kuzgungames.com.tr';fs.mkdirSync('out',{recursive:true});
const TUR={html:'text/html',js:'text/javascript',css:'text/css',webp:'image/webp',png:'image/png',jpg:'image/jpeg',svg:'image/svg+xml',mp3:'audio/mpeg',woff2:'font/woff2',json:'application/json'};
async function ac(tarayici,ad,{en=390,boy=844,dok=true,acik}={}){
 const c=await tarayici.newContext({viewport:{width:en,height:boy},hasTouch:dok,isMobile:dok,deviceScaleFactor:2,ignoreHTTPSErrors:false});
 if(!process.env.CANLI)await c.route(O+'/**',r=>{let y=new URL(r.request().url()).pathname;if(y.endsWith('/'))y+='index.html';const f=path.join(kok,y);if(!fs.existsSync(f))return r.fulfill({status:404,body:''});let g=fs.readFileSync(f);if(acik&&y.endsWith('sohbet.js'))g=g.toString().replace(/const ACIK=.*/,'const ACIK='+acik+';');r.fulfill({body:g,contentType:TUR[f.split('.').pop()]||'application/octet-stream'})});
 await c.route(/goatcounter|posthog/,r=>r.abort());
 const p=await c.newPage();p.ad=ad;p.on('pageerror',e=>console.log('HATA',ad,e.message));p.on('console',m=>{if(['error','warning'].includes(m.type()))console.log('konsol',ad,m.text().slice(0,200))});
 p.kare=async n=>{await p.screenshot({path:'out/'+n+'-'+ad+'.png'});};
 return p;
}
async function oda(a,b,oyun){
 await a.goto(O+'/online/?oyun='+oyun);await a.fill('#name','Deneme A');await a.click('#create');
 await a.waitForSelector('.code',{timeout:20000});const kod=(await a.textContent('.code')).trim();
 await b.goto(O+'/online/#'+kod);await b.fill('#name','Deneme B');await b.click('#join button');
 await b.waitForSelector('[data-op=ready]',{timeout:20000});await a.waitForSelector('[data-op=ready]',{timeout:20000});return kod;
}
async function basla(a,b){await a.click('[data-op=ready]');await a.waitForTimeout(700);await b.click('[data-op=ready]');await a.waitForTimeout(2500)}
module.exports={ac,oda,basla,chromium,webkit,O};
