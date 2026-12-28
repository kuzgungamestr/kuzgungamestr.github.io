import os,json,time,statistics
from pathlib import Path
from playwright.sync_api import sync_playwright
out=Path(os.environ.get('QA_DIR','/tmp/v10qa'));out.mkdir(exist_ok=True)
exe=os.environ['CHROMIUM_BIN']
moves="e2e4 e7e5 g1f3 b8c6 f1c4 g8f6 d2d3 f8c5 e1g1 d7d6 c2c3 e8g8 f1e1 a7a6 c4b3 c5a7 h2h3 h7h6 b1d2 c8e6 b3e6 f7e6 d2f1 d8e7 f1g3 e7f7 c1e3 a7e3 e1e3 f6h5 g3h5 f7h5 d1b3 h5f7 b3b7 f7d7 b7b3 a8b8".split()
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=exe,args=['--no-sandbox','--disable-dev-shm-usage','--no-proxy-server','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
 pages=[];errors=[];results=[]
 for i in range(2):
  x=b.new_page(viewport={'width':390,'height':850},has_touch=True,is_mobile=True,device_scale_factor=1)
  pages.append(x)
  x.on('pageerror',lambda e:errors.append(str(e)))
  x.goto('http://127.0.0.1:8943'); x.screenshot(path=str(out/f'picker-{i}.png'))
  x.locator('#quickView3d').click();x.wait_for_function("document.querySelector('#board3d').dataset.squares",timeout=25000)
  x.evaluate("""()=>{window.qa={captures:0,frames:[],taps:[]};let b=document.querySelector('#board3d');const box=()=>{let r=b.getBoundingClientRect();return [r.x,r.y,r.width,r.height]};new MutationObserver(ms=>{for(let m of ms){if(m.attributeName==='data-cinematic'&&b.dataset.cinematic==='true'){window.qa.captures++;window.qa.frames.push(box())}}}).observe(b,{attributes:true,attributeFilter:['data-cinematic']});b.addEventListener('pointerdown',e=>{window.qa.taps.push({busy:b.dataset.animating,box:box(),x:e.clientX,y:e.clientY})},true)}""")
 a,z=pages
 a.locator('#create').click();a.locator('#roomCode').wait_for();code=a.locator('#roomCode').inner_text().split(': ')[1]
 z.locator('#invite').fill(code);z.locator('#join').click();z.locator('#playing').wait_for();a.wait_for_function("document.querySelector('#roomInfo').hidden")
 # Two camera angles: white top, black inclined.
 z.locator('#cameraToggle').click()
 for i,x in enumerate(pages):
  x.locator('#board3d').scroll_into_view_if_needed()
  x.screenshot(path=str(out/f'board-{i}.png'))
  d=x.locator('#board3d').bounding_box();q=json.loads(x.locator('#board3d').get_attribute('data-squares'))
  print('board',i,d,'tile width',abs(q['a1']['x']-q['b1']['x']),'tile height',abs(q['a1']['y']-q['a2']['y']),flush=True)
 def tap(x,s):
  box=x.locator('#board3d').bounding_box();q=json.loads(x.locator('#board3d').get_attribute('data-squares'))[s]
  x.touchscreen.tap(box['x']+q['x'],box['y']+q['y'])
 def count(x,n):x.wait_for_function(f"document.querySelectorAll('#moves span').length==={n}",timeout=30000)
 for i,move in enumerate(moves):
  x=pages[i%2];other=pages[(i+1)%2]
  count(x,i);before=x.locator('#board3d').bounding_box();busy=x.locator('#board3d').get_attribute('data-animating')=='true'
  t=time.monotonic();tap(x,move[:2]);x.wait_for_function(f"document.querySelector('#board [data-square={move[:2]}]').classList.contains('selected')",timeout=8000)
  after=x.locator('#board3d').bounding_box()
  shift=max(abs(before[k]-after[k]) for k in ('x','y','width','height'));assert shift<=1,(i,move,before,after)
  tap(x,move[2:]);count(x,i+1);count(other,i+1)
  ms=round((time.monotonic()-t)*1000)
  results.append({'ply':i+1,'move':move,'orientation':i%2,'busy_start':busy,'shift':shift,'ui_ms':ms})
  print('PASS',i+1,move,'busy',busy,'shift',shift,'ms',ms,flush=True)
  if i in (20,21,28,30,32,34):
   x.screenshot(path=str(out/f'capture-{i+1}.png'))
  if i==18:
   # swap camera angles mid-match; mode remains locked.
   for x in pages:x.locator('#cameraToggle').click()
 # End real local game, verify no duplicate primary controls and final clock label.
 (out/'results.json').write_text(json.dumps({'moves':results,'logs':[x.evaluate('window.qa') for x in pages],'page_errors':errors},indent=2))
 assert len(results)==38 and not errors
 print('PASS 38 first selections; maximum stage shift',max(x['shift'] for x in results),'active starts',sum(x['busy_start'] for x in results),flush=True)
 z.on('dialog',lambda d:d.accept());z.locator('#matchToggle').click();z.locator('#resign').click()
 for i,x in enumerate(pages):
  x.locator('#result').wait_for(timeout=20000); assert x.locator('#turnText').inner_text()=='Parti bitti'
  assert x.locator('#again').is_hidden() and x.locator('#rematch').is_visible()
  x.screenshot(path=str(out/f'result-{i}.png'),full_page=True)
  x.locator('#review').click();x.locator('#reviewPanel').wait_for();assert x.locator('#reviewText').inner_text()
  with x.expect_download() as dl:x.locator('#pgnExport').click()
  assert Path(dl.value.path()).stat().st_size>100
 print('PASS result, single rematch CTA, match review and PGN',flush=True)
 b.close()
