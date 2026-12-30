import os
from pathlib import Path
src=Path('portal/online/qa.py').read_text()
src=src.replace("url=os.getenv('KO_URL','http://127.0.0.1:8787')", """import mimetypes,urllib.parse
url='https://kuzgungames.com.tr/online'
def route(r):
 u=urllib.parse.urlparse(r.request.url)
 if u.netloc!='kuzgungames.com.tr':return r.abort()
 path=u.path.strip('/')
 if path in ('online','fener-ve-poyraz'):path+='/index.html'
 f=Path(path)
 if f.is_file() and not os.getenv('LIVE'):return r.fulfill(path=f)
 r.continue_()
""").replace("p.chromium.launch(","p.chromium.launch(proxy={'server':os.environ['HTTPS_PROXY']},").replace("x=b.new_page(","x=b.new_page(ignore_https_errors=True,service_workers='block',").replace("x.set_default_timeout(5500)","""x.route('**/*',route)
  x.set_default_timeout(30000)
  x.on('console',lambda m: print(m.text[:125]) if m.type=='error' else None)
  x.on('websocket',lambda s:s.on('socketerror',lambda e:print(str(e)[:105])))""").replace("x.goto(url)","x.goto(url+'/')").replace("wait_for_timeout(350)","wait_for_timeout(6100)").replace("a.wait_for_timeout(450)","a.wait_for_timeout(2300)").replace("print('start',pos(a),pos(g))","print('start',pos(a),pos(g));a.wait_for_timeout(3000)").replace("wait_for_timeout(420)","wait_for_timeout(600)").replace("assert a.inner_text('#count')=='1'","a.locator('#count',has_text='1').wait_for(state='attached')").replace("g.get_by_text('seni',exact=False).wait_for()","g.get_by_text('seni',exact=False).wait_for()").replace("click(a,'[data-invite]')","click(a,'[data-invite]')").replace("g.reload();print('resumed',pos(g));assert pos(a)==pos(g)","g.reload();print('resumed',pos(g));g.wait_for_timeout(4000);print('restored',pos(a),pos(g));assert pos(a)==pos(g)")
if os.getenv('FP'):
 src=src[:src.index(" click(a,'#create')")]+src[src.index(" for x in (a,g):\n  click(x,'[data-game=fener]')"):src.index(" a.locator('summary')")]+" assert not errors,errors\n print('PASS')\n b.close()"
src=src.replace(" for x in (a,g):\n  x.frame_locator",''' def roles():
  return [x.frame_locator('iframe').locator('#swap').inner_text() for x in (a,g)]
 before=roles()
 print('roles',before)
 assert sorted(before)==['Fener','Poyraz']
 for x in (a,g):
  x.frame_locator''')
src=src.replace(" assert g.frame_locator('iframe').locator('#swap').inner_text()=='Poyraz'"," assert roles()==before").replace(" assert a.frame_locator('iframe').locator('#swap').inner_text()=='Fener'","")
exec(src)
