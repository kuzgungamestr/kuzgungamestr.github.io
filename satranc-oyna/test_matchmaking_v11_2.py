from playwright.sync_api import sync_playwright
from pathlib import Path
import os,json
root=Path(__file__).resolve().parent;out=root/'evidence';out.mkdir(exist_ok=True)
exe=Path(os.environ.get('CHROMIUM_BIN',str(root.parent/'fener-fix-20261229/browser-bin/chromium'))).resolve();bin=exe.parent
url='http://127.0.0.1:8943/'
def create(b):
 x=b.new_page(viewport={'width':390,'height':760},is_mobile=True,has_touch=True,color_scheme='dark',device_scale_factor=1)
 err=[];x.on('pageerror',lambda e:err.append(str(e)))
 x.route('**/*',lambda r:r.continue_() if r.request.url.startswith(url) or r.request.url.startswith('blob:') else r.abort())
 x.goto(url);x.locator('#modeClassic').click();x.locator('#tab-compete').click()
 return x,err
def rank(x,new=True):
 x.locator('#ranked').click()
 if new:x.locator('#consent').wait_for();x.locator('#acceptRank').click()
 x.locator('#rankSearchDialog').wait_for()
def count(x,n):x.wait_for_function(f"document.querySelectorAll('#moves span').length==={n}",timeout=20000)
def move(x,m):
 for sq in [m[:2],m[2:]]:x.locator(f'#board [data-square={sq}]').click()
rows=[]
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=str(exe),args=['--no-sandbox','--disable-dev-shm-usage','--no-zygote','--disable-gpu-sandbox','--disable-webgl'],env={**os.environ,'LD_LIBRARY_PATH':str(bin),'XDG_CACHE_HOME':str(bin/'cache')})
 x,err=create(b);rank(x)
 x.get_by_role('heading',name='Gerçek rakip aranıyor').wait_for();assert x.locator('#rankSearchSpinner').is_visible()
 x.wait_for_function("document.querySelector('#rankSearchElapsed').textContent.includes('2 sn')",timeout=15000)
 x.screenshot(path=str(out/'matchmaking-search.png'))
 x.get_by_role('heading',name='Henüz rakip bulunamadı').wait_for(timeout=40000);assert x.locator('#rankBot').is_visible();x.screenshot(path=str(out/'matchmaking-empty.png'))
 x.locator('#rankBot').click();x.locator('#playing').wait_for();assert 'PUANSIZ' in x.locator('#modeLabel').inner_text() and x.locator('#matchActions').is_hidden()
 x.locator('#home').click();x.locator('#tab-compete').click();rank(x,False);x.locator('#rankCancel').click();x.locator('#rankSearchDialog').wait_for(state='hidden')
 assert 'iptal edildi' in x.locator('#menuNote').inner_text();assert not err,err
 rows.append({'real_wait_timeout':'PASS','elapsed':20,'local_bot_unranked':'PASS','manual_cancel':'PASS','errors':err});print(rows[-1],flush=True)
 # Two genuine independent local clients join the same timed ranked pool; no bots.
 y,ye=create(b);rank(x,False);rank(y,True)
 x.locator('#playing').wait_for();y.locator('#playing').wait_for()
 assert x.locator('#rankSearchDialog').is_hidden() and y.locator('#rankSearchDialog').is_hidden()
 # Matching ordering: x queued first, white.
 for i,m in enumerate(['f2f3','e7e5','g2g4','d8h4']):move([x,y][i%2],m);count(x,i+1);count(y,i+1)
 for z in [x,y]:z.locator('#result').wait_for()
 assert 'Elo' in x.locator('#resultDetail').inner_text() or 'Elo' in y.locator('#resultDetail').inner_text()
 assert not err+ye,err+ye
 rows.append({'two_context_ranked':'PASS','real_local_match':True,'moves':4,'result':[x.locator('#resultTitle').inner_text(),y.locator('#resultTitle').inner_text()],'errors':err+ye});print(rows[-1],flush=True)
 x.close();y.close()
 # Remote-only gate UI synthetic sandbox. No real remote endpoint or real code.
 z=b.new_page(viewport={'width':390,'height':760},is_mobile=True,has_touch=True,color_scheme='dark');remoteErr=[];z.on('pageerror',lambda e:remoteErr.append(str(e)))
 html=(root/'public/index.html').read_text().replace('<meta name="robots"','<meta name="kuzgun-test-api" content="'+url+'mock-api"><meta name="robots"',1)
 requests=[]
 def route(r):
  if r.request.url==url:return r.fulfill(body=html,content_type='text/html')
  if r.request.url==url+'mock-api':
   data=json.loads(r.request.post_data or '{}');requests.append(data.get('action'))
   return r.fulfill(status=403,content_type='application/json',body='{"error":"Test kodu geçersiz, süre veya istek hakkı doldu"}')
  if r.request.url.startswith(url) or r.request.url.startswith('blob:'):return r.continue_()
  return r.abort()
 z.route('**/*',route);z.goto(url);z.locator('#modeClassic').click();z.locator('#tab-compete').click();z.locator('#ranked').click()
 z.get_by_role('heading',name='Online bağlantı gerekli').wait_for();assert z.locator('#rankCode').is_visible() and z.locator('#rankBot').is_visible();assert not requests
 z.screenshot(path=str(out/'matchmaking-code-needed.png'))
 z.locator('#rankCode').click();z.locator('#testGateCode').fill('a'*48);z.locator('#testGateSave').click();z.wait_for_function("document.querySelector('#menuNote').textContent.includes('doldu')")
 z.locator('#ranked').click();z.get_by_role('heading',name='Online bağlantı gerekli').wait_for();z.locator('#rankBot').click();z.locator('#playing').wait_for()
 assert 'PUANSIZ' in z.locator('#modeLabel').inner_text();assert requests==['leaderboard'],requests;assert not remoteErr,remoteErr
 rows.append({'gate_missing_or_expired':'PASS','explicit_gate_and_bot_prompt':True,'fake_remote_requests':requests,'no_actual_remote_network':True});print(rows[-1],flush=True);b.close()
(out/'matchmaking-v11-2.json').write_text(json.dumps(rows,indent=2))
