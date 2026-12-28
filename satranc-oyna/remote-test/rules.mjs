import{Chess}from'../public/vendor/chess.mjs';
export const opposite=c=>c==='w'?'b':'w';
export function replay(moves){const g=new Chess();let counts=new Map([[position(g),1]]);for(const m of moves){g.move(m);const k=position(g);counts.set(k,(counts.get(k)||0)+1)}return{g,counts}}
export function position(g){const a=g.fen().split(' ');if(a[3]!=='-'&&!g.moves({verbose:true}).some(m=>m.isEnPassant()))a[3]='-';return a.slice(0,4).join(' ')}
export function drawClaim(g,counts){return (counts.get(position(g))||0)>=3?'Üç kez aynı konum':Number(g.fen().split(' ')[4])>=100?'50 hamle kuralı':null}
export function automaticResult(g,counts){if(g.isCheckmate())return{winner:opposite(g.turn()),reason:'Şah mat'};if(g.isStalemate())return{winner:null,reason:'Pat'};if(g.isInsufficientMaterial())return{winner:null,reason:'Yetersiz materyal'};if((counts.get(position(g))||0)>=5)return{winner:null,reason:'Beş kez aynı konum'};if(Number(g.fen().split(' ')[4])>=150)return{winner:null,reason:'75 hamle kuralı'};return null}
export function clearlyCannotMate(g,c){const all=g.board().flat().filter(Boolean),own=all.filter(p=>p.color===c&&p.type!=='k'),other=all.filter(p=>p.color!==c&&p.type!=='k');return !own.length||(!other.length&&own.length===1&&['n','b'].includes(own[0].type))||g.isInsufficientMaterial()}
export function endByLoss(g,loser,reason){const winner=opposite(loser);return clearlyCannotMate(g,winner)?{winner:null,reason:reason+'; rakip mat edemez'}:{winner,reason}}
export function elo(w,b,result,k=24){let score=result===null?.5:result==='w'?1:0;let expected=1/(1+10**((b-w)/400));let delta=Math.round(k*(score-expected));return{w:w+delta,b:b-delta,delta}}
