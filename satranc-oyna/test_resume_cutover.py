from pathlib import Path
from playwright.sync_api import sync_playwright
import os,json,mimetypes,datetime
from zoneinfo import ZoneInfo
from urllib.parse import urlparse
root=Path(__file__).resolve().parent
old=Path(os.environ.get('REFERENCE_DIR',str(root.parent/'KZG-Satranc-V11.1/aksam-reference'))).resolve()
base=Path(os.environ.get('BASELINE_DIR',str(root.parent/'KZG-Satranc-V11.1/public'))).resolve()
new=Path(os.environ.get('CANDIDATE_DIR',str(root/'public'))).resolve()
exe=Path(os.environ.get('CHROMIUM_BIN',str(root.parent/'fener-fix-20261229/browser-bin/chromium'))).resolve()
bin=exe.parent
origin='http://127.0.0.1:8949'
entry='/satranc-aksam-masasi/'
mode={'version':'old','home':'before'}
errors=[]
def dispatch(route):
 u=urlparse(route.request.url)
 if u.scheme=='blob':return route.continue_()
 if u.scheme+'://'+u.netloc!=origin:return route.abort()
 path=u.path
 if path in ['/', '/en/']:
  script=(root/('home-resume-before.js' if mode['home']=='before' else 'home-resume-proposed.js')).read_text()
  html='<!doctype html><meta charset=utf-8><a id="resumeDesk" hidden href="'+entry+'#devam"><small id="deskDetail"></small> '+('Resume game' if path=='/en/' else 'Maça devam et')+'</a><div id="sideStreet"></div><script>const $=id=>document.getElementById(id); const english='+str(path=='/en/').lower()+"; const games=[{id:'satranc'}],href=()=>'/satranc-aksam-masasi/';"+script+';refreshDesk();</script>'
  return route.fulfill(body=html,content_type='text/html; charset=utf-8')
 if path=='/api':return route.fulfill(status=200,body='{"rows":[],"rankedControls":["10+0"]}',content_type='application/json')
 if path.startswith('/portal/'):f=old/path.lstrip('/')
 elif path.startswith(entry):f={'old':old,'baseline':base,'pilot':new}[mode['version']]/(path[len(entry):] or 'index.html')
 else:return route.fulfill(status=404,body='Not found')
 if not f.is_file():return route.fulfill(status=404,body='Not found')
 ct=mimetypes.guess_type(str(f))[0] or 'application/octet-stream'
 if f.suffix in ('.mjs','.js'):ct='text/javascript; charset=utf-8'
 if f.suffix=='.wasm':ct='application/wasm'
 return route.fulfill(body=f.read_bytes(),content_type=ct)
def move(page,m):
 for sq in [m[:2],m[2:4]]:page.locator(f'#board [data-square="{sq}"]').click()
def count(page,n):page.wait_for_function(f"document.querySelectorAll('#moves span').length==={n}",timeout=15000)
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=str(exe),args=['--no-sandbox','--no-zygote','--disable-gpu-sandbox','--disable-webgl','--no-proxy-server'],env={**os.environ,'LD_LIBRARY_PATH':str(bin),'XDG_CACHE_HOME':str(bin/'cache')})
 x=b.new_page(viewport={'width':390,'height':760},is_mobile=True,has_touch=True,color_scheme='dark',device_scale_factor=1)
 x.on('pageerror',lambda e:errors.append(str(e)))
 x.route('**/*',dispatch);x.goto(origin+entry)
 # Complete an actual legacy tutorial and a daily puzzle, without injecting saved state.
 x.locator('#lesson').click();move(x,'e2e4')
 x.wait_for_function("JSON.parse(localStorage.getItem('aksam-school-v1')||'[]').includes(0)",timeout=10000)
 x.locator('#home').click();x.locator('#daily').click()
 idx=(datetime.datetime.now(ZoneInfo('Europe/Istanbul')).date()-datetime.date(1970,1,1)).days
 rows=json.loads((base/'puzzles.json').read_text());a=sorted([r for r in rows if r['theme']=='mateIn1'],key=lambda r:r['rating']);stage=a[idx%len(a)]
 x.wait_for_function("document.querySelector('#modeLabel').textContent.includes('GÜNÜN ÜÇLÜSÜ')")
 move(x,stage['moves'][1])
 x.wait_for_function("Object.values(JSON.parse(localStorage.getItem('aksam-puzzles-v1')||'{}')).some(x=>x.mastered)",timeout=10000)
 progress_old=x.evaluate("JSON.parse(localStorage.getItem('aksam-puzzles-v1'))")
 x.locator('#home').click()
 x.locator('#duel').click();move(x,'e2e4');count(x,1);move(x,'e7e5');count(x,2)
 legacy=x.evaluate("JSON.parse(localStorage.getItem('kg.aksam.local.v1'))")
 assert legacy['moves']==['e4','e5'],legacy
 # Original homepage resume works and restores same position.
 x.goto(origin+'/');assert x.locator('#resumeDesk').is_visible();x.locator('#resumeDesk').click();count(x,2)
 assert 'Beyaz' in x.locator('#turnText').inner_text()
 x.goto(origin+'/en/');assert x.locator('#resumeDesk').is_visible()
 legacy=x.evaluate("JSON.parse(localStorage.getItem('kg.aksam.local.v1'))");assert legacy['moves']==['e4','e5']
 # Baseline unified site serves old canonical route but does not auto resume #devam.
 mode['version']='baseline';x.locator('#resumeDesk').click()
 x.locator('#menu').wait_for();assert x.locator('#playing').is_hidden();print('BASELINE confirmed: #devam lands on mode menu; legacy record still saved',flush=True)
 # Post-fix old link is equivalent to clicking Continue; actual old position, side, education and new record continuity.
 mode['version']='pilot';mode['home']='proposed';x.goto(origin+'/');assert x.locator('#resumeDesk').is_visible();x.locator('#resumeDesk').click()
 x.locator('#playing').wait_for();count(x,2)
 assert x.locator('#board [data-square=e4]').get_attribute('aria-label')=='e4 Beyaz Piyon'
 assert x.locator('#board [data-square=e5]').get_attribute('aria-label')=='e5 Siyah Piyon'
 assert 'Beyaz' in x.locator('#turnText').inner_text()
 assert x.evaluate("JSON.parse(localStorage.getItem('kuzgun-chess-school-v3')).includes(0)")
 migrated=x.evaluate("JSON.parse(localStorage.getItem('kuzgun-chess-puzzles-v5'))");assert any(v.get('mastered') for v in migrated.values())
 move(x,'g1f3');count(x,3)
 newer=x.evaluate("JSON.parse(localStorage.getItem('kuzgun-chess-unified-desk-v1'))")
 assert newer['moves'][-1]=={'from':'g1','to':'f3'}
 assert x.evaluate("JSON.parse(localStorage.getItem('kg.aksam.local.v1'))")==legacy,(x.evaluate("JSON.parse(localStorage.getItem('kg.aksam.local.v1'))"),legacy)
 assert x.evaluate("JSON.parse(localStorage.getItem('aksam-puzzles-v1'))")==progress_old
 x.goto(origin+'/en/');assert x.locator('#resumeDesk').is_visible();assert 'g1–f3' in x.locator('#deskDetail').inner_text();x.locator('#resumeDesk').click();count(x,3)
 assert 'Siyah' in x.locator('#turnText').inner_text()
 # Legacy bookmark same path, no divergent old move.
 x.locator('#home').click();x.goto(origin+entry+'#devam');count(x,3)
 assert x.evaluate('location.hash')==''
 # End a local match in unified and confirm the old save does not reappear on home.
 x.locator('#home').click();x.locator('#duel').click()
 for i,m in enumerate(['f2f3','e7e5','g2g4','d8h4']):move(x,m);count(x,i+1)
 x.locator('#result').wait_for();assert x.locator('#resultTitle').inner_text()=='Siyah kazandı!'
 x.goto(origin+'/');assert x.locator('#resumeDesk').is_hidden()
 x.goto(origin+entry+'#devam');x.locator('#menu').wait_for();assert 'bulunamadı' in x.locator('#menuNote').inner_text()
 assert not errors,errors
 print('PASS legacy tutorial and puzzle + 2-ply old save; original TR/EN links; new #devam exact same position, third legal move, EN/home and bookmark resume 3 plies, completed new match hides stale old save. Legacy records untouched; zero page errors.',flush=True)
 b.close()
