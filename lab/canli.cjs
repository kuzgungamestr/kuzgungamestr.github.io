const {chromium,webkit}=require('playwright'),fs=require('fs');
module.exports=async(kok='https://kuzgungames.com.tr')=>{
 fs.mkdirSync('out',{recursive:true});const ek=kok.includes('localhost')?'':'&k='+Date.now().toString(36);
 const P=[{n:'tel',b:webkit,w:390,h:664,m:1,u:'/',f:'dark'},{n:'pc',b:chromium,w:1440,h:900,u:'/',f:'light'},{n:'en',b:chromium,w:390,h:664,m:1,u:'/en/',f:'dark',az:4}];
 await Promise.all(P.map(async s=>{const b=await s.b.launch(),c=await b.newContext({viewport:{width:s.w,height:s.h},isMobile:!!s.m,hasTouch:!!s.m,deviceScaleFactor:s.m?2:1,colorScheme:s.f,locale:s.n==='en'?'en-GB':'tr-TR',timezoneId:'Europe/Istanbul'}),p=await c.newPage(),err=[],film=[];
  p.on('pageerror',e=>err.push(String(e)));p.on('response',r=>{if(r.status()>=400)err.push(r.status()+' '+r.url());if(r.url().includes('/portal/film/'))film.push(r.url().split('/').pop()+' '+r.status())});
  try{
   const r=await p.goto(kok+s.u+'?hrafel_qa=1'+ek);await p.waitForTimeout(1500);
   console.log(s.n,r.status(),JSON.stringify(await p.evaluate(()=>[document.querySelectorAll('#games .tile').length,document.querySelectorAll('#games .onizle button').length,document.querySelectorAll('.kgClip:enabled').length,document.documentElement.scrollWidth-innerWidth,document.querySelector('script[src*=arcade]').src.split('v=')[1]])),'onceden inen film',film.length);
   const bas=async(sec,i)=>{const k=p.locator(sec).nth(i);await k.evaluate(e=>e.scrollIntoView({block:'center',behavior:'instant'}));await p.waitForTimeout(150);s.m?await k.tap():await k.click();
     const v=await p.evaluate(async([sec,i])=>{const b=document.querySelectorAll(sec)[i],kutu=b.classList.contains('kgClip')?b:b.parentNode;for(let q=0;q<60;q++){const v=kutu.querySelector('video');if(v&&v.currentTime>1.2&&kutu.classList.contains('oynuyor'))break;await new Promise(r=>setTimeout(r,100))}const v=kutu.querySelector('video'),w=b.closest('.tile-wrap,.kgRelease');return {ad:w.querySelector('h3,strong').textContent,oyun:w.querySelector('a').getAttribute('href'),src:v?.currentSrc.split('/').pop(),t:v&&+v.currentTime.toFixed(1),sure:v&&+v.duration.toFixed(1),oynuyor:kutu.classList.contains('oynuyor')&&!v?.paused,video:document.querySelectorAll('video').length,etiket:b.getAttribute('aria-label')}},[sec,i]);
     const tam=v.oynuyor&&v.video===1&&v.t>1&&v.oyun.split('/').includes(v.src.split('.')[0]);console.log(s.n,tam?'TAMAM':'SORUN',JSON.stringify(v));
     await p.locator(sec).nth(i).locator('xpath=ancestor::article').screenshot({path:`out/${s.n}-${sec.includes('kgClip')?'y'+i:v.oyun.split('/').filter(x=>x&&x!=='en')[0]}.jpg`,type:'jpeg',quality:85});return v};
   const n=s.az||await p.locator('#games .onizle button').count();for(let i=0;i<n;i++)await bas('#games .onizle button',i);
   await p.evaluate(()=>document.querySelector('.oynuyor').scrollIntoView({block:'center'}));await p.waitForTimeout(200);await p.screenshot({path:'out/'+s.n+'-ekran.jpg',type:'jpeg',quality:82});
   const son=p.locator('#games .onizle button').nth(n-1);s.m?await son.tap():await son.click();await p.waitForTimeout(200);console.log(s.n,'ikinci basis kapatti',await p.evaluate(()=>[document.querySelectorAll('video').length,document.querySelectorAll('.oynuyor').length]));
   const y=await p.locator('.kgClip').count();for(let i=0;i<y;i++)await bas('.kgClip',i);
   const a=p.locator('#games .tile').nth(2);const h=await a.getAttribute('href');await a.evaluate(e=>e.scrollIntoView({block:'center',behavior:'instant'}));await p.waitForTimeout(300);const q=await a.boundingBox();s.m?await p.touchscreen.tap(q.x+q.width/2,q.y+40):await p.mouse.click(q.x+q.width/2,q.y+60);await p.waitForTimeout(1500);console.log(s.n,'karta basinca',h,'->',new URL(p.url()).pathname);
   console.log(s.n,'film istekleri',film.length,'hata',JSON.stringify([...new Set(err)].slice(0,6)));
  }catch(e){console.log(s.n,'DUSTU',String(e).slice(0,400))}await b.close()}));
};
