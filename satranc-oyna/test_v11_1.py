import os,json,datetime,re
from pathlib import Path
from zoneinfo import ZoneInfo
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parent;out=root/'evidence';out.mkdir(exist_ok=True)
bin=Path(os.environ.get('CHROMIUM_BIN',str(root.parent/'fener-fix-20261229/browser-bin/chromium'))).resolve().parent
exe=os.environ.get('CHROMIUM_BIN',str(bin/'chromium'))
def launch(p,webgl):
 args=['--no-sandbox','--disable-dev-shm-usage','--no-zygote','--disable-gpu-sandbox','--no-proxy-server']+(['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'] if webgl else ['--disable-webgl'])
 return p.chromium.launch(executable_path=exe,args=args,env={**os.environ,'LD_LIBRARY_PATH':str(bin),'XDG_CACHE_HOME':str(bin/'cache')})
def page(b,w,h):
 x=b.new_page(viewport={'width':w,'height':h},is_mobile=True,has_touch=True,color_scheme='dark',device_scale_factor=1)
 err=[];x.on('pageerror',lambda e:err.append(str(e)))
 return x,err
url='http://127.0.0.1:8943/'
def count(x,n):x.wait_for_function(f"document.querySelectorAll('#moves span').length==={n}",timeout=30000)
def move(x,m,three=False):
 for sq in (m[:2],m[2:4]):
  if three:
   bd=x.locator('#board3d');bd.scroll_into_view_if_needed();q=json.loads(bd.get_attribute('data-squares'))[sq];r=bd.bounding_box();x.touchscreen.tap(r['x']+q['x'],r['y']+q['y'])
  else:x.locator(f'#board [data-square={sq}]').click()
results=[]
with sync_playwright() as p:
 b=launch(p,False);x,err=page(b,320,568)
 day=datetime.datetime.now(ZoneInfo('Europe/Istanbul')).strftime('%Y-%m-%d')
 old={'0039T':{'attempts':2,'missed':1,'solved':1,'mastered':True,'last':1}}
 # One prior V10 record at a later timestamp should remain unmastered; a legacy-only record must import.
 old['00O3h']={'attempts':2,'missed':1,'solved':1,'mastered':True,'last':1}
 newer={'00O3h':{'attempts':3,'missed':2,'solved':1,'mastered':False,'last':2}}
 seed={'aksam-school-v1':[0,1,2],'kuzgun-chess-school-v3':[0,4],'aksam-puzzles-v1':old,'kuzgun-chess-puzzles-v5':newer,'aksam-display-v1':{'theme':'night','drag':False,'shape':True},'aksam-sound-v1':'off','kg.masa.usta.'+day:3,'kuzgun-chess-daily-v1:'+day:1}
 x.add_init_script("""if(!sessionStorage.getItem('seeded')){sessionStorage.setItem('seeded','1');const v="""+json.dumps(seed)+""";for(const [key,value] of Object.entries(v))localStorage.setItem(key,key==='aksam-sound-v1'?value:JSON.stringify(value))}""")
 x.route('**/*',lambda r:r.continue_() if r.request.url.startswith(url) or r.request.url.startswith('blob:') else r.abort())
 x.goto(url);x.locator('#modeClassic').click();x.locator('#tab-learn').click()
 assert '4 / 15' in x.locator('#schoolStat').inner_text()
 assert '1 / 300' in x.locator('#puzzleStat').inner_text()
 assert '3/3' in x.locator('#dailyStat').inner_text()
 assert x.locator('body').get_attribute('data-board-theme')=='night' and 'kapalı' in x.locator('#soundToggle').inner_text()
 # Compare exact source records; merge old copy only, do not overwrite existing data.
 observed=x.evaluate("JSON.parse(localStorage.getItem('kuzgun-chess-puzzles-v5'))")
 assert observed['0039T']['mastered'] and not observed['00O3h']['mastered'] and observed['00O3h']['attempts']==3
 assert x.evaluate("JSON.parse(localStorage.getItem('aksam-puzzles-v1'))")==old
 assert x.evaluate("JSON.parse(localStorage.getItem('aksam-school-v1'))")==[0,1,2]
 x.reload();x.locator('#modeClassic').click();x.locator('#tab-learn').click();assert '1 / 300' in x.locator('#puzzleStat').inner_text()
 assert x.evaluate("JSON.parse(localStorage.getItem('kuzgun-chess-puzzles-v5'))")==observed
 results.append({'migration':'PASS','lesson_union':4,'puzzle_merge':1,'newer_mastery_preserved':True,'legacy_unchanged':True,'preferences':True,'daily_best':3})
 print(results[-1],flush=True)
 x.locator('#tab-play').click();x.locator('#duel').click()
 for i,m in enumerate(['f2f3','e7e5','g2g4','d8h4']):move(x,m);count(x,i+1)
 x.locator('#result').wait_for();x.locator('#review').click();x.locator('#reviewSide').select_option('b');assert x.locator('#reviewSide').is_visible()
 x.locator('#reviewCoach').click();x.wait_for_function("document.querySelector('#reviewProgress').textContent.includes('hamlen incelendi')",timeout=40000)
 assert '2/2' in x.locator('#reviewProgress').inner_text(),x.locator('#reviewProgress').inner_text()
 x.screenshot(path=str(out/'v11-1-duel-review.png'),full_page=True)
 assert not err,err;results.append({'both_sides_review':'PASS','black_plies':2,'320_width':320});print(results[-1],flush=True);x.close()
 # Local simulated transport only: route a synthetic 403 gate response and a successful leaderboard response; no real code or endpoint accessed.
 y,err=page(b,390,760);html=(root/'public/index.html').read_text().replace('<meta name="robots"','<meta name="kuzgun-test-api" content="'+url+'mock-api"><meta name="robots"',1)
 mock={'ok':False,'count':0}
 def route(r):
  if r.request.url==url:return r.fulfill(body=html,content_type='text/html')
  if r.request.url==url+'mock-api':mock['count']+=1;return r.fulfill(status=200 if mock['ok'] else 403,content_type='application/json',body=json.dumps({'rows':[]} if mock['ok'] else {'error':'Test kodu geçersiz, süre veya istek hakkı doldu'}))
  if r.request.url.startswith(url) or r.request.url.startswith('blob:'):return r.continue_()
  return r.abort()
 y.route('**/*',route);y.goto(url);y.locator('#modeClassic').click();y.locator('#onlineCard summary').click();assert 'kod gerekli' in y.locator('#gatePlay').inner_text();assert mock['count']==0
 y.locator('#testGateCode').fill('a'*48);y.locator('#testGateSave').click();y.wait_for_function("document.querySelector('#menuNote').textContent.includes('doldu')");assert 'kod gerekli' in y.locator('#gatePlay').inner_text()
 mock['ok']=True;y.locator('#testGateCode').fill('b'*48);y.locator('#testGateSave').click();y.wait_for_function("document.querySelector('#gatePlay').textContent.includes('doğrulandı')")
 assert not err,err;results.append({'remote_gate_ui':'PASS','actual_remote_access':'NOT TESTED','mock_requests':mock['count']});print(results[-1],flush=True);y.close();b.close()
 # Actual renderer, short landscape, same-device capture/skip; verify local resume preserves renderer and moves.
 b=launch(p,True);z,err=page(b,667,375);z.route('**/*',lambda r:r.continue_() if r.request.url.startswith(url) or r.request.url.startswith('blob:') else r.abort())
 z.goto(url);z.locator('#quickView3d').click();z.locator('#board3d canvas').wait_for(timeout=30000);z.locator('#duel').click()
 for i,m in enumerate(['e2e4','d7d5','e4d5']):move(z,m,True);count(z,i+1)
 skip=z.locator('#battleSkip:not([hidden])');skip.click(timeout=8000)
 z.wait_for_function("document.querySelector('#board3d').dataset.cinematic==='false'",timeout=10000)
 count(z,3);z.evaluate('window.scrollTo(0,0)');r=z.locator('#board3d').bounding_box();assert r['y']>=0 and r['y']+r['height']<=376
 z.locator('#flipBoard').click();z.reload();z.locator('#modeClassic').click();z.locator('#continueGame').click();count(z,3);z.locator('#board3d canvas').wait_for(timeout=30000)
 assert z.locator('#modeClassic').is_hidden();z.locator('#undoMove').click();count(z,2);assert not err,err
 results.append({'3d_capture_skip':'PASS','local_resume_3d':'PASS','three_legal_moves':True,'undo':True,'errors':err});print(results[-1],flush=True);b.close()
(out/'v11-1-tests.json').write_text(json.dumps(results,indent=2,ensure_ascii=False))
