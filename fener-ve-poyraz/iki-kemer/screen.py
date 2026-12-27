import os
from playwright.sync_api import sync_playwright
pw=sync_playwright().start()
b=pw.chromium.launch(executable_path=os.getenv('CHROME'),args=['--no-sandbox'])
p=b.new_page(viewport={'width':1366,'height':768},has_touch=True)
p.on('pageerror',lambda e:print('ERROR',str(e)[:100]))
url=os.getenv('URL','http://127.0.0.1:8000/fener-ve-poyraz/iki-kemer/')
if __name__=='__main__':
 p.goto(url);p.wait_for_timeout(450);p.screenshot(path='/tmp/full.png')
 p.set_viewport_size({'width':390,'height':760});p.wait_for_timeout(350);p.screenshot(path='/tmp/mob.png')
