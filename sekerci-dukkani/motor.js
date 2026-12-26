(function(root){'use strict';
const N=7,SIZE=N*N,TYPE=6;
const adj=(a,b)=>a>=0&&b>=0&&a<SIZE&&b<SIZE&&Math.abs(a%N-b%N)+Math.abs((a/N|0)-(b/N|0))===1;
const clone=o=>JSON.parse(JSON.stringify(o));
function rnd(s){s.rng=(Math.imul(s.rng,1664525)+1013904223)>>>0;return s.rng/4294967296}
function tile(type,special=''){return {type,special}}
function newTile(s){return tile(Math.floor(rnd(s)*TYPE))}
function runs(board){const out=[];for(let axis=0;axis<2;axis++)for(let a=0;a<N;a++)for(let b=0;b<N;){const i=axis?a+N*b:a*N+b,t=board[i]?.type;if(t==null){b++;continue}let end=b+1;while(end<N&&board[axis?a+N*end:a*N+end]?.type===t)end++;if(end-b>=3)out.push({axis,type:t,cells:Array.from({length:end-b},(_,j)=>axis?a+N*(b+j):a*N+b+j)});b=end}return out}
function swaps(board){const out=[];for(let a=0;a<SIZE;a++){for(const b of [a+1,a+N]){if(!adj(a,b))continue;const x=board[a],y=board[b];if(!x||!y)continue;if(x.special&&y.special){out.push([a,b]);continue}if(x.type===y.type)continue;[board[a],board[b]]=[y,x];const has=runs(board).some(r=>r.cells.includes(a)||r.cells.includes(b));[board[a],board[b]]=[x,y];if(has)out.push([a,b])}}return out}
function fill(s){const b=Array(SIZE).fill(null);for(let i=0;i<SIZE;i++){let t;do{t=Math.floor(rnd(s)*TYPE)}while((i%N>=2&&b[i-1].type===t&&b[i-2].type===t)||(i>=N*2&&b[i-N].type===t&&b[i-N*2].type===t));b[i]=tile(t)}return b}
function initialBoard(s){for(let i=0;i<128;i++){let b=fill(s);if(swaps(b).length)return b}throw Error('no board')}
function specialCells(i,k){const x=i%N,y=i/N|0,out=[];for(let a=0;a<SIZE;a++){const ax=a%N,ay=a/N|0;if(k==='row'&&ay===y||k==='col'&&ax===x||k==='parcel'&&Math.abs(ax-x)<=1&&Math.abs(ay-y)<=1)out.push(a)}return out}
function combination(a,b,first,second){const list=new Set([a,b]);if(first.special==='parcel'&&second.special==='parcel'){for(let i=0;i<SIZE;i++)if(Math.abs(i%N-b%N)<=2&&Math.abs((i/N|0)-(b/N|0))<=2)list.add(i)}else if(first.special==='parcel'||second.special==='parcel'){const x=b%N,y=b/N|0;for(let i=0;i<SIZE;i++)if(Math.abs(i%N-x)<=1||Math.abs((i/N|0)-y)<=1)list.add(i)}else{const x=b%N,y=b/N|0;for(let i=0;i<SIZE;i++)if(i%N===x||(i/N|0)===y)list.add(i)}return [...list]}
function groups(rr){const g=[];for(const run of rr){const hits=g.filter(z=>z.type===run.type&&z.cells.some(i=>run.cells.includes(i)));if(!hits.length)g.push({type:run.type,rs:[run],cells:[...run.cells]});else{const t=hits[0];t.rs.push(run);t.cells.push(...run.cells);for(const q of hits.slice(1)){t.rs.push(...q.rs);t.cells.push(...q.cells);g.splice(g.indexOf(q),1)}t.cells=[...new Set(t.cells)]}}return g}
function recipe(rr,board,a,b){const keep=new Map(),clear=new Set();for(const g of groups(rr)){g.cells.forEach(i=>clear.add(i));const intersection=g.cells.filter(i=>g.rs.filter(r=>r.cells.includes(i)).length>1),length=Math.max(...g.rs.map(r=>r.cells.length));const kind=intersection.length||length>=5?'parcel':length===4?(g.rs[0].axis?'col':'row'):'';if(kind){const spot=[b,a,...intersection,...g.cells].find(i=>g.cells.includes(i)&&!board[i]?.special);if(spot!=null)keep.set(spot,tile(g.type,kind))}}return {keep,clear}}
function drop(s){const moves=[];for(let col=0;col<N;col++){let w=N-1;for(let row=N-1;row>=0;row--){const from=row*N+col,t=s.board[from];if(!t)continue;const to=w*N+col;if(from!==to){s.board[to]=t;s.board[from]=null;moves.push({from,to,type:t.type,special:t.special})}w--}for(let row=w;row>=0;row--){const to=row*N+col,t=newTile(s);s.board[to]=t;moves.push({from:-(w-row+1)*N+col,to,type:t.type,special:t.special})}}return moves}
function birdRand(s){s.birdRng=(Math.imul(s.birdRng,1103515245)+12345)>>>0;return s.birdRng/4294967296}
function birdPick(s){
 const needed=new Set(s.goals.filter(g=>s.counts[g.type]<g.amount).map(g=>g.type));
 const candidates=s.board.map((v,i)=>[v,i]).filter(([v])=>v&&needed.has(v.type));
 const options=candidates.length?candidates:s.board.map((v,i)=>[v,i]).filter(([v])=>v);
 if(!options.length){s.bird=null;return;}
 const [v,i]=options[Math.floor(birdRand(s)*options.length)];
 s.bird={at:i,type:v.type,left:3};
}
function goalsMet(s){return s.goals.every(g=>s.counts[g.type]>=g.amount)}
function state(level){const s={rng:level.seed>>>0,birdRng:(level.seed^0x57dbd3b1)>>>0,level:level.id,board:[],moves:level.moves,score:0,counts:Array(TYPE).fill(0),goals:clone(level.goals),status:'play',chain:0,bestChain:0,specials:0,shuffles:0,orders:0,birdGifts:0,birdMisses:0,bird:null};s.board=initialBoard(s);if(level.bird!==false)birdPick(s);return s}
function apply(old,a,b){if(old.status!=='play'||!adj(a,b)||!old.board[a]||!old.board[b])return {ok:false,state:old,events:[]};const s=clone(old),events=[];const p=s.board[a],q=s.board[b];[s.board[a],s.board[b]]=[q,p];let found=runs(s.board),combo=p.special&&q.special;if(!found.length&&!combo)return {ok:false,state:old,events:[{type:'swap',a,b},{type:'reject',a,b}]};s.moves--;events.push({type:'swap',a,b,board:clone(s.board)});s.chain=0;
 if(s.bird){if(s.bird.at===a)s.bird.at=b;else if(s.bird.at===b)s.bird.at=a;}
 const previousMet=s.goals.map(g=>old.counts[g.type]>=g.amount);let birdEnded=false;for(let k=0;k<90;k++){
 const {keep,clear}=recipe(found,s.board,k?null:a,k?null:b);if(k===0&&combo){for(const i of combination(a,b,p,q))clear.add(i);keep.delete(a);keep.delete(b);events.push({type:'combo',a,b})}if(!clear.size)break;s.chain++;s.bestChain=Math.max(s.chain,s.bestChain);const work=[...clear],used=new Set();for(let i=0;i<work.length;i++){const at=work[i],t=s.board[at];if(!t?.special||used.has(at))continue;used.add(at);s.specials++;for(const z of specialCells(at,t.special)){if(!clear.has(z)){clear.add(z);work.push(z)}keep.delete(z)}events.push({type:'special',at,kind:t.special})}
 if(s.bird&&clear.has(s.bird.at)){
   const bk=s.bird.type;s.counts[bk]++;s.score+=25;s.birdGifts++;
   events.push({type:'birdGift',at:s.bird.at,kind:bk,counts:[...s.counts],score:s.score});
   s.bird=null;birdEnded=true;
 }
 const removed=[];for(const i of clear){if(keep.has(i))continue;const t=s.board[i];if(t){s.counts[t.type]++;s.score+=(10+Math.min(s.chain-1,5)*3);removed.push({at:i,type:t.type});s.board[i]=null}}for(const [i,t] of keep){s.board[i]=t;events.push({type:'make',at:i,kind:t.special})}
 if(removed.length)events.push({type:'match',chain:s.chain,removed,score:s.score,counts:[...s.counts],board:clone(s.board)});
 const moves=drop(s);if(s.bird){const m=moves.find(m=>m.from===s.bird.at);if(m)s.bird.at=m.to}
 events.push({type:'drop',moves,board:clone(s.board)});found=runs(s.board);if(!found.length)break;if(k===89)throw Error('cascade cap')}
 for(let j=0;j<s.goals.length;j++){const g=s.goals[j];if(!previousMet[j]&&s.counts[g.type]>=g.amount){s.orders++;events.push({type:'order',kind:g.type,amount:g.amount,count:s.counts[g.type]})}}
 if(s.bird&&--s.bird.left===0){events.push({type:'birdMiss',at:s.bird.at,kind:s.bird.type});s.birdMisses++;s.bird=null;birdEnded=true}
 if(goalsMet(s)){s.status='win';s.score+=s.moves*15;events.push({type:'win',bonus:s.moves*15})}else if(s.moves===0){s.status='lose';events.push({type:'lose'})}else if(!swaps(s.board).length){s.board=initialBoard(s);s.shuffles++;if(s.bird){s.bird=null;birdEnded=true}events.push({type:'shuffle',board:clone(s.board)})}
 if(birdEnded&&s.status==='play'){birdPick(s);if(s.bird)events.push({type:'birdPerch',at:s.bird.at,kind:s.bird.type,left:s.bird.left})}
 return {ok:true,state:s,events};}
function choose(s){const remaining=s.goals.map(g=>[g.type,Math.max(0,g.amount-s.counts[g.type])]);let best=null;for(const [a,b] of swaps(s.board)){const next=apply(s,a,b).state;if(next===s)continue;const gain=remaining.reduce((acc,[t,n])=>acc+Math.min(n,next.counts[t]-s.counts[t]),0);const value=(next.status==='win'?100000:0)+gain*130+(next.score-s.score)/10+next.board.filter(x=>x.special).length*5+(next.specials-s.specials)*12;if(!best||value>best.value)best={a,b,state:next,value}}return best}
function solve(level){let s=state(level),path=[];while(s.status==='play'){const n=choose(s);if(!n)break;path.push([n.a,n.b]);s=n.state}return {path,state:s}}
// The release-level list is a data module, not baked logic. Tests use the real state transitions.
root.SekerMotor={N,SIZE,TYPE,adj,tile,runs,swaps,initialBoard,state,apply,choose,solve,goalsMet,combination,specialCells,birdPick};if(typeof module!=='undefined')module.exports=root.SekerMotor;
})(typeof window==='undefined'?globalThis:window);
