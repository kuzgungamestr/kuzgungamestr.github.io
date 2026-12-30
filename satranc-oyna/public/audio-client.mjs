const names=['impactWood_light_001','impactWood_light_002','impactWood_light_003','impactWood_medium_003'];
let ctx=null,loading=null,buffers=[],active=new Set(),index=0,enabled=true;
try{enabled=(localStorage.getItem('kuzgun-chess-sound')??localStorage.getItem('aksam-sound-v1'))!=='off'}catch{}
const button=document.getElementById('soundToggle');
function label(){button.textContent=enabled?'Ses açık':'Ses kapalı';button.setAttribute('aria-pressed',String(enabled));button.setAttribute('aria-label',enabled?'Ses efektleri açık':'Ses efektleri kapalı')}
function stop(){for(const source of active){try{source.stop()}catch{}}active.clear()}
async function unlock(){if(!enabled||document.hidden)return;try{if(!ctx)ctx=new (window.AudioContext||window.webkitAudioContext)();if(ctx.state!=='running')await ctx.resume();if(!loading)loading=Promise.all(names.map(async n=>{let r=await fetch(new URL('./audio/'+n+'.mp3',import.meta.url));if(!r.ok)throw Error('sound unavailable');return ctx.decodeAudioData(await r.arrayBuffer())})).then(x=>{buffers=x}).catch(()=>{loading=null});await loading}catch{}}
label();
button.addEventListener('click',()=>{enabled=!enabled;try{localStorage.setItem('kuzgun-chess-sound',enabled?'on':'off')}catch{}label();if(enabled){if(document.body.dataset.gameMode==='arena')void prepareArenaAudio();else void unlock()}else stop()});
document.addEventListener('pointerdown',unlock,{passive:true});
document.addEventListener('keydown',unlock);
document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});
export function playMove(capture){if(!enabled||document.hidden||ctx?.state!=='running'||buffers.length!==4)return;try{const s=ctx.createBufferSource();s.buffer=buffers[capture?3:index++%3];s.connect(ctx.destination);active.add(s);s.onended=()=>{active.delete(s);s.disconnect()};s.start()}catch{}}

const arenaNames=['arena_clash_1','arena_clash_2','arena_clash_3','arena_swing'];let arenaBuffers=[],arenaLoading=null,arenaIndex=0;
export async function prepareArenaAudio(){await unlock();if(!ctx||!enabled)return;if(!arenaLoading)arenaLoading=Promise.all(arenaNames.map(async n=>{let r=await fetch(new URL('./audio/'+n+'.mp3',import.meta.url));if(!r.ok)throw Error('arena recording unavailable');return ctx.decodeAudioData(await r.arrayBuffer())})).then(a=>{arenaBuffers=a}).catch(()=>{arenaLoading=null});await arenaLoading}
export function playArenaSound(event){if(!enabled||document.hidden||ctx?.state!=='running')return;if(arenaBuffers.length!==4){if(event==='impact')playMove(true);return}try{let s=ctx.createBufferSource();s.buffer=arenaBuffers[event==='impact'?arenaIndex++%3:3];let g=ctx.createGain();g.gain.value=event==='impact'?0.85:0.50;s.connect(g);g.connect(ctx.destination);active.add(s);s.onended=()=>{active.delete(s);s.disconnect();g.disconnect()};s.start()}catch{}}
