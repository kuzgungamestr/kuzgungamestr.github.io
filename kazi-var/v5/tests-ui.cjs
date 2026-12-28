'use strict';
// Functional DOM-flow smoke test with simulated clock. Not a browser or rendering test.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),path=require('node:path');
class Element{
 constructor(tag='div'){this.tagName=tag.toUpperCase();this.children=[];this.style={};this.dataset={};this.attrs={};this.hidden=false;this.parentElement={classList:{toggle(){}}};this.textContent='';this.events={};this.nodes={};this.classes=new Set();this.classList={toggle:(k,v)=>{if(v??!this.classes.has(k))this.classes.add(k);else this.classes.delete(k)},add:k=>this.classes.add(k),remove:k=>this.classes.delete(k)}}
 append(...x){this.children.push(...x)} prepend(...x){this.children.unshift(...x)} replaceChildren(...x){this.children=x}
 setAttribute(k,v){this.attrs[k]=v} addEventListener(k,v){this.events[k]=v}
 querySelector(k){return this.nodes[k]||(this.nodes[k]=new Element(k==='canvas'?'canvas':k==='button'?'button':'div'))}
 querySelectorAll(k){return this.children.filter(e=>e.tagName===k.toUpperCase())}
 getContext(){return {clearRect(){},save(){},scale(){},restore(){},drawImage(){}}}
}

const html=fs.readFileSync(path.join(__dirname,'../v5-klasik.html'),'utf8'),nodes={};for(const m of html.matchAll(/<([a-z]+)[^>]*id="([^"]+)"[^>]*>/g)) {const e=nodes[m[2]]=new Element(m[1]);e.hidden=m[0].includes(' hidden');}
const data=new Map(),events={},body=new Element();let now=0,nextFrame;const mem={getItem:k=>data.get(k)||null,setItem:(k,v)=>data.set(k,v)};
const ctx=vm.createContext({console,URL,location:{href:'https://example.test/kazi-var/',hash:''},document:{body,baseURI:'https://example.test/kazi-var/',hidden:false,getElementById:id=>{if(!nodes[id])throw Error('Missing #'+id);return nodes[id]},querySelectorAll:()=>[],createElement:t=>new Element(t),addEventListener:(k,v)=>events[k]=v},localStorage:mem,performance:{now:()=>now},requestAnimationFrame:f=>{nextFrame=f;return 1},scrollTo(){},addEventListener(){},navigator:{},crypto:{getRandomValues:a=>a[0]=42},Image:class{constructor(){this.complete=false}},Kazi5Scene:{create:()=>({draw(){},project(){return{x:180,y:60}},metrics(){return {}},burst(){}})}});ctx.window=ctx;
for(const f of ['../eserler.js','fizik.js','kayit.js','oyun.js'])vm.runInContext(fs.readFileSync(path.join(__dirname,f),'utf8'),ctx,{filename:f});
const click=id=>nodes[id].onclick();const frame=(n=1)=>{for(let i=0;i<n;i++){now+=100;nextFrame(now)}};
assert.equal(body.dataset.view,'menu');click('daily');assert.equal(body.dataset.view,'play');frame(5);events.keydown({code:'Space',target:{tagName:'BODY'},preventDefault(){}});assert.equal(ctx.Kazi5Diagnostics().phase,'extend');frame(30);click('pause-btn');assert.equal(nodes.pause.hidden,false);click('quit');assert.equal(body.dataset.view,'menu');
click('practice');frame(4);nodes.world.events.pointerdown({button:0,preventDefault(){}});frame(10);click('pause-btn');click('quit');click('duel');frame(4);click('pause-btn');click('quit');
const date=ctx.Kazi5Motor.daily();for(const mode of ['daily','practice','duel'])assert(ctx.Kazi5Kayit.draft(mem,mode,date));click('daily');
for(let p=0;p<5;p++){frame(460);if(p<4){assert.equal(body.dataset.view,'upgrade');nodes.upgrades.children[0].onclick();assert.equal(body.dataset.view,'play')}else assert.equal(body.dataset.view,'result')}
assert.equal(nodes.results.children.length,5);click('go-menu');click('museum-top');assert.equal(nodes['museum-grid'].children.length,5);assert.equal(nodes['museum-grid'].children.reduce((a,g)=>a+g.children[1].children.length,0),40);click('museum-back');click('duel');
for(let turn=1;turn<=2;turn++){for(let p=0;p<5;p++){frame(460);if(p<4)nodes.upgrades.children[0].onclick()}if(turn===1){assert.equal(nodes['duel-next'].hidden,false);click('duel-start')}else assert.equal(body.dataset.view,'result')}
assert(ctx.Kazi5Kayit.draft(mem,'practice',date));assert.equal(ctx.Kazi5Kayit.draft(mem,'duel',date),null);
console.log('UI wiring (mock DOM, not browser): keyboard/touch, pause, three drafts, all 5 rounds, upgrade, museum 40, duel full two turns PASS');
