'use strict';
(function(root){
 const VALID=[0,40,70,100];
 function createModel({seed,duration,results,host=false,theme='miras'}){
  if(!/^(d\d{8}|r[0-9a-f]{8})$/.test(seed)||![15,20,30].includes(duration)||!Array.isArray(results)||results.length!==6)throw new Error('Invalid finished game');
  const marks=results.map(r=>{if(!VALID.includes(r.points)||r.correct!==(r.points>0))throw new Error('Invalid round points');return r.points});
  const score=marks.reduce((s,p)=>s+p,0),correct=marks.filter(Boolean).length,day=seed[0]==='d'?seed.slice(7,9)+'.'+seed.slice(5,7)+'.'+seed.slice(1,5):null;
  return Object.freeze({seed,duration,score,correct,marks:Object.freeze(marks),host:!!host,day,...(theme==='lezzet'?{theme:'lezzet'}:{})});
 }
 function challengeLink(model,origin){const u=new URL('/sehir-dedektifi/',origin);u.search=new URLSearchParams({set:model.seed,sure:String(model.duration),hedef:String(model.score)});if(model.theme==='lezzet')u.searchParams.set('tema','lezzet');return u.href}
 function shareText(model,origin){return (model.theme==='lezzet'?'Şehir Dedektifi · Lezzet Dosyaları':'Şehir Dedektifi')+' · '+model.score+'/600 puan ('+model.correct+'/6 doğru). Aynı 6 dosyada beni geçebilir misin? '+challengeLink(model,origin)}
 function render(canvas,model){
  canvas.width=1080;canvas.height=1920;const c=canvas.getContext('2d'),W=1080,H=1920;
  const rect=(x,y,w,h,fill)=>{c.fillStyle=fill;c.fillRect(x,y,w,h)};
  const txt=(str,x,y,size,color,weight='700',align='left')=>{c.font=weight+' '+size+'px system-ui, sans-serif';c.fillStyle=color;c.textAlign=align;c.textBaseline='alphabetic';c.fillText(str,x,y)};
  const line=(x1,y1,x2,y2,color,w=2)=>{c.beginPath();c.moveTo(x1,y1);c.lineTo(x2,y2);c.strokeStyle=color;c.lineWidth=w;c.stroke()};
  rect(0,0,W,H,'#23212d');for(let x=40;x<W;x+=48)line(x,0,x,H,'#2e2c38',1);for(let y=40;y<H;y+=48)line(0,y,W,y,'#2e2c38',1);
  rect(90,192,900,8,'#f2c17a');txt('KUZGUN OYUN',90,167,36,'#f2c17a','800');txt('DOSYA / SONUÇ',990,167,28,'#c9c0c6','600','right');
  txt('Şehir',88,344,125,'#fff4de','900');txt('Dedektifi.',88,474,125,'#f2c17a','900');
  txt(model.theme==='lezzet'?'LEZZET DOSYALARI':model.host?'YAYINCI TURU':model.day?'GÜNLÜK DOSYA':'ÖZEL DOSYA',90,562,30,'#ddd2cb','800');txt((model.day||'YENİ SET')+'  ·  '+model.duration+' SN',990,562,28,'#ddd2cb','600','right');
  rect(82,614,916,678,'#8b7357');rect(82,600,916,678,'#f2e3c5');
  txt('DOSYA KAPANDI',130,674,31,'#8c4d38','800');line(130,702,950,702,'#bba88a',3);
  txt(String(model.score),125,904,210,'#28242f','900');txt('/ 600',950,892,64,'#756555','700','right');
  txt(model.correct+' / 6 DOĞRU',130,982,47,'#43362c','800');
  const step=139;model.marks.forEach((p,i)=>{const x=130+i*step;rect(x,1040,118,116,p?'#3a6552':'#a45b4e');txt(p?'✓':'×',x+59,1099,47,'#fff4de','800','center');txt(String(p),x+59,1140,30,'#fff4de','800','center')});
  txt('İlk ipucu 100 · ikinci 70 · üçüncü 40',130,1227,30,'#5b4f43','600');
  txt('Beni geçebilir misin?',540,1455,66,'#fff4de','900','center');txt('Aynı 6 dosya. Aynı süre.',540,1535,42,'#d3cbd2','600','center');
  rect(90,1594,900,100,'#f2c17a');txt('kuzgungames.com.tr',540,1661,56,'#2c2630','900','center');
  txt('Şehir Dedektifi · Ücretsiz',540,1770,30,'#d3cbd2','600','center');
  txt('Oyun puanı • Sunucu doğrulaması yok',540,1820,26,'#a9a1a9','500','center');
  return canvas
 }
 const api={createModel,challengeLink,shareText,render};if(typeof module==='object')module.exports=api;else root.CityShare=Object.freeze(api)
})(globalThis);
