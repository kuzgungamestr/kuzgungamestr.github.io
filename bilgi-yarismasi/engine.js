(function(root,factory){const out=factory(typeof module==="object"&&module.exports?require("./questions.js"):root.BILGI_QUESTIONS,typeof module==="object"&&module.exports?require("./questions-v2.js"):root.BILGI_QUESTIONS_V2);if(typeof module==="object"&&module.exports)module.exports=out;else root.BILGI=out})(typeof globalThis!=="undefined"?globalThis:this,function(bank,extra){"use strict";
const LADDER=[1000,2000,4000,8000,15000,25000,50000,75000,125000,250000,500000,1000000],SAFE=[3,7];
const validSeed=s=>typeof s==="string"&&/^(0|[1-9]\d{0,9})$/.test(s)&&Number(s)<=4294967295;
const validTarget=s=>typeof s==="string"&&/^(0|[1-9]\d{0,6})$/.test(s)&&[0,...LADDER].includes(Number(s));
function rng(seed){let x=Number(seed)>>>0;return ()=>{x=(Math.imul(x,1664525)+1013904223)>>>0;return x/4294967296}}
const BANK_V2=bank.map((tier,i)=>[...tier.map((q,j)=>i===10&&j===3?{...q,question:"Tarihî başlangıç meridyeninin işaretlendiği Greenwich Kraliyet Gözlemevi hangi şehirdedir?",hint:"Thames Nehri kıyısındaki İngiltere başkentini düşün.",why:"Greenwich Kraliyet Gözlemevi, Londra'nın Greenwich semtindedir.",source:{label:"Royal Museums Greenwich",url:"https://www.rmg.co.uk/royal-observatory/attractions/stand-on-prime-meridian-line"}}:q),...extra[i]]);
function deck(seed,version=1){if(!validSeed(String(seed)))throw Error("Invalid seed");if(version!==1&&version!==2)throw Error("Invalid deck version");let r=rng(version===1?seed:(Math.imul(Number(seed)^0x9e3779b9,0x85ebca6b)>>>0));return (version===1?bank:BANK_V2).map((tier,i)=>{const q=tier[Math.floor(r()*tier.length)];let choices=[q.answer,...q.wrong];for(let j=choices.length-1;j>0;j--){const a=Math.floor(r()*(j+1));[choices[j],choices[a]]=[choices[a],choices[j]]}return {id:i+":"+tier.indexOf(q),question:q.question,choices,answer:choices.indexOf(q.answer),hint:q.hint,why:q.why,category:q.category,...(q.source?{source:q.source}:{})}})}
function fresh(seed,version=1){return {seed:String(seed),...(version===2?{version}:{}),deck:deck(seed,version),index:0,correct:0,earned:0,safe:0,phase:"question",selected:null,eliminated:[],used:{half:false,hint:false,second:false},armed:false,hint:false,secondMessage:false,history:[],result:null}}
function select(s,i){return s.phase==="question"&&Number.isInteger(i)&&i>=0&&i<4&&!s.eliminated.includes(i)?{...s,selected:i}:s}
function joker(s,name){if(s.phase!=="question"||!Object.hasOwn(s.used,name)||s.used[name])return s;let t={...s,used:{...s.used,[name]:true},secondMessage:false};const q=s.deck[s.index];if(name==="half"){let wrong=[0,1,2,3].filter(i=>i!==q.answer&&!s.eliminated.includes(i));t.eliminated=[...s.eliminated,...wrong.slice(0,Math.max(0,2-s.eliminated.length))];if(t.eliminated.includes(t.selected))t.selected=null}if(name==="hint")t.hint=true;if(name==="second")t.armed=true;return t}
function lock(s){if(s.phase!=="question"||s.selected===null||s.eliminated.includes(s.selected))return s;const q=s.deck[s.index],ok=s.selected===q.answer;
 if(!ok&&s.armed)return {...s,armed:false,selected:null,eliminated:[...s.eliminated,s.selected],secondMessage:true};
 const correct=s.correct+(ok?1:0),earned=ok?LADDER[s.index]:s.earned,safe=ok&&SAFE.includes(correct)?earned:s.safe;
 return {...s,correct,earned,safe,armed:false,phase:"reveal",last:{selected:s.selected,ok},history:[...s.history,{id:q.id,selected:s.selected,ok}],secondMessage:false}
}
function next(s){if(s.phase!=="reveal")return s;if(!s.last.ok)return {...s,phase:"result",result:{reason:"wrong",score:s.safe,correct:s.correct}};if(s.correct===12)return {...s,phase:"result",result:{reason:"complete",score:s.earned,correct:s.correct}};
 return {...s,index:s.index+1,phase:"question",selected:null,eliminated:[],hint:false,armed:false,secondMessage:false,last:null}}
function quit(s){return s.phase==="question"?{...s,phase:"result",armed:false,result:{reason:"quit",score:s.earned,correct:s.correct}}:s}
return{LADDER,SAFE,validSeed,validTarget,deck,fresh,select,joker,lock,next,quit,BANK:bank,BANK_V2}
});
