from playwright.sync_api import sync_playwright
from pathlib import Path
import os,json,time
root=Path(__file__).resolve().parent
exe=(root.parent/'fener-fix-20261229/browser-bin/chromium').resolve()
url='http://127.0.0.1:8954/'
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=str(exe),args=['--no-sandbox','--disable-dev-shm-usage','--disable-zygote','--disable-gpu-sandbox','--disable-webgl'],env={**os.environ,'LD_LIBRARY_PATH':str(exe.parent),'XDG_CACHE_HOME':str(exe.parent/'cache')})
 errors=[]
 def page(query=''):
  x=b.new_page(viewport={'width':390,'height':760},is_mobile=True,has_touch=True,color_scheme='dark',device_scale_factor=1)
  x.on('pageerror',lambda e:errors.append(str(e)))
  def route(r):
   if r.request.url.startswith('https://account-fixture.supabase.co/'):return r.fulfill(response=r.fetch(url=r.request.url.replace('https://account-fixture.supabase.co/',url)))
   if r.request.url.startswith(url) or r.request.url.startswith('blob:'):return r.continue_()
   return r.abort()
  x.route('**/*',route);x.goto(url+query);x.locator('#modeClassic').click();x.locator('#tab-compete').click()
  return x
 for provider in ['none','google']:
  q=page('?provider='+provider);q.locator('#ranked').click();q.locator('#rankCode').click();q.locator('#accountDialog').wait_for()
  assert q.locator('#accountPrivacy').is_visible()
  assert q.locator('#accountForm').is_hidden()
  assert q.locator('#accountGoogle').is_visible()==(provider=='google')
  assert 'privacy.html' in q.locator('#accountPrivacy').get_attribute('href')
  q.close()
 print('PASS privacy link before login; Google-only and provider-disabled screens do not display email signup',flush=True)
 # Exercise production callback URLs locally, never send a Google request.
 for suffix,expected in [('?provider=google&error=server_error&error_code=unexpected_failure&error_description=PRIVATE_SENTINEL','tamamlanamadı'),('?provider=google#error=access_denied&error_description=PRIVATE_SENTINEL','iptal edildi')]:
  q=b.new_page(viewport={'width':390,'height':760})
  q.add_init_script("sessionStorage.setItem('kzg-chess-login-intent','{\"intent\":{\"action\":\"rank\"}}')")
  q.route('**/*',lambda r:r.continue_() if r.request.url.startswith(url) else r.abort())
  q.goto(url+suffix);q.locator('#accountDialog').wait_for(timeout=15000)
  assert expected in q.locator('#accountFeedback').inner_text()
  assert 'PRIVATE_SENTINEL' not in q.locator('body').inner_text() and 'PRIVATE_SENTINEL' not in q.url
  assert 'provider=google' in q.url and 'error=' not in q.url
  assert q.evaluate("sessionStorage.getItem('kzg-chess-login-intent')") is None
  assert q.locator('#accountGoogle').is_enabled()
  q.locator('#accountClose').click();q.locator('#modeClassic').click();q.locator('#tab-compete').click();q.locator('#ranked').click();q.locator('#rankBot').click();q.locator('#playing').wait_for()
  q.close()
 print('PASS local OAuth error callbacks: query and fragment sanitized; retry dialog; stale intent removed; guest bot available',flush=True)
 a=page();a.locator('#ranked').click();a.locator('#rankSearchDialog').wait_for();assert a.locator('#rankBot').is_visible() and a.locator('#testGate').is_hidden()
 a.locator('#rankBot').click();a.locator('#playing').wait_for();assert 'PUANSIZ' in a.locator('#modeLabel').inner_text()
 a.locator('#home').click();a.locator('#tab-compete').click()
 def login(x,which):
  x.locator('#ranked').click();x.locator('#rankCode').click();x.locator('#accountDialog').wait_for();x.locator('#accountEmail').fill('qa-'+which+'@example.invalid');x.locator('#accountPassword').fill('fixture-password');x.screenshot(path=str(root/'evidence'/('account-login-'+which+'.png')),mask=[x.locator('#accountEmail'),x.locator('#accountPassword')]);x.locator('#accountSubmit').click();x.locator('#consent').wait_for(timeout=15000);x.locator('#acceptRank').click();x.wait_for_function("document.querySelector('#rankSearchDialog').open || !document.querySelector('#playing').hidden")
 login(a,'a');a.get_by_role('heading',name='Gerçek rakip aranıyor').wait_for();a.screenshot(path=str(root/'evidence'/'account-search.png'))
 z=page();login(z,'b');a.locator('#playing').wait_for(timeout=20000);z.locator('#playing').wait_for(timeout=20000)
 for i,m in enumerate(['f2f3','e7e5','g2g4','d8h4']):
  x=[a,z][i%2]
  for sq in [m[:2],m[2:]]:x.locator('#board [data-square='+sq+']').click()
  for v in [a,z]:v.wait_for_function(f"document.querySelectorAll('#moves span').length==={i+1}",timeout=15000)
 for x in [a,z]:x.locator('#result').wait_for(timeout=15000)
 assert not errors,errors
 print('PASS Chromium mobile fixture: guest no-code unranked bot; account sign-in UI via real bundled SDK and mocked auth; two account-bound clients, four moves, mate, no JS errors',flush=True)
 # Reload one independent browser; sign-in persists within session. Server profile not browser fake data.
 a.locator('#resultHome').click();a.reload();a.locator('#modeClassic').click();a.locator('#tab-compete').click()
 a.locator('#accountLogout').wait_for(timeout=15000);assert a.locator('#accountOpen').is_hidden();a.locator('#accountLogout').click();a.locator('#accountOpen').wait_for();assert a.locator('#accountLogout').is_hidden()
 print('PASS reload and account logout; zero page errors',errors,flush=True);b.close()
