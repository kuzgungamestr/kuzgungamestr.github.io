from pathlib import Path
read=lambda p:Path(p).read_text()
js=read('portal/online/games.cjs')
f=read('fener-ve-poyraz/index.html')
motor=read('kutu-yarismasi/motor.js')
src="const K=(()=>{"+motor[motor.index("'use strict';"):motor.rindex('});')]+"})();\nconst F=(()=>{"+f[f.index('const rooms=['):f.index("if(typeof module!=='undefined')module.exports={fresh")]+"return {fresh,tick,rooms}})();\n"
src+=js[js.index('function duel'):js.rindex('module.exports')].replace("function duel(){\n const seed=crypto.randomInt(2**32),players=", "function duel(seed){\n const players=").replace("function coop(level){","function coop(level,restore){").replace(' function play(i,m){',""" if(restore){
  Object.assign(s,restore);running=s.time>0;
  if(s.index){
   s.by=Object.fromEntries(s.tiles.map(q=>[q.id,q]));
   for(const d of s.devices)for(const k of ['from','to','other'])if(d[k])d[k]=s.by[d[k].id];
  }
 }
 function play(i,m){""")
Path('deploy/games.js').write_text(src+'\nexport {duel,coop};')
