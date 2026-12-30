import os
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.getenv('CHROME'),args=['--no-sandbox'])
 a=b.new_page()
 a.add_init_script("""window.opens=0;const Native=WebSocket;window.WebSocket=class extends Native{constructor(...args){super(...args);opens++;this.addEventListener('message',e=>{if(window.drop)e.stopImmediatePropagation()})}}""")
 a.goto('http://127.0.0.1:8953/online/')
 a.click('#create')
 code=a.inner_text('.code')
 a.evaluate('window.drop=true')
 a.wait_for_timeout(15500)
 a.evaluate('window.drop=false')
 a.wait_for_timeout(15000)
 print(a.evaluate('opens'),a.inner_text('#quality'),a.inner_text('#status'),a.inner_text('.code')==code)
 assert a.evaluate('opens')>=2 and a.inner_text('.code')==code and a.inner_text("#status")=="Bağlı"
