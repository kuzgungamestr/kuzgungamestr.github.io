'use strict';
/* DOM wiring smoke test, not a real browser/layout test. */
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),root=path.resolve(__dirname,'../..');
const E=require('../../yayinci-oyunlari/studio-engine'),P=require('../../plaka-oyunu/motor'),B=require('../../bilgi-yarismasi/motor'),K=require('../../kutu-yarismasi/motor'),D=require('../../sehir-dedektifi/dedektif-engine');
const html=fs.readFileSync(path.join(root,'yayinci-oyunlari/studio.html'),'utf8'),js=fs.readFileSync(path.join(root,'yayinci-oyunlari/studio.js'),'utf8');
const ctx=new Proxy({}, {get:(o,k)=>o[k]??(k==='measureText'?()=>({width:80}):k==='createLinearGradient'||k==='createRadialGradient'?()=>({addColorStop(){}}):()=>{}),set:(o,k,v)=>(o[k]=v,true)});
class El{
 constructor(tag='div'){this.tagName=tag;this.children=[];this.dataset={};this.attrs={};this.hidden=false;this.disabled=false;this.value='';this.textContent='';this.listeners={};this.width=800;this.height=400}
 append(...els){this.children.push(...els)} prepend(...els){this.children.unshift(...els)} replaceChildren(...els){this.children=els}
 setAttribute(k,v){this.attrs[k]=String(v)} querySelectorAll(q){return this.children.filter(e=>q==='[data-value]'&&Object.hasOwn(e.dataset,'value'))}
 querySelector(q){return this.children.find(e=>e.tagName===q)||null} addEventListener(k,f){this.listeners[k]=f}
 getContext(){return ctx} click(){if(!this.disabled)this.onclick?.()} matches(){return false} closest(){return null}
}
for(const game of Object.keys(E.games)){
 const els=Object.fromEntries([...html.matchAll(/id="([^"]+)"/g)].map(([,id])=>[id,new El()]));
 const events={},errors=[];let clock=0,tick;
 const doc={getElementById:id=>els[id],createElement:tag=>new El(tag),addEventListener:(k,f)=>events[k]=f,hidden:false};
 const C=vm.createContext({window:null,document:doc,URL,URLSearchParams,location:{search:'?oyun='+game+'&tohum=123&seviye='+(game==='bilgi'?5:0)+'&sure=15',origin:'https://kuzgungames.com.tr'},crypto:{getRandomValues:a=>(a[0]=123,a)},performance:{now:()=>clock},setInterval:f=>tick=f,confirm:()=>true,navigator:{},console:{error:(...a)=>errors.push(a)},YayinStudio:E,PlakaYol:P,BilgiMotor:B,KutuMotor:K,Dedektif:D,PlakaCizim:require('../../plaka-oyunu/cizim')(),BilgiCizim:require('../../bilgi-yarismasi/cizim'),PlakaIller:require('../../plaka-oyunu/iller'),SehirIlAdlari:require('../../sehir-dedektifi/iller-adlari'),Path2D:function(){},Kuzgo:{ciz(){}}});C.window=C;
 vm.runInContext(fs.readFileSync(path.join(root,'sehir-dedektifi/cizim.js'),'utf8'),C);
 vm.runInContext(js,C);
 if(game==='bilgi')assert.equal(els.level.children.length,6),assert.equal(els.level.value,'5');
 els.settings.onsubmit({preventDefault(){}});assert.equal(els.stage.hidden,false);assert.equal(els.setup.hidden,true);assert.equal(els['game-title'].textContent,E.games[game]);assert(els.stats.children.length===4);
 assert(els.confirm.disabled);assert.equal(els.pause.attrs['aria-pressed'],'false');
 if(game==='miras'||game==='lezzet'){assert.equal(els.choices.children[0].tagName,'select');let sel=els.choices.children[0];sel.value='1';sel.onchange()}
 else els.choices.children.find(x=>!x.disabled).click();
 assert(!els.confirm.disabled);els.pause.click();assert(els.confirm.disabled);assert.equal(els.pause.attrs['aria-pressed'],'true');els.pause.click();assert(!els.confirm.disabled);els.confirm.click();
 assert.equal(els.pause.attrs['aria-pressed'],'false');assert(els.prompt.textContent.length);
 clock+=1000;tick();els.exit.click();assert(els.stage.hidden);assert(!els.setup.hidden);assert.deepEqual(errors,[],game+' canvas render');
}
console.log('Studio UI wiring: 5 formats, setup/selection/confirm, pause/resume, exit, current scene drawing calls PASS (simulated DOM; not visual browser QA)');
