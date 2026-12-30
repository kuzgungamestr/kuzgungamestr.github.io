const key='kg.aksam.local.v1';
 const board=$('resumeDesk'), more=$('sideStreet');
 const chess=games.find(g=>g.id==='satranc');
 const byPath=new Map(games.filter(g=>!g.archived).map(g=>[href(g),g]));
 function refreshDesk(){
  board.hidden=true;
  try{
   let raw=localStorage.getItem(key);
   if(!raw||raw.length>60000||!chess)return;
   const s=JSON.parse(raw);
   if(!s||!['practice','duel'].includes(s.mode)||!['w','b'].includes(s.seat)||
    !Array.isArray(s.moves)||!s.moves.length||s.moves.length>3000||
    !s.moves.every(m=>typeof m==='string'&&/^[a-h1-8KQRBNOx=+#-]{2,12}$/.test(m)))return;
   const type=s.mode==='duel'?(english?'Two players':'İki kişilik'):(english?'Against Kuzgo':'Kuzgo’ya karşı');
   $('deskDetail').textContent=type+' · '+(english?'Last move ':'Son hamle ')+s.moves.at(-1);
   board.hidden=false;
  }catch{}
 }
