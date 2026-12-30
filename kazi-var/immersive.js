/* Kazı Var: keep the cinematic and the playable scene in the same focus session. */
(()=>{'use strict';
 const root=document.documentElement, body=document.body, app=document.getElementById('app'), toggle=document.getElementById('fullscreen');
 if(!app||!toggle)return;
 const starts=new Set(['arcade','daily','practice','duel','training','repeat','fresh','duel-start']);
 let enabled=false,owned=false,pending=false,played=false,request=0;
 const current=()=>document.fullscreenElement||document.webkitFullscreenElement||null;
 const intro=()=>{const el=document.getElementById('kazi-cinematic');return el&&!el.hidden};
 function style(value){enabled=value;body.classList.toggle('kazi-immersive',value);toggle.setAttribute('aria-pressed',String(value));toggle.setAttribute('aria-label',value?'Tam ekrandan çık':'Tam ekran');toggle.title=value?'Tam ekrandan çık':'Tam ekran'}
 function exitNative(){if(!owned||!current())return;owned=false;try{const exit=document.exitFullscreen||document.webkitExitFullscreen;if(exit)Promise.resolve(exit.call(document)).catch(()=>{})}catch{}}
 function leave(){++request;style(false);played=false;exitNative()}
 function enter(){
  if(enabled)return;style(true);played=body.dataset.view==='play';
  if(current()||pending)return;
  const fn=root.requestFullscreen||root.webkitRequestFullscreen;
  if(!fn||document.fullscreenEnabled===false&&!root.webkitRequestFullscreen)return;
  const n=++request;pending=true;
  // This executes synchronously from the start-button click, before the intro's async import.
  try{let p=fn.call(root);Promise.resolve(p).then(()=>{pending=false;if(current()===root){owned=true;if(!enabled||n!==request)exitNative()}}).catch(()=>{pending=false})}catch{pending=false}
 }
 function changed(){if(current()===root&&pending){owned=true;return}if(!current()&&owned){owned=false}}
 document.addEventListener('fullscreenchange',changed);document.addEventListener('webkitfullscreenchange',changed);
 document.addEventListener('click',e=>{
  const b=e.target.closest?.('button');if(!b||b.disabled)return;
  if(b===toggle){e.preventDefault();e.stopImmediatePropagation();if(enabled||owned)leave();else enter();return}
  if(starts.has(b.id)){enter();return}
 },true);
 const details=document.getElementById('kazi-details');
 function setDetails(open){body.dataset.playDetails=open?'open':'closed';if(details)details.setAttribute('aria-expanded',String(open))}
 if(details)details.addEventListener('click',()=>setDetails(body.dataset.playDetails!=='open'));
 const observe=new MutationObserver(()=>{const v=body.dataset.view;if(details)details.hidden=v!=='play';setDetails(false);if(v==='play'){if(!enabled)style(true);played=true}else if(v==='menu'&&played&&!intro())leave()});
 observe.observe(body,{attributes:true,attributeFilter:['data-view']});
 // Actual browser controls remain the exit authority. CSS fallback is always reversible.
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&enabled&&!intro()&&!current()&&body.dataset.view==='play'&&document.getElementById('pause')?.hidden){leave()}});
 const field=document.querySelector('.stage');
 function horizon(){if(!field||body.dataset.view!=='play')return;const r=field.getBoundingClientRect();if(!r.width||!r.height)return;const aspect=r.width/r.height;const vertical=Math.max(6.32,8.75/aspect);const surface=Math.max(.24,Math.min(.43,.5-3.19/(2*vertical)));field.style.setProperty('--kazi-surface',(surface*100).toFixed(2)+'%');field.style.setProperty('--kazi-soil-size',((1-surface)/.75*100).toFixed(2)+'%')}
 if(field&&typeof ResizeObserver==='function')new ResizeObserver(horizon).observe(field);window.addEventListener('resize',horizon);
 style(false);if(details)details.hidden=body.dataset.view!=='play';setDetails(false);
})();
