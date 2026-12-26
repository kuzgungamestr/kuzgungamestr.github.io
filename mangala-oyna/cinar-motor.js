// Match state only; traditional engine and legacy saves are separate.
(function(root,factory){
 const M=typeof module==='object'?require('./engine.js'):root.Mangala,R=typeof module==='object'?require('./cinar-rakip.js'):root.CinarRakip;
 const api=factory(M,R);if(typeof module==='object')module.exports=api;else root.CinarMotor=api;
})(typeof globalThis==='object'?globalThis:this,function(M,R){
'use strict';
const HINTS=2, modes=['solo','duo'],levels=['easy','normal','hard'];
function init({mode='solo',level='normal',total=5,seed=0,first=0}={}){
 if(!modes.includes(mode)||!levels.includes(level)||![1,5].includes(total)||![0,1].includes(first))throw Error('invalid match');
 const m={v:2,mode,level,total,seed:seed>>>0,first,round:1,points:[0,0],history:[],board:M.initial(first),plan:null,planVisible:false,gazeSeen:0,planBroken:false,disruptions:0,hints:0,lastHint:null};
 return prepare(m)
}
function prepare(m){
 if(m.mode!=='solo'||m.board.done||m.board.turn!==0){return m}
 const plan=R.intent(m.board,m.level,m.seed+m.round*131),visible=plan!==null&&R.readable(m.level,m.board.moves,m.gazeSeen,m.seed+m.round*131);
 return {...m,plan,planVisible:visible,gazeSeen:m.gazeSeen+(visible?1:0),planBroken:false,lastHint:null};
}
function human(m){return m.mode==='duo'||m.board.turn===0}
function bot(m){if(m.mode!=='solo'||m.board.turn!==1||m.board.done)return null;return R.botMove(m.board,m.level,m.seed+m.round*131,m.plan,m.planBroken)}
function move(m,i){
 const preview=R.preview(m.board,i);if(!preview)return null;
 const p=m.board.turn,broken=m.mode==='solo'&&p===0&&R.disrupt(m.plan,preview.events),wasVisible=m.planVisible;
 let next={...m,board:preview.next,lastHint:null,planBroken:p===0&&(broken||m.planBroken),disruptions:m.disruptions+(broken&&wasVisible?1:0)};
 const last={player:p,from:i,...preview.next.last,broken:broken&&wasVisible};
 if(next.board.done){let points=next.points.slice(),history=[...next.history];const w=next.board.winner;if(w===-1){points[0]++;points[1]++}else points[w]+=2;history.push({winner:w,b:[next.board.b[6],next.board.b[13]]});next={...next,points,history,plan:null,planVisible:false,planBroken:false}}
 else if(next.board.turn===0&&next.mode==='solo'){next=prepare(next)}
 else if(p===1){next={...next,plan:null,planVisible:false,planBroken:false}}
 return {match:next,preview,last};
}
function nextSet(m){if(!m.board.done||m.round>=m.total)return null;const round=m.round+1,first=(m.first+round-1)%2;return prepare({...m,round,board:M.initial(first),plan:null,planVisible:false,gazeSeen:0,planBroken:false,lastHint:null})}
function result(m){if(!m.board.done)return null;const overall=m.round===m.total,winner=overall?(m.points[0]===m.points[1]?-1:m.points[0]>m.points[1]?0:1):m.board.winner;
 return{overall,winner,p0:m.points[0]/2,p1:m.points[1]/2,leaf:overall&&winner===0&&m.mode==='solo'&&m.hints===0,history:m.history,disruptions:m.disruptions}}
function hint(m){if(!human(m)||m.board.done||m.hints>=HINTS)return null;if(m.lastHint!==null)return {match:m,index:m.lastHint,charged:false};const i=R.choose(m.board,'hard',R.rng(R.hash(m.seed+':hint:'+m.board.moves)));if(i===null)return null;return {match:{...m,hints:m.hints+1,lastHint:i},index:i,charged:true}}
function restore(x){
 if(!x||x.v!==2||!modes.includes(x.mode)||!levels.includes(x.level)||![1,5].includes(x.total)||![0,1].includes(x.first)||!Number.isInteger(x.seed)||x.seed<0||x.seed>0xffffffff||!Number.isInteger(x.round)||x.round<1||x.round>x.total||!M.valid(x.board))return null;
 if(!Array.isArray(x.history)||x.history.length!==x.round-(x.board.done?0:1)||!Array.isArray(x.points)||x.points.length!==2)return null;
 const points=[0,0];for(const h of x.history){if(!h||![-1,0,1].includes(h.winner)||!Array.isArray(h.b)||h.b.length!==2||h.b.some(v=>!Number.isInteger(v)||v<0)||h.b[0]+h.b[1]!==48||h.winner!==(h.b[0]===h.b[1]?-1:h.b[0]>h.b[1]?0:1))return null;if(h.winner===-1){points[0]++;points[1]++}else points[h.winner]+=2}
 if(points.some((v,i)=>x.points[i]!==v)||!Number.isInteger(x.gazeSeen)||x.gazeSeen<0||!Number.isInteger(x.disruptions)||x.disruptions<0||!Number.isInteger(x.hints)||x.hints<0||x.hints>HINTS||![null,7,8,9,10,11,12].includes(x.plan)||typeof x.planVisible!=='boolean'||typeof x.planBroken!=='boolean'||!(x.lastHint===null||M.legal(x.board).includes(x.lastHint)))return null;
 if(x.mode==='duo'&&(x.plan!==null||x.planVisible)||x.level==='hard'&&x.gazeSeen>2)return null;
 if(x.board.done&&(x.history.at(-1).b[0]!==x.board.b[6]||x.history.at(-1).b[1]!==x.board.b[13]))return null;
 return x;
}
return {HINTS,init,prepare,human,bot,move,nextSet,result,hint,restore};
});
