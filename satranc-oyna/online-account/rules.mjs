import{Chess}from'../public/vendor/chess.mjs';
export const opposite=c=>c==='w'?'b':'w';
export function replay(moves){const g=new Chess();let counts=new Map([[position(g),1]]);for(const m of moves){g.move(m);const k=position(g);counts.set(k,(counts.get(k)||0)+1)}return{g,counts}}
export function position(g){const a=g.fen().split(' ');if(a[3]!=='-'&&!g.moves({verbose:true}).some(m=>m.isEnPassant()))a[3]='-';return a.slice(0,4).join(' ')}
export function drawClaim(g,counts){return (counts.get(position(g))||0)>=3?'Üç kez aynı konum':Number(g.fen().split(' ')[4])>=100?'50 hamle kuralı':null}
export function automaticResult(g,counts){if(g.isCheckmate())return{winner:opposite(g.turn()),reason:'Şah mat'};if(g.isStalemate())return{winner:null,reason:'Pat'};if(g.isInsufficientMaterial())return{winner:null,reason:'Yetersiz materyal'};if((counts.get(position(g))||0)>=5)return{winner:null,reason:'Beş kez aynı konum'};if(Number(g.fen().split(' ')[4])>=150)return{winner:null,reason:'75 hamle kuralı'};return null}
export function clearlyCannotMate(g,c){const all=g.board().flat().filter(Boolean),own=all.filter(p=>p.color===c&&p.type!=='k'),other=all.filter(p=>p.color!==c&&p.type!=='k');return !own.length||(!other.length&&own.length===1&&['n','b'].includes(own[0].type))||g.isInsufficientMaterial()}
export function endByLoss(g,loser,reason){const winner=opposite(loser);return clearlyCannotMate(g,winner)?{winner:null,reason:reason+'; rakip mat edemez'}:{winner,reason}}
export function elo(w,b,result,k=24){let score=result===null?.5:result==='w'?1:0;let expected=1/(1+10**((b-w)/400));let delta=Math.round(k*(score-expected));return{w:w+delta,b:b-delta,delta}}
export const TIME_CONTROLS=Object.freeze({'3+2':Object.freeze({id:'3+2',base:180000,increment:2000}),'5+0':Object.freeze({id:'5+0',base:300000,increment:0}),'10+0':Object.freeze({id:'10+0',base:600000,increment:0}),'15+10':Object.freeze({id:'15+10',base:900000,increment:10000})});
export function timeControl(id){let key=id??'10+0';return typeof key==='string'&&Object.hasOwn(TIME_CONTROLS,key)?TIME_CONTROLS[key]:null}
export function ratingFor(player,id='10+0'){return id==='10+0'?{rating:player.rating??1200,games:player.games??0}:player.ratings?.[id]||{rating:1200,games:0}}
export function setRating(player,id,rating){const old=ratingFor(player,id);if(id==='10+0'){player.rating=rating;player.games=old.games+1}else{player.ratings??={};player.ratings[id]={rating,games:old.games+1}}}
export function pendingClaim(g,counts,move){let m;try{m=g.move(move)}catch{return null}if(!m)return null;let k=position(g),next=new Map(counts);next.set(k,(next.get(k)||0)+1);let reason=drawClaim(g,next),intended={from:m.from,to:m.to,...(m.promotion?{promotion:m.promotion}:{}),san:m.san};g.undo();return{reason,intended}}
