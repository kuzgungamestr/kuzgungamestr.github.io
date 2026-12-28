import{Chess}from './vendor/chess.mjs';
import{moveUci,uci}from './training.mjs';
/* One local UCI worker; cancellation must never expose suggestions during live play. */
export async function reviewGame(moves,seat,{signal,onProgress=()=>{},movetime=140,maxPositions=50,initialFen=null}={}){
 const g=initialFen?new Chess(initialFen):new Chess(),positions=[];for(let i=0;i<moves.length;i++){let before=g.fen(),turn=g.turn(),m=g.move(moves[i]);if(turn===seat)positions.push({ply:i,before,after:g.fen(),played:uci(m),san:m.san,terminal:g.isCheckmate()?'lost-opponent':g.isStalemate()||g.isInsufficientMaterial()?'draw':null})}
 if(!positions.length)return{findings:[],checked:0,total:0};
 let total=positions.length;if(positions.length>maxPositions)positions=positions.filter((_,i)=>Math.floor(i*maxPositions/total)!==Math.floor((i+1)*maxPositions/total));
 if(signal?.aborted)throw new DOMException('Aborted','AbortError');
 const worker=new Worker(new URL('./engine/stockfish-19-lite-single.js',import.meta.url));
 let pending=null,closed=false;
 function cleanup(){closed=true;worker.terminate();signal?.removeEventListener('abort',abort)}
 function abort(){if(pending){let p=pending;pending=null;clearTimeout(p.timer);p.reject(new DOMException('Aborted','AbortError'))}cleanup()}
 signal?.addEventListener('abort',abort,{once:true});
 let latest=null;
 worker.onmessage=e=>{for(let line of String(e.data).split('\n')){if(!pending)continue;
  if(pending.type==='uci'&&line==='uciok'){finish(true)}
  else if(pending.type==='ready'&&line==='readyok'){finish(true)}
  else if(pending.type==='eval'&&line.startsWith('info ')&&line.includes(' score ')){let s=line.match(/\bscore (cp|mate) (-?\d+)/),d=line.match(/\bdepth (\d+)/),pv=line.match(/\bpv ([a-h][1-8][a-h][1-8][qrbn]?)/);if(s&&d&&!/\b(?:upperbound|lowerbound)\b/.test(line))latest={type:s[1],score:+s[2],depth:+d[1],pv:pv?.[1]}}
  else if(pending.type==='eval'&&line.startsWith('bestmove ')){let best=line.split(/\s+/)[1];if(latest&&/^[a-h][1-8][a-h][1-8][qrbn]?$/.test(best))finish({...latest,best});else reject(Error('Konum değerlendirmesi alınamadı.'))}
 }};
 worker.onerror=()=>reject(Error('Stockfish yüklenemedi.'));
 function finish(v){let p=pending;if(!p)return;pending=null;clearTimeout(p.timer);p.resolve(v)}
 function reject(e){let p=pending;if(!p)return;pending=null;clearTimeout(p.timer);p.reject(e)}
 function wait(type,msg){return new Promise((resolve,reject)=>{if(closed||signal?.aborted){reject(new DOMException('Aborted','AbortError'));return}let timer=setTimeout(()=>{if(pending){pending=null;reject(Error('Motor cevap süresi doldu.'))}},15000);pending={type,resolve,reject,timer};worker.postMessage(msg)})}
 async function ev(fen){latest=null;worker.postMessage('position fen '+fen);return wait('eval','go movetime '+Math.max(100,Math.min(1000,movetime)))}
 const val=x=>x.type==='mate'?Math.sign(x.score)*(10000-Math.min(100,Math.abs(x.score))*50):Math.max(-9000,Math.min(9000,x.score));
 const name={p:'piyon',n:'at',b:'fil',r:'kale',q:'vezir',k:'şah'};
 try{
 await wait('uci','uci');worker.postMessage('setoption name Hash value 16');await wait('ready','isready');let findings=[];
 for(let [i,p]of positions.entries()){
  if(signal?.aborted)throw new DOMException('Aborted','AbortError');let before=await ev(p.before);let after=p.terminal==='draw'?{type:'cp',score:0}:p.terminal==='lost-opponent'?{type:'mate',score:-1}:await ev(p.after);
  const loss=p.played===before.best?0:Math.round(val(before)+val(after)); // after is opposite side perspective
  if(loss>=80){let bestGame=new Chess(p.before),best=moveUci(bestGame,before.best),reply=null;
   if(after.best){let x=new Chess(p.after);reply=moveUci(x,after.best)}
   let desc=reply?(reply.captured?'Rakip '+reply.san+' ile '+name[reply.captured]+' alabiliyor.':reply.san.includes('+')||reply.san.includes('#')?'Rakip '+reply.san+' ile şahına tehdit oluşturabiliyor.':'Motorun rakip için önerdiği cevap '+reply.san+'.'):p.terminal?'Konum maç sonucuyla bitiyor.':'Rakibin konumu daha elverişli.';
   findings.push({...p,best:before.best,bestSan:best.san,reply:after.best||null,replySan:reply?.san||null,loss,depth:before.depth,description:desc})
  }onProgress(i+1,positions.length)
 }
 findings.sort((a,b)=>b.loss-a.loss||a.ply-b.ply);return{findings:findings.slice(0,3),checked:positions.length,total};
 }finally{cleanup()}
}
