from playwright.sync_api import sync_playwright
import os,subprocess,time
srv=subprocess.Popen(['node','server.mjs'])
try:
 time.sleep(.4)
 with sync_playwright() as p:
  b=p.chromium.launch(executable_path=os.environ.get('CHROMIUM_BIN',os.path.abspath('chromium-bin')),args=['--no-sandbox','--disable-gpu','--disable-dev-shm-usage','--no-proxy-server'])
  a=b.new_page(viewport={'width':390,'height':760});z=b.new_page(viewport={'width':1100,'height':850},reduced_motion='reduce')
  errors=[]
  for pg,tag in [(a,'mobile'),(z,'desktop')]:
   pg.add_init_script("""window.soundStarts=0;window.decoded=0;window.animations=0;const st=AudioBufferSourceNode.prototype.start;AudioBufferSourceNode.prototype.start=function(...a){window.soundStarts++;return st.apply(this,a)};const decode=AudioContext.prototype.decodeAudioData;AudioContext.prototype.decodeAudioData=function(...a){return decode.apply(this,a).then(b=>{window.decoded++;return b})};const anim=Element.prototype.animate;Element.prototype.animate=function(...a){window.animations++;return anim.apply(this,a)};""")
   pg.on('pageerror',lambda e:errors.append(str(e)));pg.goto('http://127.0.0.1:8080');pg.locator('#modeClassic').click();pg.evaluate('document.fonts.ready')
   assert pg.locator('.scene-hero').is_visible();pg.locator('#tab-compete').click();assert pg.locator('#ranked').is_visible()
   pg.screenshot(path=f'v3-menu-{tag}.png')
   pg.locator('#tab-compete').click();pg.locator('#ranked').click();pg.locator('#acceptRank').click();pg.wait_for_function('window.decoded===4')
  a.wait_for_timeout(3000);assert a.locator('#playing').is_visible() and z.locator('#playing').is_visible()
  for pg,tag in [(a,'mobile'),(z,'desktop')]:
   assert pg.locator('.scene-hero').is_hidden();pg.screenshot(path=f'v3-play-{tag}.png')
   assert pg.evaluate('document.documentElement.scrollWidth===innerWidth')
  for pg,f,t in [(a,'f2','f3'),(z,'e7','e5'),(a,'g2','g4'),(z,'d8','h4')]:
   pg.locator('[data-square='+f+']').click();pg.locator('[data-square='+t+']').click();pg.wait_for_timeout(1300)
  a.locator('#result').wait_for();z.locator('#result').wait_for()
  assert a.locator('[data-square=e1]').get_attribute('aria-label').startswith('Şah tehdidi')
  for pg,tag in [(a,'mobile'),(z,'desktop')]:
   pg.evaluate('scrollTo(0,0)');pg.screenshot(path=f'v3-result-{tag}.png')
   now=pg.evaluate('window.soundStarts');assert now==4,(tag,now);pg.wait_for_timeout(1900);assert pg.evaluate('window.soundStarts')==now
   pg.locator('#review').click();pg.locator('#prevReview').click();assert pg.evaluate('window.soundStarts')==now
  assert a.evaluate('window.animations')==4 and z.evaluate('window.animations')==0
  a.locator('#soundToggle').click();assert a.locator('#soundToggle').get_attribute('aria-pressed')=='false';a.locator('#resultHome').click();a.locator('#tab-learn').click();a.locator('#lesson').click();a.locator('[data-square=e2]').click();a.locator('[data-square=e4]').click();assert a.evaluate('window.soundStarts')==4
  assert not errors,errors
  print('Six screenshots; 4 decoded recordings per context; 4 moves=4 sounds, no poll/review repeats; reduced motion, check ARIA and mute PASS')
  b.close()
finally:srv.terminate()
