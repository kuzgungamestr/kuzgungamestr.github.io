import json,os,re,datetime
from pathlib import Path
from zoneinfo import ZoneInfo
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parent;out=root/'evidence';out.mkdir(exist_ok=True)
bin=Path(os.environ.get('CHROMIUM_BIN',str(root.parent/'fener-fix-20261229/browser-bin/chromium'))).resolve().parent
exe=os.environ.get('CHROMIUM_BIN',str(bin/'chromium'))
results=[]
def go(page,url='http://127.0.0.1:8943/'):
 page.goto(url)
def clickmove(page,m,three=False):
 for s in (m[:2],m[2:4]):
  if three:
   b=page.locator('#board3d'); b.scroll_into_view_if_needed();q=json.loads(b.get_attribute('data-squares'))[s];r=b.bounding_box();page.touchscreen.tap(r['x']+q['x'],r['y']+q['y'])
  else:page.locator(f'#board [data-square="{s}"]').click()
 if len(m)>4:page.locator(f'#promotion [data-prom="{m[4]}"]').click()
def count(page,n):
 page.wait_for_function(f"document.querySelectorAll('#moves span').length === {n}",timeout=30000)
def pagefor(b,w,h,touch=True):
 x=b.new_page(viewport={'width':w,'height':h},has_touch=touch,is_mobile=touch,device_scale_factor=1,color_scheme='dark',accept_downloads=True)
 errors=[];x.on('pageerror',lambda e:errors.append(str(e)))
 x.route('**/*',lambda r:r.continue_() if r.request.url.startswith('http://127.0.0.1:8943/') or r.request.url.startswith('blob:') else r.abort())
 return x,errors
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=exe,args=['--no-sandbox','--disable-dev-shm-usage','--no-zygote','--disable-gpu-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'],env={**os.environ,'LD_LIBRARY_PATH':str(bin),'XDG_CACHE_HOME':str(bin/'cache')},headless=True)
 # 390px local 2D: legal moves from both sides, undo, orientation, restart, mat, PGN.
 x,err=pagefor(b,390,760);go(x)
 x.locator('#modeClassic').click();x.screenshot(path=str(out/'unified-mobile-menu.png'),full_page=True)
 x.locator('#duel').click();clickmove(x,'e2e4');count(x,1);clickmove(x,'e7e5');count(x,2)
 x.locator('#undoMove').click();count(x,1)
 x.locator('#flipBoard').click();assert x.locator('#board [data-square]').first.get_attribute('data-square')=='h1'
 x.reload();x.locator('#modeClassic').click();x.locator('#continueGame').click();count(x,1);assert x.locator('#board [data-square]').first.get_attribute('data-square')=='h1';clickmove(x,'e7e5');count(x,2)
 x.locator('#home').click();x.locator('#duel').click()
 for i,m in enumerate(['f2f3','e7e5','g2g4','d8h4']):clickmove(x,m);count(x,i+1)
 x.locator('#result').wait_for();assert x.locator('#resultTitle').inner_text()=='Siyah kazandı!'
 x.screenshot(path=str(out/'unified-mobile-result.png'),full_page=True)
 with x.expect_download() as dl:x.locator('#pgnExport').click()
 assert 'Qh4#' in Path(dl.value.path()).read_text()
 x.locator('#resultHome').click();assert x.locator('#continueGame').is_hidden()
 assert not err,err;results.append({'2d_duel':'pass','moves':7,'undo':True,'resume':True,'mat':True,'pgn':True});print(results[-1],flush=True)
 # Real daily challenge: one correct, one skip, one assisted.
 x.locator('#tab-learn').click();x.locator('#daily').click();x.wait_for_function("document.querySelector('#modeLabel').textContent.includes('1/3')",timeout=10000)
 day=datetime.datetime.now(ZoneInfo('Europe/Istanbul')).date();index=(day-datetime.date(1970,1,1)).days
 rows=json.loads((root/'public/puzzles.json').read_text());stages=[]
 for i,theme in enumerate(['mateIn1','fork','mateIn2']):
  a=sorted([r for r in rows if r['theme']==theme],key=lambda r:(r['rating'],str(r['id'])));stages.append(a[(index+7*i)%len(a)])
 # Puzzle positions replay source opening half move; test from actual row.
 def solve(stage):
  for j in range(1,len(stage['moves']),2):
   clickmove(x,stage['moves'][j])
   if j+1<len(stage['moves']):x.wait_for_function(f"document.querySelectorAll('#moves span').length >= {j+2}",timeout=5000)
  x.wait_for_function("document.querySelector('#puzzleNext').textContent.includes('Devam')||document.querySelector('#puzzleNext').textContent.includes('Sonuçlar')",timeout=10000)
 solve(stages[0]);x.locator('#puzzleNext').click();assert '2/3' in x.locator('#modeLabel').inner_text();x.locator('#puzzleNext').click();assert '3/3' in x.locator('#modeLabel').inner_text();x.locator('#puzzleHint').click();solve(stages[2]);x.locator('#puzzleNext').click();x.locator('#result').wait_for()
 assert '1 / 3' in x.locator('#resultDetail').inner_text(),x.locator('#resultDetail').inner_text()
 assert x.locator('#pgnExport').is_hidden();x.screenshot(path=str(out/'unified-daily-result.png'),full_page=True)
 assert not err,err;results.append({'daily':'pass','correct':1,'skipped':1,'assisted':1,'score':1});print(results[-1],flush=True)
 # Black-side practice real Stockfish, undo, local resume.
 x.locator('#resultHome').click();x.locator('#tab-play').click();x.locator('#practice').click();x.locator('#botSide').select_option('b');x.locator('[data-skill="0"]').click();count(x,1);assert 'Siyah' in x.locator('#self').inner_text()
 clickmove(x,'e7e5');count(x,2);x.wait_for_function("document.querySelectorAll('#moves span').length>=3",timeout=30000)
 x.locator('#undoMove').click();count(x,1);assert x.locator('#undoMove').is_disabled()
 assert not err,err;results.append({'black_bot':'pass','bot_replies':2,'undo':True});print(results[-1],flush=True)
 x.close()
 # 3D local two-player, actual same-device capture/mat, no online.
 y,err=pagefor(b,667,375);go(y);y.locator('#quickView3d').click();y.locator('#board3d canvas').wait_for(timeout=30000);y.locator('#duel').click()
 assert y.locator('#modeClassic').is_hidden()
 for i,m in enumerate(['e2e4','d7d5','e4d5']):clickmove(y,m,True);count(y,i+1)
 y.evaluate('window.scrollTo(0,0)');box=y.locator('#board3d').bounding_box();assert box['y']>=0 and box['y']+box['height']<=376,box
 y.screenshot(path=str(out/'unified-3d-landscape.png'),timeout=60000)
 y.locator('#undoMove').click();count(y,2);y.locator('#flipBoard').click();assert not err,err
 results.append({'3d_duel':'pass','moves':3,'undo':True,'all_board_visible':True,'errors':err});print(results[-1],flush=True);y.close()
 # 2nd separate browser context for real private online match, local API only.
 a,ae=pagefor(b,390,760);z,ze=pagefor(b,1100,850,False)
 for page in (a,z):go(page);page.locator('#modeClassic').click()
 a.locator('#onlineCard summary').click();z.locator('#onlineCard summary').click();a.locator('#create').click();a.locator('#roomCode').wait_for();code=a.locator('#roomCode').inner_text().split(': ')[1]
 z.locator('#invite').fill(code);z.locator('#join').click();z.locator('#playing').wait_for();a.wait_for_function("document.querySelector('#roomInfo').hidden")
 for i,m in enumerate(['f2f3','e7e5','g2g4','d8h4']):
  clickmove([a,z][i%2],m);count(a,i+1);count(z,i+1)
 for page in (a,z):page.locator('#result').wait_for();assert page.locator('#localActions').is_hidden()
 assert not ae+ze,ae+ze
 results.append({'online_local':'pass','moves':4,'two_contexts':True,'local_undo_hidden':True});print(results[-1],flush=True)
 b.close()
(out/'unified-tests.json').write_text(json.dumps(results,indent=2))
