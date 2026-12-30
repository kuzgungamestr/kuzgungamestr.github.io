import M from './mangala.js'
import T from './tavla.js'
import O from './okey.js'
import {Chess} from 'chess.js'
export const isTable=g=>['satranc','tavla','mangala','okey'].includes(g)
const rand=()=>crypto.getRandomValues(new Uint32Array(1))[0]/4294967296
const position=c=>c.fen().split(' ').slice(0,4).join(' ')
export function begin(g,round){
 const first=(round-1)%2,base={rev:0,winner:null,turn:first,first}
 if(g==='satranc'){
  const c=new Chess()
  return {...base,fen:c.fen(),history:[position(c)]}
 }
 if(g==='mangala')return {...base,s:M.initial(first)}
 if(g==='okey'){const turn=(round-1)%4;return {...base,turn,s:O.start(rand,turn)}}
 const {turn,dice}=T.opening()
 return {...base,turn,dice,remain:dice,s:T.fresh()}
}
export function playTable(g,t,i,m){
 if(i!==t.turn||m.rev!==t.rev||t.winner!=null)return false
 const s=t.s
 if(g==='satranc'){
  const c=new Chess(t.fen)
  if(typeof m.move!=='string'||!c.moves({verbose:true}).some(x=>x.lan===m.move))return false
  const move=c.move(m.move)
  t.last=move.san;t.fen=c.fen();t.turn=1-i
  if(move.captured||move.piece==='p')t.history=[]
  const pos=position(c);t.history.push(pos)
  if(c.isCheckmate())t.winner=i
  else if(c.isDraw()||t.history.filter(x=>x===pos).length>=3)t.winner=-1
 }else if(g==='mangala'){
  const next=M.move(s,m.n);if(!next)return false
  t.s=next.state;t.turn=t.s.turn;t.winner=t.s.winner
 }else if(g==='tavla'){
  const legal=T.legal(s,i,t.remain)
  if(!t.remain.length){
   if(m.move!=='roll')return false
   t.dice=T.roll();t.remain=T.expand(...t.dice)
  }else{
   if(!legal.length){if(m.move!=='pass')return false;t.remain=[];t.last='Kapalı, pas'}
   else{
    const x=legal.find(x=>x.from===m.from&&x.to===m.to&&x.die===m.die)
    if(!x)return false
    t.s=T.apply(s,i,x);t.remain=T.remove(t.remain,x.die)
    t.last=(x.from==='bar'?'Kırık':x.from)+' → '+(x.to==='off'?'Dışarı':x.to)+(x.hit?' · kırdı':'')
    if(t.s.off[i]===15){t.winner=i;t.mars=T.result(t.s,i).mars}
    if(!T.legal(t.s,i,t.remain).length)t.remain=[]
   }
   if(!t.remain.length)t.turn=1-i
  }
 }else if(g==='okey'){
  if(m.move==='draw'){if(!O.draw(s,m.from))return false}
  else if(m.move!=='discard'||!O.discard(s,m.n,m.finish===true))return false
  t.turn=s.turn;t.winner=s.result?.winner??null
 }else return false
 t.rev++;return true
}
export function viewTable(g,t,i){
 const {turn,rev,winner,first,last,s}=t,base={turn,rev,winner,first,last}
 const active=turn===i&&winner==null
 if(g==='okey')return {...base,hand:s.hands[i],counts:s.hands.map(h=>h.length),phase:s.phase,indicator:s.indicator,stock:s.stock.length,piles:s.discards.map(p=>p.at(-1)??null),blocked:active?s.drawnDiscard:null,kind:s.result?.kind}
 if(g==='mangala')return {...base,b:s.b,last:s.last,legal:active?M.legal(s):[]}
 if(g==='satranc'){
  const c=new Chess(t.fen)
  return {...base,board:c.board().flat().map(x=>x?x.color+x.type:''),check:c.inCheck(),legal:active?c.moves({verbose:true}).map(x=>x.lan):[]}
 }
 return {...base,...s,mars:t.mars,dice:t.dice,remain:t.remain,legal:active?T.legal(s,i,t.remain):[]}
}
