from playwright.sync_api import sync_playwright
import os,json,time
from pathlib import Path
out=Path(os.environ['QA_DIR']);exe=os.environ['CHROMIUM_BIN']
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=exe,args=['--no-sandbox','--no-zygote','--disable-gpu-sandbox','--disable-dev-shm-usage','--no-proxy-server','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
 a=b.new_page(viewport={'width':390,'height':850},has_touch=True,is_mobile=True,device_scale_factor=1,accept_downloads=True);z=b.new_page(viewport={'width':1120,'height':880},accept_downloads=True);errs=[];audio=[]
 a.add_init_script("""window.soundStarts=[];const old=AudioBufferSourceNode.prototype.start;AudioBufferSourceNode.prototype.start=function(...a){window.soundStarts.push(this.buffer?.duration);return old.apply(this,a)}""")
 for x in [a,z]:x.on('pageerror',lambda e:errs.append(str(e)));x.goto('http://127.0.0.1:8943')
 a.on('response',lambda r:audio.append((r.url.rsplit('/',1)[-1],r.status)) if '/audio/' in r.url else None)
 z.locator('#modeClassic').click();a.locator('#quickView3d').click();a.wait_for_function("document.querySelector('#board3d').dataset.squares",timeout=30000)
 a.screenshot(path=str(out/'mode-menu-3d.png'),full_page=True,timeout=60000);z.screenshot(path=str(out/'mode-menu-2d.png'),full_page=True,timeout=60000)
 a.locator('#onlineCard summary').click();z.locator('#onlineCard summary').click();a.locator('#create').click();a.locator('#roomCode').wait_for();code=a.locator('#roomCode').inner_text().split(': ')[1];z.locator('#invite').fill(code);z.locator('#join').click();z.locator('#playing').wait_for();a.wait_for_function("document.querySelector('#roomInfo').hidden")
 a.locator('#board3d').scroll_into_view_if_needed();a.screenshot(path=str(out/'mat-mobile-board.png'),timeout=60000);z.screenshot(path=str(out/'mat-desktop-board.png'),timeout=60000)
 a.evaluate("""()=>{window.trace=[];const b=document.querySelector('#board3d');new MutationObserver(()=>{if(b.dataset.cinematic==='true'){let r=b.getBoundingClientRect();window.trace.push({kind:'cinematic',y:r.y,view:document.body.dataset.view})}}).observe(b,{attributes:true,attributeFilter:['data-cinematic']});}""")
 def tap(x,s):
  if x==z:x.locator(f'#board [data-square={s}]').click();return
  q=json.loads(x.locator('#board3d').get_attribute('data-squares'))[s];box=x.locator('#board3d').bounding_box();x.touchscreen.tap(box['x']+q['x'],box['y']+q['y'])
 def count(x,n):x.wait_for_function(f"document.querySelectorAll('#moves span').length==={n}",timeout=25000)
 layout=[]
 for i,move in enumerate('e2e4 e7e5 d1h5 b8c6 f1c4 g8f6 h5f7'.split()):
  x=[a,z][i%2];count(x,i);before=a.locator('#board3d').bounding_box();tap(x,move[:2]);x.wait_for_function(f"document.querySelector('#board [data-square={move[:2]}]').classList.contains('selected')",timeout=10000);tap(x,move[2:]);count(x,i+1)
  if i==6:
   # Observe the real final capture before waiting on the other client.
   try:
    a.wait_for_function("document.querySelector('#board3d').dataset.cinematic==='true'",timeout=3500)
    a.screenshot(path=str(out/'mat-live-cinematic.png'))
   except Exception:pass
  count([z,a][i%2],i+1);after=a.locator('#board3d').bounding_box();layout.append({'move':move,'before':before,'after':after})
 for i,x in enumerate([a,z]):
  x.locator('#result').wait_for(timeout=25000);assert x.locator('#turnText').inner_text()=='Parti bitti';assert not x.locator('#whiteclock').evaluate("(n)=>n.classList.contains('active')");assert x.locator('#again').is_hidden() and x.locator('#rematch').is_visible()
  x.screenshot(path=str(out/f'mat-result-{i}.png'),full_page=True,timeout=60000)
  x.locator('#review').click();x.locator('#reviewPanel').wait_for();assert x.locator('#reviewText').inner_text()
  with x.expect_download() as dl:x.locator('#pgnExport').click()
  assert Path(dl.value.path()).stat().st_size>100
 outcome={'titles':[x.locator('#resultTitle').inner_text() for x in [a,z]],'errors':errs,'layout':layout,'cinematic':a.evaluate('window.trace'),'audio_requests':audio,'decoded_starts':a.evaluate('window.soundStarts')}
 assert not errs,errs
 assert outcome['titles']==['Kazandın!','Rakibin kazandı'],outcome
 assert any(x[0]=='arena_clash_1.mp3' and x[1]==200 for x in audio),audio
 assert outcome['cinematic'],outcome
 (out/'final.json').write_text(json.dumps(outcome,indent=2));print(json.dumps(outcome,ensure_ascii=False));b.close()
