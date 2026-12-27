from screen import *
p.set_viewport_size({'width':390,'height':760})
p.goto(url);p.wait_for_timeout(330)
p.set_default_timeout(2000)
cdp=p.context.new_cdp_session(p)
def touch(action,*points):cdp.send('Input.dispatchTouchEvent',{'type':'touch'+action,'touchPoints':list(points)})
def key(a,i=1):
 r=p.locator('[data-a='+a+']').first.bounding_box()
 return {'id':i,'x':r['x']+r['width']/2,'y':r['y']+r['height']/2}
def has(n):assert p.locator('.down').count()==n
assert p.evaluate("""()=>['canvas','#pad button','#info'].map(x=>document.querySelector(x).dispatchEvent(new MouseEvent('contextmenu',{bubbles:true,cancelable:true})))""")==[False,False,True]
for d in ['right','left']:
 touch('Start',key(d));p.wait_for_timeout(5020);has(1);touch('Move',dict(id=1,x=180,y=330));touch('End');has(0)
print('PASS 5s right and left, slide out, release, context scope')
p.tap('#swap');touch('Start',key('right'),key('jump',2),key('wind',3));has(3);touch('Cancel');has(0)
p.tap('#overview');assert p.get_attribute('#overview','aria-pressed')=='true'
touch('Start',key('left'));has(1);assert p.get_attribute('#overview','aria-pressed')=='false'
p.evaluate("window.dispatchEvent(new Event('orientationchange'))");has(0);touch('End')
p.tap('#pause');p.tap('#change');touch('Start',key('right'),key('wind',2));has(2)
p.evaluate("window.dispatchEvent(new Event('blur'))");has(0);touch('End')
p.tap('#sound');assert p.evaluate('!Ses.acik')
print('PASS three fingers, cancel, overview, orientation event, two players, blur, mute')
