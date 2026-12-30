/* Güncel oyun motorları üzerinde manuel yayıncı kontrolü.
   Oyun kayıtlarını okumaz/yazmaz. Klasik yayın rotaları aynen kalır. */
(function(root,f){
 const node=typeof module==='object'&&module.exports;
 const api=f(node?require('../plaka-oyunu/motor.js'):root.PlakaYol,node?require('../bilgi-yarismasi/motor.js'):root.BilgiMotor,node?require('../kutu-yarismasi/motor.js'):root.KutuMotor,node?require('../sehir-dedektifi/dedektif-engine.js'):root.Dedektif);
 if(node)module.exports=api;else root.YayinStudio=api;
})(globalThis,(P,B,K,D)=>{
'use strict';
const games={plaka:'Plaka Kapışması',bilgi:'Bilgi Merdiveni',kutu:'Kutu Kapışması',miras:'Şehir Dedektifi',lezzet:'Lezzet Dosyaları'};
const num=n=>Number(n).toLocaleString('tr-TR'),cl=(value,label,disabled=false)=>({value:String(value),label,disabled});
const validSeed=x=>typeof x==='string'&&/^\d{1,10}$/.test(x)&&Number(x)<=4294967295;
function random(seed){let a=Number(seed)>>>0;return()=>{a=(a+0x6D2B79F5)|0;let t=Math.imul(a^a>>>15,a|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296}}
function shuffle(a,r){a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
function themedDeck(seed,theme){
 const r=random(seed),pool=[...D.districts.values()].filter(d=>d.sources.some(s=>s.type===theme));
 return shuffle(pool,r).slice(0,3).map(d=>{
  const row=shuffle(d.sources.filter(s=>s.type===theme),r)[0],other=shuffle(pool.filter(x=>x.code!==d.code),r)[0],fake=shuffle(other.sources.filter(s=>s.type===theme),r)[0];
  const types=theme==='lezzet'?['plate','photo','ticket']:['stone','photo','ticket'];
  const good=row.clues.map((text,i)=>({code:d.code,fake:false,type:types[i],text,source:row.source,sourceLabel:row.sourceLabel||'Kaynak'}));
  const f={code:other.code,fake:true,type:theme==='lezzet'?'plate':'stone',text:fake.clues[0],source:fake.source,sourceLabel:fake.sourceLabel||'Kaynak'};
  return {code:d.code,objects:[good[2],...shuffle([good[0],good[1],f],r)].map((o,index)=>({...o,index})),landmark:theme==='lezzet'?'food':'heritage',fact:row.fact};
 });
}
function create(game,seed,level=0,seconds=30){
 if(!Object.hasOwn(games,game)||!validSeed(String(seed)))throw Error('Geçersiz oyun veya tohum');
 seed=String(seed);level=Number(level);seconds=Number(seconds);
 if(!Number.isInteger(level)||level<0||level>(game==='bilgi'?5:2)||![15,20,30,0].includes(seconds))throw Error('Geçersiz yayın ayarı');
 const s={game,seed,level,seconds,paused:false,selected:null,feedback:null,marks:{},hint:null,roundIndex:0,done:false,score:0};
 if(game==='plaka')s.data=P.yeni({tohum:seed,mod:'yol',seviye:level,bas:34});
 else if(game==='bilgi')s.data=B.basla(B.YER[level],seed);
 else if(game==='kutu')s.data=K.yeni(Number(seed),level);
 else{s.deck=themedDeck(seed,game);s.data=D.create(s.deck[0]);s.rounds=[]}
 return s;
}
const statement=z=>z.tur==='az'?'Kutunda '+num(z.n)+' puandan az var.':z.tur==='cok'?'Kutunda en az '+num(z.n)+' puan var.':z.tur==='uc'?'Kutunda '+z.liste.map(num).join(' / ')+' var.':'Kutunda '+num(z.n)+' yok.';
function view(s){
 const d=s.data,base={title:games[s.game],choices:[],actions:[],stats:[],message:'',prompt:'',kind:'choices',done:s.done};
 if(s.feedback)return {...base,...s.feedback,feedback:true,actions:[cl('next','Devam et')],stats:stats(s)};
 if(s.done)return {...base,prompt:'Yayın turu tamamlandı',message:finishText(s),stats:stats(s),done:true,...(s.game==='kutu'?{history:d.sozler.map((z,i)=>(i+1)+'. tur: '+statement(z)+' · '+(z.dogru?'Doğru':'Yalan')+(s.marks[i]?' · '+s.marks[i]:''))}:{})};
 if(s.game==='plaka'){
  if(d.molada)return {...base,prompt:'Mola durağı',message:'Sohbete sor: hangi desteği alalım?',choices:[cl('cay','Çay · +1 yakıt'),cl('simit','Simit · +1 yardım'),cl('kestirme','Kestirme · yüksek risk')],stats:stats(s)};
  const q=P.soru(d);if(!q)return base;
  const isCode=q.tur!=='arac',prompt=q.tur==='arac'?P.kod(q.n)+' plakası hangi ile ait?':P.ad(q.n)+' ilinin plakası nedir?';
  return {...base,prompt,message:s.hint?.rakam?'Kuzgo ilk rakamı söyledi: '+s.hint.rakam:q.defterden?'Kuzgo defterindeki eski soruyu tekrar soruyor.':q.kestirme?'Kestirme · doğru cevap üç kat puan.':'Sohbetteki tahmini seç ve onayla.',kind:q.tur==='yaz'?'code':'choices',choices:q.secenek.map(n=>cl(n,isCode?P.kod(n):P.ad(n),s.hint?.kapat===n)),actions:d.yardim?[cl('hint','Kuzgo’ya sor')]:[],stats:stats(s)};
 }
 if(s.game==='bilgi'){
  if(d.evre==='secim')return {...base,prompt:'Sıradaki konuyu seç',choices:B.kartlar(d).map((c,i)=>cl(i,B.KONU[c.konu].ad+(c.ceviz?' · 2 basamak':'') )),stats:stats(s)};
  if(d.evre==='hediye')return {...base,prompt:'Sahanlık hediyesini seç',choices:d.hediye.flatMap((h,i)=>B.HEDIYE[h]?[cl(i,B.HEDIYE[h].ad+' · '+B.HEDIYE[h].alt)]:[]),stats:stats(s)};
  if(d.evre==='soru'){const q=d.soru;return {...base,prompt:q.soru,message:d.oneri?'Kuzgo önerisi: '+q.sik[d.oneri.sik]+' (yanılabilir)':B.KONU[q.konu].ad+(q.ceviz?' · Ceviz: doğruysa 2 basamak':''),choices:q.sik.map((x,i)=>cl(i,x,q.ele.includes(i))),actions:Object.keys(d.joker).filter(k=>d.joker[k]).map(k=>cl('joker:'+k,B.JOKER[k])),stats:stats(s)}}
 }
 if(s.game==='kutu'){
  const messages=d.sozler.map((z,i)=>(i+1)+'. tur: '+statement(z)+(s.marks[i]?' · '+s.marks[i]:''));
  base.history=[...messages,'Kalan puanlar: '+K.kalan(d).map(num).join(' · ')];base.stats=stats(s);
  if(d.evre==='sec'||d.evre==='ac')return {...base,prompt:d.evre==='sec'?'Kendi kutunu seç':'Açılacak kutuyu seç',message:d.evre==='sec'?'Sohbete bir kutu numarası yazdır.':'Bu tur '+(K.TURLAR[d.tur]-d.turda)+' kutu kaldı.',kind:'boxes',choices:d.kutular.map((v,i)=>cl(i+1,d.acilan.includes(i)?num(v):d.benim===i?'Senin kutun':String(i+1),d.acilan.includes(i)||d.benim===i))};
  if(d.evre==='teklif')return {...base,prompt:'Kuzgo’nun teklifi: '+num(d.teklifler.at(-1))+' puan',message:statement(d.sozler.at(-1)),choices:[cl('accept','Teklifi kabul et'),cl('reject','Reddet, devam et')],actions:[...(!d.pazarlik?[cl('bargain','Pazarlık yap')]:[]),cl('mark:true','Son sözü doğru işaretle'),cl('mark:false','Son sözü yalan işaretle')]};
  if(d.evre==='son')return {...base,prompt:'Son karar: kutunu tut veya değiştir',choices:[cl('keep','Kutumu tut'),cl('swap','Kutumu değiştir')]};
 }
 if(s.game==='miras'||s.game==='lezzet'){
  const evidence=d.round.objects.map((o,i)=>({i,text:d.open[i]?o.text:'Kapalı kanıt',open:d.open[i]}));
  if(d.correct)return {...base,prompt:'Sahte kanıt hangisi?',message:D.names[d.round.code-1]+' bulundu. İzleyiciler sahte kanıtı seçsin.',choices:evidence.map(o=>cl(o.i,o.text)),evidence,stats:stats(s)};
  return {...base,prompt:'Kuzgo hangi şehirde?',message:'Haritadan veya il listesinden tahmini seç; yanlışta mesafe/yön gösterilir.',kind:'map',evidence,choices:D.names.map((n,i)=>cl(i+1,n,d.pins.includes(i+1))),actions:evidence.filter(o=>!o.open).map(o=>cl('reveal:'+o.i,'Kanıt '+(o.i+1)+' aç')),stats:stats(s)};
 }
 return base;
}
function stats(s){const d=s.data;
 if(s.game==='plaka')return [['Yol',d.adim+'/'+(d.yol.length-1)],['Yakıt',d.yakit],['Vites',d.vites],['Puan',num(d.puan)]];
 if(s.game==='bilgi')return [['Merdiven',d.yer.ad],['Basamak',d.b+'/'+d.yer.n],['Can',d.can],['Puan',num(d.puan)]];
 if(s.game==='kutu')return [['Tur',Math.min(d.tur+1,6)+'/6'],['Hedef',num(K.SEVIYELER[d.seviye].hedef)],['Kuzgo’nun yalanı',K.SEVIYELER[d.seviye].yalan],['Kalan kutu',20-d.acilan.length]];
 return [['Dosya',s.roundIndex+1+'/3'],['Kanıt puanı',d.base],['Toplam',num(s.score)],['İşaret',d.pins.length]];
}
function finishText(s){const d=s.data;if(s.game==='plaka')return (d.bitti==='vardi'?'Varış noktasına ulaştın!':'Yakıt bitti.')+' '+num(d.puan)+' puan.';if(s.game==='bilgi')return (d.vardi?'Zirveye ulaştın!':'Canlar bitti.')+' '+num(d.puan)+' puan.';if(s.game==='kutu')return num(d.sonuc.puan)+' puan · '+(d.sonuc.kazandi?'Hedef geçildi!':'Hedefin altında.')+' Kendi kutun: '+num(d.sonuc.kutu)+'.';return num(s.score)+' / 390 puan.'}
function selectable(s,v){if(s.paused||s.done||s.feedback)return false;const w=view(s);if(w.kind==='code')return /^\d{1,2}$/.test(v)&&Number(v)>=1&&Number(v)<=81;return w.choices.some(c=>c.value===String(v)&&!c.disabled)}
function select(s,v){v=String(v);if(!selectable(s,v))return false;s.selected=v;return true}
function feedback(s,prompt,message,after){s.feedback={prompt,message};s.after=after;s.selected=null}
function commit(s,remaining=0,timeout=false){
 if(s.paused||s.done||s.feedback)return false;if(!timeout&&!selectable(s,s.selected||''))return false;
 const v=s.selected,d=s.data;s.selected=null;
 if(s.game==='plaka'){
  if(d.molada){if(timeout)return false;s.data=P.mola(d,v);return true}
  const q=P.soru(d);if(!q)return false;s.data=P.cevap(d,timeout?null:Number(v),Math.min(1,Math.max(0,remaining)));s.hint=null;
  const last=s.data.gecmis.at(-1);feedback(s,last.dogru?'Doğru cevap!':'Doğru cevap: '+P.kod(q.n)+' '+P.ad(q.n),P.not(q.n),s.data.bitti?'done':null);
 }else if(s.game==='bilgi'){
  if(timeout)return false;
  if(d.evre==='secim')B.kartSec(d,Number(v));else if(d.evre==='hediye')B.hediyeAl(d,Number(v));else if(d.evre==='soru'){const r=B.cevapla(d,Number(v),0),q=r.soru;feedback(s,r.dogru?'Doğru cevap!':'Doğru cevap: '+q.dogru,q.neden||q.aciklama||q.acik||'',r.bitti?'done':null)}else return false;
 }else if(s.game==='kutu'){
  if(timeout)return false;
  if(d.evre==='sec')s.data=K.sec(d,Number(v)-1);
  else if(d.evre==='ac'){s.data=K.ac(d,Number(v)-1);feedback(s,'Kutu '+v+' açıldı',num(d.kutular[Number(v)-1])+' puan',null)}
  else if(d.evre==='teklif')s.data=K.karar(d,v==='accept');
  else if(d.evre==='son')s.data=K.son(d,v==='swap');else return false;
  if(s.data.evre==='bitti')s.done=true;
 }else{
  if(timeout)return false;
  if(d.correct){const r=D.suspect(d,Number(v));if(!r)return false;s.rounds.push(d);s.score+=r.score;feedback(s,r.correct?'Sahte kanıt bulundu!':'Sahte kanıt: '+(r.actual+1)+'. kanıt',d.round.fact,s.roundIndex===2?'done':'round')}
  else{const r=D.guess(d,Number(v));if(!r)return false;feedback(s,r.correct?'Şehir bulundu!':D.names[Number(v)-1]+' değil',r.correct?'Şimdi sahte kanıtı bul.':r.km+' km '+r.direction+' · '+r.score+' puan kaldı.',null)}
 }
 return true;
}
function act(s,a){
 if(a==='pause'){if(s.done)return false;s.paused=!s.paused;return true}
 if(s.paused||s.done)return false;
 if(a==='next'&&s.feedback){const after=s.after;s.feedback=null;s.after=null;if(after==='done')s.done=true;if(after==='round'){s.roundIndex++;s.data=D.create(s.deck[s.roundIndex])}return true}
 if(s.feedback||!view(s).actions.some(c=>c.value===a))return false;
 if(a==='hint'){const r=P.yardim(s.data);if(!r)return false;s.data=r.s;s.hint=r;s.selected=null;return true}
 if(a.startsWith('joker:')){const r=B.jokerKullan(s.data,a.slice(6));if(!r)return false;s.selected=null;return true}
 if(a==='bargain'){s.data=K.pazarlik(s.data);s.selected=null;return true}
 if(a.startsWith('mark:')){s.marks[s.data.sozler.length-1]=a==='mark:true'?'Doğru tahmini':'Yalan tahmini';return true}
 if(a.startsWith('reveal:')){const r=D.reveal(s.data,Number(a.slice(7)));s.selected=null;return r}
 return false;
}
function share(s,origin='https://kuzgungames.com.tr'){return origin+'/yayinci-oyunlari/studio.html?'+new URLSearchParams({oyun:s.game,tohum:s.seed,seviye:s.level,sure:s.seconds})}
return {games,validSeed,themedDeck,create,view,select,commit,act,share,stats,statement};
});
