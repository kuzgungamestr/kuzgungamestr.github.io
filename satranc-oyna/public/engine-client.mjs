/* Independently authored adapter. Stockfish is a separate unmodified GPLv3 UCI worker. */
export function analyzeFen(fen,{movetime=800,signal,skill=null}={}){
 if(signal?.aborted)return Promise.reject(new DOMException('Aborted','AbortError'));
 return new Promise((resolve,reject)=>{
  const worker=new Worker(new URL('./engine/stockfish-19-lite-single.js',import.meta.url)), timeout=setTimeout(()=>fail(Error('Motor zaman aşımı; tekrar dene.')),15000);let latest=null,ready=false,settled=false;
  const cleanup=()=>{clearTimeout(timeout);worker.terminate();signal?.removeEventListener('abort',abort)};
  function fail(err){if(settled)return;settled=true;cleanup();reject(err)}function done(v){if(settled)return;settled=true;cleanup();resolve(v)}const abort=()=>fail(new DOMException('Aborted','AbortError'));
  signal?.addEventListener('abort',abort,{once:true});worker.onerror=()=>fail(Error('Satranç motoru yüklenemedi.'));
  worker.onmessage=e=>{for(const line of String(e.data).split('\n')){
   if(line==='uciok'){worker.postMessage('setoption name Hash value 16');if(Number.isInteger(skill))worker.postMessage('setoption name Skill Level value '+Math.max(0,Math.min(20,skill)));worker.postMessage('isready')}
   else if(line==='readyok'&&!ready){ready=true;worker.postMessage('ucinewgame');worker.postMessage('position fen '+fen);worker.postMessage('go movetime '+Math.max(100,Math.min(1500,Math.round(movetime))))}
   else if(line.startsWith('info ')&&line.includes(' score ')){const score=line.match(/\bscore (cp|mate) (-?\d+)/),depth=line.match(/\bdepth (\d+)/),pv=line.match(/\bpv ([a-h][1-8][a-h][1-8][qrbn]?)/);if(score&&depth&&!/\b(?:upperbound|lowerbound)\b/.test(line))latest={type:score[1],score:Number(score[2]),depth:Number(depth[1]),pv:pv?.[1]||null}}
   else if(line.startsWith('bestmove ')){const best=line.split(/\s+/)[1];if(!latest||!best||best==='(none)')fail(Error('Bu konum için motor hamlesi yok.'));else done({...latest,best})}
  }};worker.postMessage('uci')
 })
}
