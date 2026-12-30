const key='kuzgun-chess-unified-desk-v1', legacyKey='kg.aksam.local.v1';
 const board=$('resumeDesk'), more=$('sideStreet');
 const chess=games.find(g=>g.id==='satranc');
 const byPath=new Map(games.filter(g=>!g.archived).map(g=>[href(g),g]));
 function refreshDesk(){
  board.hidden=true;
  try{
   const readRecord=k=>{try{const raw=localStorage.getItem(k);return raw&&raw.length<=200000?JSON.parse(raw):null}catch{return null}};
   if(!chess)return;
   const s=readRecord(key)||(!readRecord(key+':legacy-consumed')?readRecord(legacyKey):null);
   const validMove=m=>typeof m==='string'?/^[a-h1-8KQRBNOx=+#-]{2,12}$/.test(m):!!m&&typeof m==='object'&&!Array.isArray(m)&&/^[a-h][1-8]$/.test(m.from||'')&&/^[a-h][1-8]$/.test(m.to||'')&&m.from!==m.to&&(!m.promotion||/^[qrbn]$/.test(m.promotion));
   if(!s||!['practice','duel'].includes(s.mode)||!['w','b'].includes(s.seat)||
    !Array.isArray(s.moves)||!s.moves.length||s.moves.length>3000||
    !s.moves.every(validMove))return;
   const m=s.moves.at(-1),last=typeof m==='string'?m:m.from+'–'+m.to+(m.promotion?'='+m.promotion.toUpperCase():'');
   const type=s.mode==='duel'?(english?'Two players':'İki kişilik'):(english?'Against Kuzgo':'Kuzgo’ya karşı');
   $('deskDetail').textContent=type+' · '+(english?'Last move ':'Son hamle ')+last;
   board.hidden=false;
  }catch{}
 }
