'use strict';
// Functional DOM-flow smoke test with simulated clock. Not a browser or rendering test.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),path=require('node:path');
class Element{
 constructor(tag='div'){this.tagName=tag.toUpperCase();this.children=[];this.style={};this.dataset={};this.attrs={};this.hidden=false;this.textContent='';this.events={};this.nodes={};this.classes=new Set();this.classList={toggle:(k,v)=>{if(v??!this.classes.has(k))this.classes.add(k);else this.classes.delete(k)},add:k=>this.classes.add(k),remove:k=>this.classes.delete(k)}}
 append(...x){this.children.push(...x)} prepend(...x){this.children.unshift(...x)} replaceChildren(...x){this.children=x}
 setAttribute(k,v){this.attrs[k]=v} addEventListener(k,v){this.events[k]=v}
 querySelector(k){return this.nodes[k]||(this.nodes[k]=new Element(k==='canvas'?'canvas':k==='button'?'button':'div'))}
 querySelectorAll(k){return this.children.filter(e=>e.tagName===k.toUpperCase())}
 getContext(){return {clearRect(){},save(){},scale(){},restore(){}}}
}
const html=fs.readFileSync(path.join(__dirname,'klasik.html'),'utf8'),nodes={};for(const m of html.matchAll(/id="([^"]+)"/g))nodes[m[1]]=new Element();
const data=new Map(),events={},body=new Element();let now=0,nextFrame;const mem={getItem:k=>data.get(k)||null,setItem:(k,v)=>data.set(k,v)};
const ctx=vm.createContext({console,URL,location:{href:'https://example.test/kazi-var/'},document:{body,hidden:false,getElementById:id=>nodes[id],querySelector:()=>null,createElement:t=>new Element(t),createTextNode:t=>t,addEventListener:(k,v)=>events[k]=v},localStorage:mem,matchMedia:()=>({matches:false}),performance:{now:()=>now},requestAnimationFrame:f=>{nextFrame=f;return 1},setTimeout:f=>f(),scrollTo(){},addEventListener(){},navigator:{},crypto:{getRandomValues:a=>a[0]=42},KaziCizim:Object.fromEntries(['object','menu','scene','shop','result'].map(k=>[k,()=>{}]))});ctx.window=ctx;
for(const f of ['eserler.js','motor.js','kayit.js','motor-v2.js','kayit-v2.js','oyun.js'])vm.runInContext(fs.readFileSync(path.join(__dirname,f),'utf8'),ctx,{filename:f});
const click=id=>nodes[id].onclick();const frame=(n=1)=>{for(let i=0;i<n;i++){now+=100;nextFrame(now)}};
assert.equal(body.dataset.view,'menu');click('start');assert.equal(body.dataset.view,'play');
frame(4);const action=nodes.boards.children[0].querySelector('.action');action.events.click();frame(4);click('back');assert.equal(nodes.pause.hidden,false);click('quit');assert.equal(body.dataset.view,'menu');
click('practice');frame(6);click('back');click('quit');click('duel');assert.equal(nodes.boards.children.length,2);frame(3);click('back');click('quit');
const date=ctx.KaziMotor.daily();assert(ctx.KaziKayit.loadDraft(mem,date,'daily'));assert(ctx.KaziKayit.loadDraft(mem,date,'practice'));assert(ctx.KaziKayit.loadDraft(mem,date,'duel'));
click('start');assert.equal(nodes.boards.children.length,1);
for(let p=0;p<5;p++){frame(460);if(p<4){assert.equal(body.dataset.view,'upgrade');nodes['upgrade-choices'].children[0].children[0].onclick();assert.equal(body.dataset.view,'play')}else assert.equal(body.dataset.view,'result')}
assert.equal(nodes['result-marks'].children.length,5);assert.equal(nodes['mastery-result'].children.length,3);assert.equal(nodes.again.textContent,'Bugünü tekrar oyna');click('result-menu');click('museum-btn');assert.equal(nodes['museum-list'].children.length,5);assert.equal(nodes['mastery-museum'].children.length,3);
assert(ctx.KaziKayit.loadDraft(mem,date,'practice'));assert(ctx.KaziKayit.loadDraft(mem,date,'duel'));
console.log('UI wiring (mock DOM): launch/pause/quit, three independent modes, 5 pits/4 upgrades/result, museum and mastery PASS');
