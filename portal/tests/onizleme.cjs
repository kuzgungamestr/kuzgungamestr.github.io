// Onizle: her oyunun kendi ekranindan alinmis filmi var mi, hafif mi, iki dugme de ayni filmi mi aciyor.
const fs=require('fs'),path=require('path'),assert=require('node:assert/strict');
const kok=path.join(__dirname,'../..'),js=fs.readFileSync(kok+'/portal/arcade.js','utf8'),css=fs.readFileSync(kok+'/portal/home.css','utf8');
const adlar=js.match(/const filmler=new Set\('([^']+)'\.split/)[1].split(' ');
const katalog=js.slice(js.indexOf('const games=['),js.indexOf('\n];')).split('\n').filter(l=>l.startsWith('{id:')).map(l=>l.match(/kapaklar\/v3\/([a-z-]+)\.webp/)[1]);
assert.deepEqual([...adlar].sort(),[...katalog].sort(),'katalogdaki her oyunun bir filmi olmali');
for(const ad of adlar)for(const u of ['mp4','webm']){
 const y=`${kok}/portal/film/${ad}.${u}`;assert(fs.existsSync(y),y+' yok');
 const b=fs.readFileSync(y);assert(b.length>10e3&&b.length<420e3,`${ad}.${u} ${b.length>>10} KB`);
 if(u==='mp4'){assert(b.indexOf('moov')<b.indexOf('mdat'),ad+' hemen baslamali');assert(b.indexOf('mp4a')<0,ad+' sessiz olmali')}
}
assert(!js.includes('const scenes='),'cizilmis temsili sahne kalmamali');
assert(js.includes("data-film=\"'+filmAdi(g)")&&js.includes('onizle.bagla(btn,btn,film)'));
assert(/\.onizle\{[^}]*pointer-events:none/.test(css)&&/\.onizle button\{[^}]*min-height:44px[^}]*pointer-events:auto/.test(css),'karta dokunmak oyunu acmali');
console.log('onizleme: PASS ('+adlar.length+' oyun)');
