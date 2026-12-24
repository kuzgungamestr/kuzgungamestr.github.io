(function(root,f){const api=f(typeof module==='object'?require('./engine.js'):root.Sarnic);if(typeof module==='object')module.exports=api;else root.SarnicScene=api})(typeof globalThis!=='undefined'?globalThis:this,E=>{
'use strict';let W=E.W,H=E.H;
const palette={sun:['#293447','#3c4b57','#55616a','#746d5e','#ba9860'],deep:['#1b3440','#244954','#3e6066','#506b6d','#a7a483'],water:['#1d3446','#244c59','#346e75','#557b7a','#b6b171'],night:['#25263f','#363751','#55566c','#627080','#a6a6be'],final:['#342b3b','#4e414f','#70626b','#887b6c','#c6a76a']};
const color=['#eeb765','#7bd2c3'],dark=['#684b35','#244e5a'];
const rect=(x,y,w,h,fill,extra='')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}" ${extra}/>`;
const circle=(x,y,r,fill,extra='')=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" ${extra}/>`;
const txt=(x,y,t,fill='#e9d9ba',size=11,extra='')=>`<text x="${x}" y="${y}" font-family="monospace" font-size="${size}" fill="${fill}" ${extra}>${t}</text>`;
const path=(d,fill,extra='')=>`<path d="${d}" fill="${fill}" ${extra}/>`;
function base(l,index){const [bg,wall,arch,stone,edge]=palette[l.theme],parts=[rect(0,0,W,H,bg),rect(0,0,W,17,wall),rect(0,15,W,4,edge)];
 for(let j=0;j<5;j++){let x=16+j*158,top=53+(j%2)*9;parts.push(path(`M${x} 344V${top+76} Q${x+64} ${top-27} ${x+128} ${top+76}V344Z`,wall),path(`M${x+10} 344V${top+77} Q${x+64} ${top-7} ${x+118} ${top+77}V344Z`,bg),path(`M${x} ${top+82} Q${x+64} ${top-19} ${x+128} ${top+82}`,'none',`stroke="${arch}" stroke-width="8"`));parts.push(rect(x-4,top+76,12,260,arch),rect(x-10,top+75,24,8,stone),rect(x-9,326,22,12,stone))}
 for(let y=38;y<335;y+=27)for(let x=-((y%2)*29);x<W;x+=60){parts.push(path(`M${x} ${y}h60m-35 0v15`,'none',`stroke="${arch}" opacity=".17" stroke-width="1"`))}
 for(let i=0;i<6;i++){let x=38+i*142,y=81+(i%2)*21;parts.push(path(`M${x} ${y}v19l-10 6h20l-10-6`,'none','stroke="#433b3f" stroke-width="3"'));parts.push(rect(x-5,y+17,10,12,'#b99961','rx="2"'),rect(x-3,y+20,6,7,'#f3ce84','rx="1"'),circle(x,y+25,19,'#e5b967','opacity=".07"'))}
 for(const r of l.solids){parts.push(rect(r.x,r.y,r.w,r.h,stone),rect(r.x,r.y,r.w,5,edge),rect(r.x,r.y+5,r.w,2,wall));for(let x=r.x+5;x<r.x+r.w-4;x+=32)parts.push(path(`M${x} ${r.y+8}v${Math.min(21,r.h-8)}m-5 -7h6`,'none',`stroke="${wall}" opacity=".65" stroke-width="1.3"`));}
 if(l.solids.filter(r=>r.y===344).length>1){parts.push(rect(270,367,170,17,'#205867'),path('M270 366 Q280 361 290 366T310 366T330 366T350 366T370 366T390 366T410 366T440 366','none','stroke="#69c2bd" stroke-width="2"'));for(let x=280;x<440;x+=25)parts.push(path(`M${x} 376l9 -1`,'none','stroke="#97d9cc" opacity=".48" stroke-width="2"'))}
 parts.push(rect(l.exit.x+3,l.exit.y-12,l.exit.w-6,l.exit.h+12,'#131f30','rx="19"'),path(`M${l.exit.x+4} 344V${l.exit.y+15} Q${l.exit.x+l.exit.w/2} ${l.exit.y-39} ${l.exit.x+l.exit.w-4} ${l.exit.y+15}V344`,'none',`stroke="${edge}" stroke-width="6"`),txt(l.exit.x+l.exit.w/2,l.exit.y+17,'ÇIKIŞ','#c6b995',12,'text-anchor="middle" font-weight="bold"'));
 parts.push(txt(22,29,'SARNIÇ · '+String(index+1).padStart(2,'0'),edge,10,'font-weight="bold"'));
 return parts.join('')
}
function actor(p,i,active){const x=p.x+p.w/2,y=p.y+p.h/2,step=Math.sin(p.walk)*2.4,role=E.roles[i],c=color[i],d=dark[i];let body='';
 if(i===0){body+=rect(-10,-13,20,25,d,'rx="5"')+rect(-8,-11,16,17,c,'rx="3"')+rect(-5,-8,10,10,'#f8e2ab','rx="2"')+path('M-7 -14V-17H7V-14','none','stroke="#d7b476" stroke-width="2"')+rect(-7,5,14,8,'#96734b','rx="2"')+circle(4,-3,1.5,'#6e502e');}
 else{body+=path('M-9 9Q-17 5-16 -3L-8 -10L-3 -14L12 -7L11 5L5 12Z',d)+path('M-9 8L-14 2L-8 -1L-10 -9L-2 -15L11 -9L9 7L3 11Z',c)+path('M-9 5L-14 11L-3 7','none','stroke="#488e95" stroke-width="3"')+path('M-3 -6H7L9 -1H-3Z','#253f52')+circle(5,-3,1.4,'#dff6de')}
 body+=rect(-8,11,6,6+step,d,'rx="2"')+rect(2,11,6,6-step,d,'rx="2"');
 return `<g transform="translate(${x} ${y})">${active?circle(0,-20,4,c,'stroke="#f4f0d8" stroke-width="1"'):''}<g transform="scale(${p.face} 1)">${body}</g></g>`
}
function overlay(s,activeRole=-1){const l=E.levels[s.level],parts=[];for(const g of l.gates){if(E.active(s,g.id)){parts.push(rect(g.x,g.y,g.w,10,'#af9c6d','rx="2"'));continue}parts.push(rect(g.x,g.y,g.w,g.h,'#182839','opacity=".95"'),rect(g.x,g.y,3,g.h,'#ba9870'),rect(g.x+g.w-3,g.y,3,g.h,'#ba9870'));for(let y=g.y+14;y<344;y+=28)parts.push(rect(g.x+3,y,g.w-6,4,'#7f8584'));parts.push(rect(g.x+5,176,12,20,'#d3b279','rx="2"'))}
 for(const b of l.bridges){if(s.latch[b.id]){parts.push(rect(b.x,b.y,b.w,b.h,'#baa46d'),rect(b.x,b.y,b.w,4,'#e4c483'));for(let x=b.x+6;x<b.x+b.w;x+=24)parts.push(path(`M${x} ${b.y+5}v10`,'none','stroke="#6b6352" stroke-width="2"'))}else parts.push(path(`M${b.x} ${b.y+5}H${b.x+b.w}`,'none','stroke="#9abdb7" stroke-width="2" stroke-dasharray="5 8"'))}
 for(const p of l.pads){let on=s.pressed[p.id]||s.latch[p.id],c=color[p.role];parts.push(rect(p.x,p.y+p.h-6,p.w,6,'#273849','rx="2"'),rect(p.x+2,p.y+p.h-(on?8:12),p.w-4,on?4:8,c,'rx="2"'),txt(p.x+p.w/2,p.y-5,p.mode==='hold'?'BEKLE':'KİLİT',c,9,'text-anchor="middle" font-weight="bold"'));if(on)parts.push(circle(p.x+p.w/2,p.y-12,3,c))}
 for(const c of l.crystals){if(s.collected[c.role])continue;const x=c.x+c.w/2,y=c.y+c.h/2;parts.push(path(`M${x} ${y-12}l10 12-10 12-10 -12Z`,color[c.role],`stroke="#f5ead3" stroke-width="1.5"`),path(`M${x} ${y-8}l4 8-4 8-4 -8Z`,'#f6edcb','opacity=".8"'))}
 if(s.collected.every(Boolean)){parts.push(rect(l.exit.x+15,l.exit.y+27,l.exit.w-30,6,'#80c5ab','rx="3" opacity=".45"'),txt(l.exit.x+l.exit.w/2,l.exit.y+43,'İKİNİZ','#a6d8bd',11,'text-anchor="middle"'))}
 for(let i=0;i<2;i++)parts.push(actor(s.players[i],i,activeRole===i));
 return parts.join('')
}
function svg(s){return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}">${base(E.levels[s.level],s.level)}${overlay(s)}</svg>`}
return {base,overlay,svg,actor}
});
