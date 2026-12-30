'use strict';
const fs=require('node:fs'),path=require('node:path'),{PNG}=require('pngjs');
const {discover,profiles}=require('./hrafel-qa.cjs');
const {inventory,read}=require('./game-touch-webkit.cjs');
const out=process.env.QA_OUT||'qa-out',before=process.env.QA_BEFORE||'qa-before';
const required=Object.keys(profiles);
const routes=discover(inventory(read('portal/tests/game-touch.cjs')));
const rows=[],problems=[];
const esc=v=>String(v).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
function delta(a,b){
  const decode=f=>PNG.sync.read(fs.readFileSync(f));
  const A=decode(a),B=decode(b);
  if(A.width!==B.width||A.height!==B.height)return 100;
  let bad=0;
  for(let i=0;i<A.data.length;i+=4)
    if([0,1,2].some(k=>Math.abs(A.data[i+k]-B.data[i+k])>32))bad++;
  return +(100*bad/(A.width*A.height)).toFixed(2);
}
const needsReview=r=>r.overflow>2||r.diff>=5||r.fps<25||r.slower||r.quiet||r.noBase;
for(const profile of required){
  const baseline=path.join(before,profile,'results.json');
  const prev=fs.existsSync(baseline)?JSON.parse(fs.readFileSync(baseline)):null;
  const valid=prev && prev.profile===profile && prev.sha===process.env.QA_BASE;
  const prior=new Map(valid?prev.rows.map(r=>[r.route,r]):[]);
  if(process.env.QA_BASE && !valid)problems.push(profile+' referans sürümü eksik veya yanlış');
  const file=path.join(out,profile,'results.json');
  if(!fs.existsSync(file)){problems.push(profile+' eksik');continue}
  const doc=JSON.parse(fs.readFileSync(file));
  if(!process.env.GITHUB_SHA||doc.sha!==process.env.GITHUB_SHA||doc.profile!==profile||
    doc.expected!==routes.length||doc.rows.length!==routes.length||
    !routes.every(r=>doc.rows.some(x=>x.route===r&&x.profile===profile)))problems.push(profile+' sürüm veya kapsam hatası');
  for(const row of doc.rows){
    const name=encodeURIComponent(row.route).replaceAll('%2F','~')+'.png';
    const img=path.join(out,profile,name),ref=path.join(before,profile,name);
    if(row.image!==name||!fs.existsSync(img)){row.ok=false;row.error='Görüntü eksik'}
    else if(prior.get(row.route)?.image===name && fs.existsSync(ref)){
      const old=prior.get(row.route);
      if(old.ok && old.ms>0 && row.ms>0){
        row.deltaMs=row.ms-old.ms;
        row.slower=row.deltaMs>=250 && row.ms>=old.ms*1.5;
      }
      row.diff=delta(img,ref);
      if(row.diff>=5)fs.copyFileSync(ref,img+'.old.png');
    }
    row.noBase=!!process.env.QA_BASE && row.diff==null;
    row.quiet=row.audioPeak!=null && !(row.audioPeak>0.0001);
    if(!row.ok)problems.push(profile+' '+row.route);
    rows.push(row);
  }
}
if(process.env.QA_BASE)for(const profile of required)
  if(!rows.some(r=>r.profile===profile && r.diff!=null))problems.push(profile+' görsel karşılaştırma eksik');
const passed=rows.filter(x=>x.ok).length,total=routes.length*required.length;
const games=routes.map(route=>{
  const checks=rows.filter(r=>r.route===route);
  const successes=checks.filter(r=>r.ok).length;
  const review=checks.some(r=>needsReview(r));
  return {route,score:Math.round(successes*100/required.length),status:successes<required.length?'Eksik veya hatalı':review?'İncele':'Geçti'};
});
const summary={base:process.env.QA_BASE,games,sha:process.env.GITHUB_SHA,at:new Date(),passed,total,problems,rows};
fs.writeFileSync(path.join(out,'summary.json'),JSON.stringify(summary,null,2));
const label=problems.length?'Kontrol geçmedi':'Otomatik kontroller geçti';
const headline=label+' · '+passed+'/'+total+' · '+routes.length+' rota';
console.log(headline,problems);
const reviewRows=rows.filter(r=>needsReview(r));
const snapshot={
  schema:'hrafel-qa/v2',sha:summary.sha,base:summary.base,at:summary.at,
  run:process.env.GITHUB_RUN_ID||null,passed,total,problems,review:reviewRows.length,
  profiles:required.map(profile=>{
    const sample=rows.filter(r=>r.profile===profile);
    const times=sample.map(r=>r.ms).filter(Number.isFinite).sort((a,b)=>a-b);
    return {profile,compared:sample.filter(r=>r.diff!=null).length,slow:sample.filter(r=>r.slower).length,
      p95ms:times[Math.ceil(times.length*.95)-1]??null,quiet:sample.filter(r=>r.quiet).length};
  })
};
fs.writeFileSync(path.join(out,'hrafel-os.json'),JSON.stringify(snapshot,null,2));
if(process.env.GITHUB_STEP_SUMMARY)fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY,
  '### Profil karşılaştırması\n'+snapshot.profiles.map(v=>'- '+v.profile+' · '+v.compared+' kare · p95 '+(v.p95ms??'—')+' ms · '+v.slow+' yavaşlama · '+v.quiet+' ses uyarısı').join('\n')+'\n\n');
console.log('Visual comparisons',rows.filter(r=>r.diff!=null).length);
for(const r of reviewRows)console.log('REVIEW',r.profile,r.route,JSON.stringify({fps:r.fps,overflow:r.overflow,diff:r.diff,quiet:r.quiet,slower:r.slower,noBase:r.noBase}));
if(process.env.GITHUB_STEP_SUMMARY)fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY,
  '| Rota | Profil geçiş oranı | Durum |\n|---|---:|---|\n'+games.map(g=>'| '+g.route+' | %'+g.score+' | '+g.status+' |').join('\n')+'\n\n');

if(process.env.GITHUB_STEP_SUMMARY)fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY,'## HRAFEL QA — '+headline+'\n'+problems.map(s=>'- '+s).join('\n')+'\n\nFiziksel cihaz ve Batuhan onayı ayrı.\n');
const table=rows.map(r=>{
  const review=needsReview(r);
  const kind=!r.ok?'Hata':review?'İncele':'Geçti';
  const pic=esc(r.profile+'/'+r.image);
  const tests=[r.toggles&&(r.overviewKey?'M kısayolu ve efekt düğmesi':'Genel görünüm ve efekt düğmeleri'),r.motion&&('Hareket '+r.motion+' örnek'),r.audioPeak!=null&&(r.quiet?'Ses sinyali saptanmadı':'Ses sinyali var'),r.slower&&'Yavaşlama',r.noBase&&'Referans yok',r.save&&'Kayıt',r.radio&&'Radyo seçimi',r.drive&&'Sürüş ve sıfırlama',r.resume&&'Duraklat ve devam',r.recovery&&'503 sonrası dönüş',r.tap&&'Dokunma'].filter(Boolean).join(' · ')||'DOM ve CSS';
  return '<tr data-status="'+kind+'"><td><b>'+esc(r.route)+'</b><br>'+esc(tests)+'<br>'+esc(r.error||'')+'</td><td>'+esc(r.profile)+'</td><td>'+kind+'</td><td>'+(r.ms??'—')+'</td><td>'+(r.deltaMs??'—')+'</td><td>'+(r.fps??'—')+'</td><td>'+(r.heap?Math.round(r.heap/1048576):'—')+'</td><td>'+(r.overflow??'—')+'</td><td>'+(r.diff==null?'—':r.diff+'%')+'</td><td>'+(r.image?'<a href="'+pic+'">Aç</a>':'—')+(r.diff>=5?' · <a href="'+pic+'.old.png">Önceki</a>':'')+'</td></tr>';
}).join('');
fs.writeFileSync(path.join(out,'index.html'),`<!doctype html><html lang="tr"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>HRAFEL QA</title><style>body{background:#101821;color:#f0f3f6;margin:4vw;font:15px/1.55 system-ui}h1,a,strong{color:#77e2cc}div{overflow:auto}table{border-collapse:collapse;width:100%}td,th{padding:12px;text-align:left;border-bottom:1px solid #344454}td:first-child{min-width:235px;max-width:430px;overflow-wrap:anywhere}input,select{padding:12px;border:0;border-radius:6px;margin:4px}tr[data-status=Hata]{color:#ffa397}tr[data-status=İncele]{color:#ffcd86}small{overflow-wrap:anywhere}</style>
<h1>HRAFEL QA</h1><small>${esc(summary.at.toISOString())} · ${esc(summary.sha)}</small>
<h2>${esc(headline)}</h2><p>${esc(problems.join(' · '))}</p>
<p>Fiziksel cihaz kabulü ve yayın kararı ayrı. WebKit açık, Android Chromium koyu, masaüstü Chromium açık. Çizgi ölçüm yok demektir. İzole yükleme ve kısa kare örneği cihaz performansını temsil etmez.</p>
<details><summary>Rota bazında durum · ${games.length} sayfa</summary>
<p>Oran, geçen profil sayısının üç profile bölünmesiyle hesaplanır. İncele uyarısı 2 pikselden fazla yatay taşma, %5 veya daha büyük görüntü farkı ya da 25 FPS altındaki kısa örneği, eksik referansı, sessizliği veya en az 250 ms ve %50 yavaşlamayı işaretler.</p>
<table>${games.map(g=>'<tr><td>'+esc(g.route)+'</td><td>%'+g.score+'</td><td>'+g.status+'</td></tr>').join('')}</table></details>
<input id="search"  placeholder="Oyun veya profil ara"><select id="filter"><option value="">Tümü</option><option>Hata</option><option>İncele</option><option>Geçti</option></select><strong id="count"></strong>
<div><table><thead><tr><th>Rota / kapsam</th><th>Profil</th><th>Durum</th><th>ms</th><th>Δ ms</th><th>FPS</th><th>MiB</th><th>Taşma px</th><th>Fark</th><th>Kare</th></tr></thead><tbody>${table}</tbody></table></div>
<script>function update(){const filter=document.querySelector('#filter');let n=0;for(const tr of document.querySelectorAll('tr[data-status]')){tr.hidden=!tr.textContent.toLowerCase().includes(document.querySelector('#search').value.toLowerCase())||!!filter.value&&tr.dataset.status!==filter.value;if(!tr.hidden)n++}document.querySelector('#count').textContent=n+' satır'}document.oninput=update;update()</script></html>`);
if(problems.length)process.exitCode=1;
