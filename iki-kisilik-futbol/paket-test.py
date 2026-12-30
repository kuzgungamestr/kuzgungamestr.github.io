from playwright.sync_api import sync_playwright
from pathlib import Path
import os,sys
pw=sync_playwright().start()
b=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM'),args=['--no-sandbox','--disable-gpu'])
url=Path(sys.argv[1]).resolve().as_uri()
for w,h in [(390,760),(320,640),(430,932),(740,390),(1366,768),(1920,1080)]:
 p=b.new_page(viewport=dict(width=w,height=h),has_touch=True,reduced_motion='reduce',color_scheme='dark')
 p.set_default_timeout(5000)
 err=[]
 p.on('pageerror',lambda ex:err.append(str(ex)[:120]))
 p.goto(url)
 p.wait_for_timeout(900)
 print(w,err,p.locator('#online').inner_text())
 p.click('#online');p.fill('#nick','Kaptan')
 p.locator('summary').first.click();p.select_option('#face','1');p.select_option('#shirt','2')
 p.click('[data-act=local]');p.select_option('#rule','penalty');p.click('[data-act=start]');p.wait_for_timeout(250);p.tap('[data-key=jump]')
 assert p.locator('#tayfa').evaluate('e=>e.scrollWidth<=e.clientWidth')
 assert p.locator('[data-key]').evaluate_all('els=>els.every(e=>e.offsetWidth>=44&&e.offsetHeight>=44)')
 assert not err,err
 p.close()
print('6/6 PASS')
b.close()
