/* Gunun Nobeti: yuz ve sahne cizimleri (SVG metni) */
(function(kok,kur){const m=kur();if(typeof module==='object')module.exports=m;else kok.NobetCizim=m})(typeof globalThis!=='undefined'?globalThis:this,()=>{
'use strict';
const TEN=['#f7d3b2','#eebc92','#d99a6c','#b97a4e'],GOLGE=['#e8b893','#d9a078','#c07f52','#9c6239'],SAC=['#2b2230','#5a3620','#8d5a2b','#c98f45','#a9a6b3'],GIYSI=['#c8494d','#3f7ff0','#2f9a68','#e59a2f','#7d5bc4','#4a5578'];
const KAFA=['M27 46Q27 20 50 20T73 46Q73 62 66 71Q59 79 50 79T34 71Q27 62 27 46Z','M25 44Q25 20 50 20T75 44Q76 60 70 68Q61 77 50 77T30 68Q24 60 25 44Z','M29 44Q29 18 50 18T71 44Q71 62 64 73Q57 83 50 83T36 73Q29 62 29 44Z'];
function yuz(y,{govde=true,foto=false}={}){
 const t=TEN[y.ten],g=GOLGE[y.ten],s=SAC[y.renk],c=GIYSI[y.giysi],a=[],e=x=>a.push(x);
 // arka sac
 if(y.k){if(y.sac===0)e(`<path fill="${s}" d="M20 46Q18 13 50 13T80 46V88H20Z"/>`);else if(y.sac===1)e(`<path fill="${s}" d="M20 44Q18 13 50 13T80 44V67Q74 74 66 72H34Q26 74 20 67Z"/>`);else if(y.sac===2)e(`<circle cx="50" cy="10" r="11" fill="${s}"/><path fill="${s}" d="M24 44Q24 14 50 14T76 44V56H24Z"/>`);else if(y.sac===3)e(`<path fill="${s}" d="M22 30a12 12 0 0 1 9-15 13 13 0 0 1 19-6 13 13 0 0 1 19 6 12 12 0 0 1 9 15 12 12 0 0 1 4 17 12 12 0 0 1-3 17 12 12 0 0 1-12 9H33a12 12 0 0 1-12-9 12 12 0 0 1-3-17 12 12 0 0 1 4-17Z"/>`);else if(y.sac===4)e(`<path fill="${s}" d="M66 22Q92 20 88 52 86 70 78 80 78 60 70 48Z"/>`)}
 if(!y.k&&y.sac===5)e(`<path fill="${s}" d="M21 44Q20 14 50 14T79 44V70Q74 74 70 70V44H30V70Q26 74 21 70Z"/>`);
 // govde
 if(govde)e(`<path fill="${c}" d="M10 130V104Q12 90 34 86H66Q88 90 90 104V130Z"/><path fill="#0002" d="M50 100V130H46V100Z"/>`);else e(`<path fill="${c}" d="M14 110V102Q16 90 36 86H64Q84 90 86 102V110Z"/>`);
 e(`<path fill="${g}" d="M41 68H59V88Q50 96 41 88Z"/>`);
 if(!y.k||y.sac!==5)e(`<circle cx="26" cy="51" r="5.5" fill="${t}"/><circle cx="74" cy="51" r="5.5" fill="${t}"/>`);
 e(`<path fill="${t}" d="${KAFA[y.sekil]}"/>`);
 // on sac
 if(y.k){const O=['M25 45Q24 15 50 15T75 45Q72 30 50 28 32 30 25 45Z','M24 46Q22 14 50 14T76 46Q74 34 62 28 44 40 24 46Z','M25 42Q26 16 50 16T75 42Q66 26 50 26T25 42Z','M25 40Q28 18 50 18T75 40Q68 30 60 31 54 26 46 31 36 28 25 40Z','M25 44Q24 15 50 15T76 44Q70 26 44 27 30 32 25 44Z'];if(y.sac<5)e(`<path fill="${s}" d="${O[y.sac]}"/>`);else if(y.sac===6)e(`<path fill="${s}" d="M22 50Q18 13 50 13T78 50L74 52V40H26V52Z"/>`);else e(`<path fill="${GIYSI[(y.giysi+2)%6]}" fill-rule="evenodd" d="M18 50Q16 10 50 10T82 50Q84 78 72 90 50 100 28 90 16 78 18 50ZM30 48Q30 74 50 77 70 74 70 48 68 27 50 27T30 48Z"/>`)}
 else{const O=['M25 46Q22 14 50 14T75 46Q73 32 66 29H34Q27 32 25 46Z','M25 47Q20 12 52 12 78 14 75 46 72 34 68 31 48 34 36 26 28 32 25 47Z','','M24 44a10 10 0 0 1 5-17 11 11 0 0 1 14-12 11 11 0 0 1 16 0 11 11 0 0 1 13 11 10 10 0 0 1 4 18Q72 32 50 32T24 44Z','M23 38Q22 10 50 10T77 38Z','M25 46Q24 16 50 16T75 46Q66 28 50 32 34 28 25 46Z'];if(y.sac===4)e(`<path fill="${GIYSI[(y.giysi+3)%6]}" d="${O[4]}"/><rect x="21" y="33" width="58" height="9" rx="4.5" fill="${GIYSI[(y.giysi+4)%6]}"/>`);else if(y.sac===2)e(`<path fill="${s}" d="M25 50Q22 40 27 34 27 44 29 50ZM75 50Q78 40 73 34 73 44 71 50Z"/><path d="M38 25Q46 21 54 23" stroke="#fff8" stroke-width="3" fill="none" stroke-linecap="round"/>`);else e(`<path fill="${s}" d="${O[y.sac]}"/>`)}
 // kas, goz
 const ks=y.renk===4?'#77748a':s,K=[['M34 43Q40 39 45 42','M55 42Q60 39 66 43'],['M33 41H45','M55 41H67'],['M34 40Q41 40 46 44','M54 44Q59 40 66 40']][y.kas];for(const d of K)e(`<path d="${d}" stroke="${ks}" stroke-width="${y.k?2.4:3.6}" fill="none" stroke-linecap="round"/>`);
 e(`<g class="goz"><circle cx="40" cy="50" r="${y.k?3.4:3}" fill="#231c3d"/><circle cx="60" cy="50" r="${y.k?3.4:3}" fill="#231c3d"/><circle cx="41.2" cy="48.8" r="1" fill="#fff"/><circle cx="61.2" cy="48.8" r="1" fill="#fff"/></g>`);if(y.k&&y.sac!==5)e(`<path d="M35 47l-3-2M65 47l3-2" stroke="#231c3d" stroke-width="1.8" stroke-linecap="round"/>`);
 e([`<path d="M50 50Q54 58 49 60" stroke="${g}" stroke-width="3" fill="none" stroke-linecap="round"/>`,`<ellipse cx="50" cy="58" rx="5.5" ry="4.4" fill="${g}"/>`,`<path d="M49 48L45 60H53" stroke="${g}" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`][y.burun]);
 if(y.biyik===2||y.biyik===3)e(`<path fill="${s}" d="M28 56Q30 82 50 ${y.sekil===2?88:84} 70 82 72 56 66 64 62 63 50 60 38 63 34 64 28 56Z"/>`);
 e([`<path d="M42 68Q50 74 58 68" stroke="#9c3f3a" stroke-width="3" fill="none" stroke-linecap="round"/>`,`<path d="M43 70H57" stroke="#9c3f3a" stroke-width="3" stroke-linecap="round"/>`,`<path d="M41 67Q50 78 59 67Z" fill="#fff" stroke="#9c3f3a" stroke-width="2" stroke-linejoin="round"/>`][y.agiz]);
 if(y.biyik===1||y.biyik===3)e(`<path fill="${s}" d="M50 62Q44 60 36 67 44 69 50 66 56 69 64 67 56 60 50 62Z"/>`);
 if(y.gozluk)e(`<g fill="#ffffff2e" stroke="#231c3d" stroke-width="2.4"><circle cx="40" cy="50" r="8.6"/><circle cx="60" cy="50" r="8.6"/><path d="M48.6 50h2.8M31 49l-5-2M69 49l5-2" fill="none"/></g>`);
 return `<svg viewBox="${foto?'14 4 72 92':govde?'0 -6 100 136':'0 0 100 110'}" aria-hidden="true">${foto?'<rect width="100" height="110" fill="#bcd3ea"/>':''}${a.join('')}</svg>`;
}
const ARABA=['#c8494d','#3f7ff0','#e8e6f0','#e59a2f','#4a5578','#2f9a68'];
const araba=(renk,plaka)=>`<svg viewBox="0 0 210 130" aria-hidden="true"><path fill="#0004" d="M8 122h194v6H8z"/><path fill="${ARABA[renk]}" d="M40 52Q46 14 64 12H146Q164 14 170 52L190 62Q198 66 198 78V112H12V78Q12 66 20 62Z"/><path fill="#1a2148" d="M52 50Q56 24 68 22H142Q154 24 158 50Z"/><path fill="#ffffff22" d="M70 24h18L74 50H56Q60 28 70 24Z"/><path fill="#0003" d="M12 88H198V112H12Z"/><path fill="#fff3b8" d="M20 68h26l-4 15H18ZM190 68h-26l4 15h24Z"/><path fill="#1d1838" d="M60 66h90v12H60Z"/><path fill="#1d1838" d="M18 112h34v14H18ZM158 112h34v14h-34Z"/><rect x="45" y="85" width="120" height="25" rx="4" fill="#fff" stroke="#231c3d" stroke-width="2"/><path fill="#2450b8" d="M46 86h13v23H46z"/><text x="112" y="104" text-anchor="middle" font-family="Rubik,sans-serif" font-weight="700" font-size="17.5" fill="#231c3d">${plaka}</text></svg>`;
return {yuz,araba,GIYSI};
});
