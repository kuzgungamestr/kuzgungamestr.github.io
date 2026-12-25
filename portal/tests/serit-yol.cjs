'use strict';
// Serit Kacisi: her yol bitirilebilmeli, hicbir satir uc seridi birden kapatmamali, gunluk yol herkese ayni olmali
const assert=require('assert'),path=require('path'),M=require(path.join(__dirname,'..','..','serit-kacisi','motor.js'));
function sur(L,{G=.34,maks=240,turbo=true}={}){
 const o=M.oyuncu(),iz=[];let son=-1,gor=0;
 while(o.evre==='kos'&&o.t<maks){const e=[];M.adim(o,L,1/120,e);
  for(const n of L.nes)if(n.id>gor){gor=n.id;iz.push(n.tip+n.x.toFixed(1))}
  const yakin=L.nes.filter(n=>M.ENGEL.has(n.tip)&&n.tip!=='engel'&&n.tip!=='suru'&&n.savruk==null&&n.z-o.z>0&&n.z-o.z<40);
  for(const n of yakin){const s=new Set(yakin.filter(q=>Math.abs(q.z-n.z)<9&&q.v===n.v).map(q=>Math.round(q.x)));assert(s.size<3,'uc serit birden kapali')}
  if(o.t-son<G||Math.abs(o.x-o.serit)>.01)continue;
  const sure=[-1,0,1].map(s=>{let en=9;for(const n of L.nes){if(n.savruk!=null||n.kacis!=null||!M.ENGEL.has(n.tip))continue;const dz=n.z-o.z;if(dz<-M.BOY[n.tip])continue;const rel=Math.max(6,o.v-(n.v||0));let x=n.x;if(n.tip==='suru')x+=n.yon*n.hiz*dz/rel;const v=n.s1!=null&&n.sin?[n.x,n.s1]:[x];if(v.some(a=>Math.abs(a-s)<(n.tip==='suru'?1.1:.7)))en=Math.min(en,Math.max(0,dz-4)/rel)}return en});
  const odul=[-1,0,1].map(s=>L.nes.reduce((a,n)=>{const dz=n.z-o.z;return dz<0||dz/Math.max(6,o.v-(n.v||0))>1.6||Math.abs(n.x-s)>.3?a:a+({bidon:3,ceviz:.4,rampa:6}[n.tip]||0)},0));
  let en=o.serit,ep=-1e9;for(const s of [-1,0,1]){if(Math.abs(s-o.serit)>1&&sure[1]<.5)continue;const p=Math.min(sure[s+1],2.2)*3+odul[s+1]-Math.abs(s-o.serit)*.4;if(p>ep){ep=p;en=s}}
  if(en!==o.serit){M.git(o,Math.sign(en-o.serit));son=o.t}
  if(turbo&&o.turbo>=1&&sure[o.serit+1]<.9)M.turbo(o);
 }return {o,iz}}
M.ETAP.forEach((E,i)=>{const {o}=sur(M.etap(i));assert.equal(o.evre,'vardi',E.ad+' bitmiyor');const g=E.gorev.find(g=>g[0]==='ceviz');if(g)assert(o.ceviz+o.kacan>=g[1]*1.25,E.ad+' yeterli ceviz yok')});
for(let d=1;d<=20;d++){const t='2027-01-'+String(d).padStart(2,'0'),a=sur(M.gunluk(t)),b=sur(M.gunluk(t),{G:.5});assert(a.o.z>2000,t+' cok kisa '+a.o.z);const n=Math.min(60,a.iz.length,b.iz.length);assert(n>20);assert(a.iz.some((x,i)=>x!==sur.once?.[i]));sur.once=a.iz}
{const a=M.gunluk('2027-01-05'),b=M.gunluk('2027-01-05');assert.deepEqual(sur(a).iz,sur(b).iz)}
{const o=M.oyuncu(),L=M.etap(0);o.yakit=.001;while(o.evre==='kos')M.adim(o,L,1/60,[]);assert.equal(o.neden,'yakit')}
{const o=M.oyuncu(),L=M.etap(0);o.yakit=.001;o.ceviz=8;const e=[];for(let i=0;i<30;i++)M.adim(o,L,1/60,e);assert(e.some(x=>x[0]==='hediye')&&o.yakit>.3,'Kuzgo benzin getirir')}
console.log('serit yol testleri tamam');
