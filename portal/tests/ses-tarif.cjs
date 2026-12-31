// portal/tools/sesler/*.json tarifleri: paket sitede mi, oyun her sesi cagiriyor mu, kaynagi yazili mi, sayfa ses dosyalarini istiyor mu
const fs=require('fs'),path=require('path'),assert=require('node:assert/strict');
const kok=path.join(__dirname,'../..'),oku=f=>fs.readFileSync(path.join(kok,f),'utf8'),dizin='portal/tools/sesler';
const paket=JSON.parse(oku('portal/oyun/ses.js').match(/\/\*PAKET\*\/([\s\S]*?)\/\*PAKET\*\//)[1]),kaynak=oku('portal/audio/SOURCES.md');
let n=0;
for(const f of fs.readdirSync(path.join(kok,dizin)).filter(f=>f.endsWith('.json'))){
 const t=JSON.parse(oku(dizin+'/'+f));
 for(const [a,r] of Object.entries(t.kayitlar||{}))assert(r.ad&&/^https:\/\//.test(r.sayfa)&&['CC0','CC0 1.0','PD'].includes(r.lisans),f+' kaynak eksik: '+a);
 if(t.ornek)continue;n++;
 const p=paket[t.ad];assert(p,f+' sitede yok: once bagla');assert(fs.existsSync(path.join(kok,p.dosya)),p.dosya);
 for(const o of Object.keys(t.olaylar))assert(p.olay[o],f+' pakette yok: '+o);
 for(const o of Object.keys(t.donguler||{}))assert(p.dongu?.[o],f+' dongu yok: '+o);
 assert(kaynak.includes('## '+t.baslik+'\n'),f+' SOURCES.md basligi yok');
 const html=oku(t.klasor+'/index.html'),js=[...html.matchAll(/src="([^"?]+\.js)/g)].map(m=>m[1]).filter(s=>!s.startsWith('/portal/')).map(s=>oku(s.startsWith('/')?s.slice(1):t.klasor+'/'+s)).join('\n')+html;
 for(const o of [...Object.keys(t.olaylar),...Object.keys(t.donguler||{})])if(o!=='dokun')assert(js.includes("'"+o+"'")||js.includes('"'+o+'"'),f+' oyun bu sesi cagirmiyor: '+o);
 assert(new RegExp('data-(sound-profile|ses-paket)="'+t.ad+'"').test(html),f+' sayfada data-sound-profile yok');
 for(const s of ['audio-profiles.js','game-audio.js','oyun/ses.js'])assert(html.includes('/portal/'+s+'?v='),f+' sayfa istemiyor: '+s);
 assert(/data-ses[\s>=]|data-music-toggle/.test(html),f+' muzigi kapatan dugme yok');
}
console.log('ses tarifleri: '+n+' oyun');
