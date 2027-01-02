'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.resolve(__dirname,'../..'),read=p=>fs.readFileSync(path.join(root,p),'utf8');
const script=read('yayinci-oyunlari/orijinal.js'),html=read('yayinci-oyunlari/orijinal.html');
const hub=read('yayinci-oyunlari/index.html'),css=read('yayinci-oyunlari/orijinal.css');
const cases=[
 ['plaka','/plaka-oyunu/','/plaka-oyunu/yayin.html','Plaka Kapışması'],
 ['miras','/sehir-dedektifi/','/sehir-dedektifi/?yayin=1','Şehir Dedektifi'],
 ['lezzet','/sehir-dedektifi/?tema=lezzet','/sehir-dedektifi/?tema=lezzet&yayin=1','Lezzet Dosyaları'],
 ['bilgi','/bilgi-yarismasi/','/bilgi-yarismasi/?yayin=1','Bilgi Merdiveni'],
 ['kutu','/kutu-yarismasi/','/kutu-yarismasi/?yayin=1','Kutu Kapışması'],
 ['nobet','/gunun-nobeti/',null,'Günün Nöbeti'],
 ['kelime','/kelime-bulmaca/',null,'Kelime Rotası'],
 ['hafiza','/hafiza-oyunu/',null,'Çiftini Bul'],
 ['isik','/isiklari-sondur/',null,'Işıkları Söndür'],
 ['refleks','/refleks-testi/',null,'Yıldırım Refleks'],
 ['kazi','/kazi-var/',null,'Kazı Var'],
 ['fener','/fener-ve-poyraz/',null,'Fener ve Poyraz'],
 ['mac','/iki-kisilik-futbol/',null,'Mahalle Maçı'],
 ['satranc','/satranc-aksam-masasi/',null,'Kuzgun Satranç'],
 ['tavla','/tavla-oyna/',null,'Klasik Tavla'],
 ['mangala','/mangala-oyna/',null,'Mangala'],
 ['okey','/okey-oyna/',null,'Kahve Masası: Okey']
];
function run(search,fullscreen=true){
 const nodes={},events={};
 function element(id){
  let classes=new Set(),attrs={},listeners={};
  return nodes[id]??=( {hidden:['stage','actions','info','alternatives'].includes(id),textContent:'',attrs,listeners,classes,
    classList:{toggle(c){if(classes.has(c)){classes.delete(c);return false}classes.add(c);return true}},
    setAttribute(k,v){attrs[k]=v},addEventListener(k,v){listeners[k]=v} } );
 }
 const document={getElementById:element,addEventListener(k,v){events[k]=v},fullscreenElement:null,
 async exitFullscreen(){this.fullscreenElement=null;events.fullscreenchange()}};
 if(fullscreen)element('stage').requestFullscreen=async()=>{document.fullscreenElement=element('stage');events.fullscreenchange()};
 const blockedStorage=new Proxy({}, {get(){throw Error('wrapper must not touch saved game data')}});
 vm.runInNewContext(script,{document,location:{search},URLSearchParams,localStorage:blockedStorage,sessionStorage:blockedStorage});
 return {nodes,element,document};
}
(async()=>{
assert.match(html,/<iframe id="game"[^>]+allow="fullscreen; autoplay" allowfullscreen><\/iframe>/);
assert.match(html,/href="\/portal\/game-touch\.css\?v=1"/);
assert.match(css,/aspect-ratio:16\/9/);
assert.match(css,/\.stage:fullscreen/);
assert(!/contentDocument|contentWindow|postMessage|innerHTML|localStorage|sessionStorage|studio-engine/.test(script),'no embedded game manipulation or replacement');
for(const [id,route,classic,name] of cases){
 const {element,document}=run('?oyun='+id+'&src=https://evil.example');
 const game=element('game'),stage=element('stage'),layout=element('layout'),full=element('fullscreen');
 assert.equal(game.src,route);assert.equal(element('direct').href,route);
 if(classic){
   assert.equal(element('classic').href,classic);assert.equal(element('host').href,'/yayinci-oyunlari/studio.html?oyun='+id);
   assert.equal(element('alternatives').hidden,false);
 } else {
   assert.equal(element('classic').href,undefined);assert.equal(element('host').href,undefined);
   assert.equal(element('alternatives').hidden,true,'no fake legacy options');
 }
 assert(html.includes('href="?oyun='+id+'"'),id+' chooser entry');
 assert.equal(element('name').textContent,name);
 assert.equal(stage.hidden,false);assert.equal(element('choose').hidden,true);
 assert(hub.includes('class="launch" href="/yayinci-oyunlari/orijinal.html?oyun='+id+'"'));
 const pathname=new URL(route,'https://kuzgungames.com.tr').pathname;
 assert.match(read(pathname.slice(1)+'index.html'),/<title>/i);
 layout.listeners.click();assert(stage.classes.has('wide'));assert.equal(layout.attrs['aria-pressed'],'true');
 assert.equal(game.src,route,'layout must not reload game');
 layout.listeners.click();assert(!stage.classes.has('wide'));assert.equal(layout.attrs['aria-pressed'],'false');
 await full.listeners.click();assert.equal(document.fullscreenElement,stage);assert.equal(game.src,route);
 await full.listeners.click();assert.equal(document.fullscreenElement,null);
}
assert.match(read('sehir-dedektifi/index.html'),/\.has\('tema'\).*location\.replace\('eski\.html'/);
assert.match(read('sehir-dedektifi/eski.html'),/<title>/);
for (const query of ['', '?oyun=__proto__','?oyun=constructor','?oyun=https://evil.example','?oyun=../../index.html']){
 const {element}=run(query);assert.equal(element('game').src,undefined);assert.equal(element('stage').hidden,true);
}
assert.equal(run('?oyun=kutu',false).element('fullscreen').hidden,true);
const failed=run('?oyun=kutu');failed.element('stage').requestFullscreen=async()=>{throw Error('denied')};
await failed.element('fullscreen').listeners.click();assert.match(failed.element('message').textContent,/Ayrı pencere/);
console.log('PASS: 17 original routes, retained five host links and hidden unsupported options, 16:9 and fullscreen handlers, denied fullscreen fallback, 5 invalid selections, no storage or game DOM manipulation');
})().catch(e=>{console.error(e);process.exitCode=1});
