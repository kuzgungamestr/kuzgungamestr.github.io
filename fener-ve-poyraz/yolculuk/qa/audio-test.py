from screen import *
p.add_init_script("""window.plays=[];let play=AudioBufferSourceNode.prototype.start;AudioBufferSourceNode.prototype.start=function(...a){plays.push([performance.now(),a[1],a[2],this.buffer?.duration]);return play.apply(this,a)}""")
p.goto(url);p.wait_for_timeout(550)
assert not p.evaluate('plays.length')
p.keyboard.press('q');p.wait_for_timeout(350);p.keyboard.down('e');p.wait_for_timeout(1860);p.keyboard.up('e')
data=p.evaluate('plays');print(data,flush=True)
wind=[j for j in data if 7.4<j[1]<8.9]
assert len(wind)>=3 and len(set(j[1] for j in wind))>=2
assert all(j[2]<.4 for j in wind)
p.click('#sound');n=p.evaluate('plays.length');p.keyboard.down('e');p.wait_for_timeout(850);p.keyboard.up('e')
assert p.evaluate('plays.length')==n
print('PASS mute, no autoplay, repeated wind, sample duration')
