const {chromium,webkit}=require('playwright'),fs=require('fs');
const sayfa=JSON.parse(fs.readFileSync('lab/sayfalar.json'));
module.exports=async(base)=>{
 fs.mkdirSync('out/a',{recursive:true});const b=await webkit.launch();const son=[];
 const is=sayfa.slice();
 async function isci(){for(let u;u=is.shift();){
  const c=await b.newContext({viewport:{width:390,height:720},deviceScaleFactor:1,colorScheme:'dark',isMobile:true,hasTouch:true,locale:'tr-TR',timezoneId:'Europe/Istanbul'});
  const p=await c.newPage(),err=new Set();
  p.on('pageerror',e=>err.add('JS '+String(e).slice(0,140)));p.on('console',m=>{if(m.type()==='error')err.add('C '+m.text().slice(0,140))});p.on('response',r=>{if(r.status()>=400)err.add(r.status()+' '+r.url())});
  await p.route(/gc\.zgo\.at|goatcounter|posthog/,r=>r.abort());
  const ad=u.replace(/[^a-z0-9]+/gi,'_').replace(/^_|_$/g,'')||'ana',s={u};
  let bitir;const sinir=new Promise((_,r)=>bitir=setTimeout(()=>r(Error('40 sn doldu')),40000));
  try{await Promise.race([sinir,(async()=>{
   const t0=Date.now();await p.goto(base+u+(u.includes('?')?'&':'?')+'hrafel_qa=1',{waitUntil:'load',timeout:20000});s.ms=Date.now()-t0;await p.waitForTimeout(2200);
   const bak=()=>p.evaluate(()=>{const g=e=>{const r=e.getBoundingClientRect(),q=getComputedStyle(e);return r.width>1&&r.height>1&&q.visibility!=='hidden'&&q.display!=='none'&&+q.opacity>.05&&r.bottom>0&&r.top<innerHeight};
    const d=[...document.querySelectorAll('button,a[href],[role=button]')].filter(g);
    return{tasma:document.documentElement.scrollWidth-innerWidth,kucuk:d.filter(e=>{const r=e.getBoundingClientRect();return(r.height<34||r.width<28)&&getComputedStyle(e).display!=='inline'}).map(e=>(e.textContent.trim()||e.getAttribute('aria-label')||e.id).slice(0,18)+' '+Math.round(e.getBoundingClientRect().width)+'x'+Math.round(e.getBoundingClientRect().height)).slice(0,5),ev:[...document.querySelectorAll('a[href]')].some(a=>['/','/en/'].includes(new URL(a.href,location.href).pathname)&&new URL(a.href).host===location.host),dis:d.filter(e=>{const r=e.getBoundingClientRect();return r.right>innerWidth+3||r.left<-3}).length,dugme:d.map(e=>e.textContent.trim().replace(/\s+/g,' ').slice(0,16)).filter(Boolean).slice(0,9)}});
   Object.assign(s,await bak());await p.screenshot({path:'out/a/'+ad+'-1.jpg',type:'jpeg',quality:70});
   const once=p.url();
   const kim=await p.evaluate(()=>{const g=e=>{const r=e.getBoundingClientRect();return r.width>40&&r.height>25&&r.bottom>0&&r.top<innerHeight&&getComputedStyle(e).visibility!=='hidden'};
    const l=[...document.querySelectorAll('button,[role=button],a[href]')].filter(g);const e=l.find(e=>/^(▶|►)?\s*(hemen )?(oyna|başla|play|start|günün|bugün|yola|devam|kazmaya|yeni|maça|göreve|hazırım|tek )/i.test(e.textContent.trim())&&!/sayfa/.test(e.textContent))||null;if(!e)return null;e.setAttribute('data-lab','1');return e.textContent.trim().slice(0,24)});
   s.bas=kim;if(kim){await p.click('[data-lab]',{timeout:3000}).catch(e=>s.basHata=String(e).slice(0,90))}else await p.mouse.click(195,400);
   await p.waitForTimeout(3500);await p.mouse.click(195,430);await p.waitForTimeout(1200);
   const k=await bak();s.tasma2=k.tasma;s.dis2=k.dis;s.git=p.url()!==once?p.url().replace(base,''):undefined;await p.screenshot({path:'out/a/'+ad+'-2.jpg',type:'jpeg',quality:70});
  })()])}catch(e){s.dustu=String(e).slice(0,200)}
  s.err=[...err];son.push(s);console.log(JSON.stringify(s));clearTimeout(bitir);await Promise.race([c.close(),new Promise(r=>setTimeout(r,4000))]);
 }}
 await Promise.all([1,2,3,4,5].map(isci));setTimeout(()=>process.exit(0),4000);await b.close();
};
