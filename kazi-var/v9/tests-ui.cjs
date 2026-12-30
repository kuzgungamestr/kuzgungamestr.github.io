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

const html=fs.readFileSync(path.join(__dirname,'../index.html'),'utf8'),nodes={};for(const m of html.matchAll(/<([a-z]+)[^>]*id="([^"]+)"[^>]*>/g)) {const e=nodes[m[2]]=new Element(m[1]);e.hidden=m[0].includes(' hidden');}
const data=new Map(),events={},body=new Element();let now=0,nextFrame;const mem={getItem:k=>data.get(k)||null,setItem:(k,v)=>data.set(k,v)};
const ctx=vm.createContext({console,URL,getComputedStyle:()=>({getPropertyValue:()=>''}),location:{href:'https://example.test/kazi-var/',hash:''},document:{body,baseURI:'https://example.test/kazi-var/',hidden:false,getElementById:id=>{if(!nodes[id])throw Error('Missing #'+id);return nodes[id]},querySelectorAll:()=>[],createElement:t=>new Element(t),addEventListener:(k,v)=>events[k]=v},localStorage:mem,performance:{now:()=>now},requestAnimationFrame:f=>{nextFrame=f;return 1},scrollTo(){},addEventListener(){},navigator:{},crypto:{getRandomValues:a=>a[0]=42},Image:class{constructor(){this.complete=false}},Kazi6Scene:{create:()=>({draw(){},project(){return{x:180,y:60}},metrics(){return {}},burst(){}})}});ctx.window=ctx;let measurement,measurementRestarts=0;ctx.HrafelGameSession={watch:fn=>{measurement=fn},restart:()=>{measurementRestarts++}};
for(const f of ['../eserler.js','../v6/fizik.js','../v6/kayit.js','oyun.js'])vm.runInContext(fs.readFileSync(path.join(__dirname,f),'utf8'),ctx,{filename:f});
const click=id=>nodes[id].onclick();const frame=(n=1)=>{for(let i=0;i<n;i++){now+=100;nextFrame(now)}};
assert.equal(body.dataset.view,'menu');assert.equal(measurement().phase,'menu');click('daily');assert.equal(body.dataset.view,'play');assert.equal(measurementRestarts,1);assert.equal(measurement().active,false);frame(5);events.keydown({code:'Space',target:{tagName:'BODY'},preventDefault(){}});assert.equal(ctx.Kazi6Diagnostics().phase,'extend');assert.equal(measurement().active,true);assert.equal(measurement().mode,'daily');frame(30);click('pause-btn');assert.equal(nodes.pause.hidden,false);assert.equal(measurement().phase,'pause');click('quit');assert.equal(body.dataset.view,'menu');
click('practice');frame(4);nodes.world.events.pointerdown({button:0,preventDefault(){}});frame(10);click('pause-btn');click('quit');click('duel');frame(4);click('pause-btn');click('quit');
const date=ctx.Kazi6Motor.daily();for(const mode of ['daily','practice','duel'])assert(ctx.Kazi6Kayit.draft(mem,mode,date));click('daily');
for(let p=0;p<5;p++){if(!ctx.Kazi6Diagnostics().started)click('quick-action');frame(525);if(p<4){assert.equal(body.dataset.view,'upgrade');nodes.upgrades.children.at(-1).onclick();assert.equal(body.dataset.view,'play')}else assert.equal(body.dataset.view,'result')}
assert.equal(nodes.results.children.length,5);click('go-menu');click('museum-top');assert.equal(nodes['museum-grid'].children.length,5);assert.equal(nodes['museum-grid'].children.reduce((a,g)=>a+g.children[1].children.length,0),40);click('museum-back');click('duel');
for(let turn=1;turn<=2;turn++){for(let p=0;p<5;p++){if(!ctx.Kazi6Diagnostics().started)click('quick-action');frame(525);if(p<4)nodes.upgrades.children.at(-1).onclick()}if(turn===1){assert.equal(nodes['duel-next'].hidden,false);click('duel-start')}else assert.equal(body.dataset.view,'result')}
click('go-menu');click('arcade');assert.equal(nodes['field-hud'].hidden,false);assert.equal(nodes['quick-controls'].hidden,false);frame(25);assert.equal(ctx.Kazi6Diagnostics().remaining,45);click('quick-action');assert(ctx.Kazi6Diagnostics().started);click('quick-release');frame(525);assert.equal(body.dataset.view,'result');assert.equal(nodes['result-title'].textContent,'Sefer sona erdi');assert.equal(nodes.results.children.length,1);
assert(ctx.Kazi6Kayit.draft(mem,'practice',date));assert.equal(ctx.Kazi6Kayit.draft(mem,'duel',date),null);
// Tutorial exercises: timed button input using public diagnostic angle, no real save mutations.
click('go-menu');const beforeTraining=data.get(ctx.Kazi6Kayit.key);click('training');assert.equal(measurement().phase,'menu');assert.equal(measurement().active,false);
for(let n=0;n<4;n++){let tries=0;while(nodes['tutorial-next'].disabled&&tries++<1500){let d=ctx.Kazi6Diagnostics();if(d.phase==='swing'&&!nodes['quick-action'].disabled&&Math.abs(d.angle-(n===3&&d.bird?ctx.Kazi6Motor.pitch(d.bird.x,d.bird.y):0))<.055)click('quick-action');if(n===1&&d.phase==='pull'&&!nodes['quick-action'].disabled)click('quick-action');frame()}assert(!nodes['tutorial-next'].disabled,'lesson '+(n+1));click('tutorial-next')}
assert.equal(body.dataset.view,'menu');assert.equal(data.get(ctx.Kazi6Kayit.key),beforeTraining,'training cannot change actual scores/drafts/museum');console.log('Four interactive exercises and training isolation PASS');
console.log('UI wiring (mock DOM, not browser): keyboard/touch, pause, four modes and independent drafts, all 5 rounds, upgrade, museum 40, duel full two turns, strict failure, mobile controls, first-shot timer PASS');

console.log('Existing consent-gated measurement adapter: first shot, pause, training exclusion and restart PASS (no external requests)');
