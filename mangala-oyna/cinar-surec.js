// Presentation timeline between rules and the drawn scene; no UI assumptions.
(function(root){'use strict';
const M=root.Mangala,R=root.CinarRakip,C=root.CinarMotor;
function create(match,{change=()=>{},event=()=>{},reduced=()=>false,fast=()=>false}={}){
 let display=match.board.b.slice(),preview=null,anim=null,lift=null,bounce=null,highlight=null,busy=false,serial=0,last=null,shakeUntil=0;
 const sleep=ms=>new Promise(r=>setTimeout(r,ms));
 function get(){let progress=anim?Math.min(1,(performance.now()-anim.started)/anim.duration):0;return {match,display,preview,anim:anim?{...anim,progress}:null,lift,bounce,highlight,busy,last,birdTilt:performance.now()<shakeUntil?Math.sin(performance.now()/38)*.12:0}}
 function publish(){change(get())}
 function hold(i){if(busy||!C.human(match)||match.board.done)return false;const p=R.preview(match.board,i);if(!p)return false;preview=p;highlight=p.last;publish();return true}
 function cancel(){preview=null;highlight=null;publish()}
 function set(m){serial++;match=m;display=m.board.b.slice();preview=anim=lift=bounce=highlight=null;busy=false;last=null;publish()}
 function settle(){serial++;display=match.board.b.slice();preview=anim=lift=bounce=highlight=null;busy=false;publish()}
 function interval(kind){if(reduced())return 0;if(fast())return kind==='capture'?160:kind==='place'?35:50;return kind==='place'?90:kind==='lift'?110:kind==='capture'?520:kind==='sweep'?350:90}
 async function play(i,bot=false){
  if(busy||match.board.done||(!bot&&!C.human(match))||(bot&&C.human(match)))return false;
  const old=match, r=C.move(match,i);if(!r)return false;
  const mine=++serial;preview=null;busy=true;last=r.last;highlight=i;lift=i;display=old.board.b.slice();
  // Commit a legal move immediately; interrupted animation never rewinds it.
  match=r.match;if(r.last.broken)shakeUntil=performance.now()+900;publish();
  event('lift',r.last);
  let source=i;
  for(const e of r.preview.events){
   if(mine!==serial)return false;
   highlight=e.index;const ms=interval(e.kind);
   if(e.kind==='lift'){display=e.b;lift=i;publish();await sleep(ms);continue}
   if(e.kind==='place'){anim={from:source,to:e.index,kind:'place',count:1,duration:Math.max(1,ms),started:performance.now()};publish();await sleep(ms);if(mine!==serial)return false;display=e.b;source=e.index;anim=null;event('place',e);publish();continue}
   if(e.kind==='capture'||e.kind==='sweep'){const from=e.kind==='sweep'?M.side(1-r.last.sweeper)[2]:r.last.reason==='across'?M.across(e.index):e.index,to=e.kind==='sweep'?e.index:M.store(r.last.player);anim={from,to,kind:'capture',count:e.amount,duration:Math.max(1,ms),started:performance.now()};event(e.kind,e);publish();await sleep(ms);if(mine!==serial)return false;display=e.b;anim=null;bounce=to;publish();await sleep(reduced()?0:fast()?55:130);bounce=null;continue}
  }
  if(mine!==serial)return false;
  if(r.last.reason==='again'){bounce=M.store(r.last.player);event('again',r.last);publish();await sleep(reduced()?0:fast()?50:150)}
  if(mine!==serial)return false;
  display=match.board.b.slice();busy=false;anim=lift=bounce=null;highlight=r.last.to;event(r.last.broken?'disrupt':'move',r.last);if(match.board.done)event('finish',r.last);publish();return true
 }
 function hint(){if(busy)return null;let h=C.hint(match);if(!h)return null;match=h.match;highlight=h.index;publish();return h}
 return {get,hold,cancel,set,settle,play,hint}
}
root.CinarSurec={create};
})(window);
