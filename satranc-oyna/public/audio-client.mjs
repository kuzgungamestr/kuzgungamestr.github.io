const names=['impactWood_light_001','impactWood_light_002','impactWood_light_003','impactWood_medium_003'];
let ctx=null,loading=null,buffers=[],active=new Set(),index=0,enabled=true;
try{enabled=localStorage.getItem('kuzgun-chess-sound')!=='off'}catch{}
const button=document.getElementById('soundToggle');
function label(){button.textContent=enabled?'Ses açık':'Ses kapalı';button.setAttribute('aria-pressed',String(enabled));button.setAttribute('aria-label',enabled?'Ses efektleri açık':'Ses efektleri kapalı')}
function stop(){for(const source of active){try{source.stop()}catch{}}active.clear()}
async function unlock(){if(!enabled||document.hidden)return;try{if(!ctx)ctx=new (window.AudioContext||window.webkitAudioContext)();if(ctx.state!=='running')await ctx.resume();if(!loading)loading=Promise.all(names.map(async n=>{let r=await fetch(new URL('./audio/'+n+'.mp3',import.meta.url));if(!r.ok)throw Error('sound unavailable');return ctx.decodeAudioData(await r.arrayBuffer())})).then(x=>{buffers=x}).catch(()=>{loading=null});await loading}catch{}}
label();
button.addEventListener('click',()=>{enabled=!enabled;try{localStorage.setItem('kuzgun-chess-sound',enabled?'on':'off')}catch{}label();if(enabled)unlock();else stop()});
document.addEventListener('pointerdown',unlock,{passive:true});
document.addEventListener('keydown',unlock);
document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});
export function playMove(capture){if(!enabled||document.hidden||ctx?.state!=='running'||buffers.length!==4)return;try{const s=ctx.createBufferSource();s.buffer=buffers[capture?3:index++%3];s.connect(ctx.destination);active.add(s);s.onended=()=>{active.delete(s);s.disconnect()};s.start()}catch{}}
