'use strict';
const assert=require('node:assert/strict'), E=require('../../yayinci-oyunlari/studio-engine'), P=require('../../plaka-oyunu/motor'),B=require('../../bilgi-yarismasi/motor'),K=require('../../kutu-yarismasi/motor'),D=require('../../sehir-dedektifi/dedektif-engine');
const fs=require('node:fs'),path=require('node:path'),root=path.resolve(__dirname,'../..');
function answer(s,v){assert(E.select(s,String(v)));assert(E.commit(s,.5));if(s.feedback)assert(E.act(s,'next'))}
function pause(s){const snapshot=JSON.stringify(s.data);assert(E.act(s,'pause'));assert(!E.select(s,'1'));assert(!E.commit(s,.5,true));assert(!E.act(s,'next'));assert.equal(JSON.stringify(s.data),snapshot);assert(E.act(s,'pause'))}
for(const bad of ['-1','4294967296','abc',''])assert.throws(()=>E.create('kutu',bad));
assert.throws(()=>E.create('invalid','1'));assert.throws(()=>E.create('kutu','1',3));assert.throws(()=>E.create('plaka','1',0,5));
for(let level=0;level<3;level++)for(let n=1;n<=8;n++){
 let seed=String(881+n),s=E.create('plaka',seed,level,30);
 assert.deepEqual(s.data,P.yeni({tohum:seed,mod:'yol',seviye:level,bas:34}));pause(s);
 let guard=0;while(!s.done&&guard++<80){if(s.data.molada){answer(s,'kestirme');continue}
 const q=P.soru(s.data);if(s.data.yardim){assert(E.act(s,'hint'));assert.equal(s.data.yardim,0)}
 const prev=s.data;answer(s,q.n);assert.deepEqual(s.data,P.cevap(prev,q.n,.5));}
 assert(s.done&&s.data.bitti==='vardi');
 let b=E.create('bilgi',seed,level,0);assert.deepEqual(b.data,B.basla(B.YER[level],seed));pause(b);guard=0;
 while(!b.done&&guard++<80){if(b.data.evre==='secim'){answer(b,0);continue}if(b.data.evre==='hediye'){answer(b,0);continue}
 if(b.data.joker.yari)assert(E.act(b,'joker:yari'));if(b.data.joker.kuzgo)assert(E.act(b,'joker:kuzgo'));if(b.data.joker.degis)assert(E.act(b,'joker:degis'));
 assert(!E.select(b,'9'));answer(b,b.data.soru.dog)}
 assert(b.done&&b.data.vardi);
 let k=E.create('kutu',seed,level,0);assert.deepEqual(k.data,K.yeni(Number(seed),level));pause(k);answer(k,1);
 guard=0;while(!k.done&&guard++<80){if(k.data.evre==='ac'){const idx=k.data.kutular.findIndex((_,i)=>i!==k.data.benim&&!k.data.acilan.includes(i));assert(!E.select(k,String(k.data.benim+1)));answer(k,idx+1)}
 else if(k.data.evre==='teklif'){if(!k.data.pazarlik)assert(E.act(k,'bargain'));assert(E.act(k,'mark:false'));assert(!JSON.stringify(E.view(k)).includes('"dogru"'));answer(k,'reject')}
 else if(k.data.evre==='son')answer(k,n%2?'keep':'swap')}
 assert(k.done&&k.data.sozler.length===6&&k.data.sonuc);assert(E.view(k).history.some(x=>x.includes('· Yalan')));
}
for(let level=3;level<6;level++){let b=E.create('bilgi','123',level,0);assert.deepEqual(b.data,B.basla(B.YER[level],'123'));let guard=0;while(!b.done&&guard++<80){if(b.data.evre==='secim'||b.data.evre==='hediye')answer(b,E.view(b).choices[0].value);else answer(b,b.data.soru.dog)}assert(b.done&&b.data.vardi)}
for(const game of ['miras','lezzet'])for(let n=1;n<=100;n++){
 const seed=String(n),s=E.create(game,seed,0,20);assert.deepEqual(s.deck,E.themedDeck(seed,game));assert.equal(new Set(s.deck.map(r=>r.code)).size,3);pause(s);
 for(let i=0;i<3;i++){const d=s.data,r=d.round;assert.equal(r.objects.filter(o=>o.fake).length,1);assert.equal(new Set(r.objects.map(o=>o.code)).size,2);assert(r.objects.every(o=>D.districts.get(o.code).sources.some(z=>z.type===game&&z.clues.includes(o.text))));
 let v=E.view(s);assert.equal(v.evidence.filter(o=>o.open).length,1);assert(v.evidence.filter(o=>!o.open).every(o=>o.text==='Kapalı kanıt'));
 assert(E.act(s,'reveal:1'));const wrong=r.code===1?2:1;answer(s,wrong);assert.equal(d.base,65);assert(!E.select(s,String(wrong)));answer(s,r.code);answer(s,r.objects.findIndex(o=>o.fake));}
 assert(s.done&&s.score===285);const url=new URL(E.share(s));assert.equal(url.searchParams.get('oyun'),game);assert.equal(url.searchParams.get('tohum'),seed);
}
let t=E.create('plaka','777',0,15);assert(E.commit(t,0,true));assert.equal(t.data.gecmis.at(-1).secim,null);assert(E.act(t,'next'));
let k=E.create('kutu','4');answer(k,1);for(let i=2;i<=6;i++)answer(k,i);answer(k,'accept');assert(k.done&&k.data.sonuc.tur==='teklif');
const doc=fs.readFileSync(path.join(root,'yayinci-oyunlari/studio.html'),'utf8'),ui=fs.readFileSync(path.join(root,'yayinci-oyunlari/studio.js'),'utf8'),engine=fs.readFileSync(path.join(root,'yayinci-oyunlari/studio-engine.js'),'utf8');
for(const name of ['Plaka','Bilgi','Kutu','Dedektif'])assert(ui.includes(name)||engine.includes(name));
for(const x of ['localStorage','sessionStorage','fetch('])assert(!engine.includes(x)&&!ui.includes(x),'no new storage/network '+x);
for(const src of doc.matchAll(/src="([^"]+)"/g)){const f=src[1].split('?')[0];const file=f.startsWith('/')?path.join(root,f):path.join(root,'yayinci-oyunlari',f);assert(fs.existsSync(file),f)}
assert(doc.includes('data-sound-toggle')&&doc.includes('data-music-toggle')&&doc.includes('id="confirm"'));console.log('Studio: 75 complete current engine rounds, 200 themed detective sessions; pause, manual confirm, hints, jokers, offers, share, timeout, storage isolation PASS');
