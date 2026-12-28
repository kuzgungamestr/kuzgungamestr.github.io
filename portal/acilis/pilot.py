"""Mahalle Maçı üzerinde geçici entegrasyon. Kaynak oyun dosyalarına yazmaz."""
from pathlib import Path
ROOT = Path(__file__).resolve().parents[2]
GAME = ROOT / 'iki-kisilik-futbol'
def replace(s, old, new):
    if s.count(old)!=1:
        raise ValueError('Sürüm değişti, uyarlamayı kontrol et: '+old)
    return s.replace(old,new)
def pilot():
    page=(GAME/'index.html').read_text()
    screen=Path(__file__).with_name('mac.html').read_text()
    page=replace(page,'<main id="app"',screen+'<main inert aria-busy="true" id="app"')
    page=page.replace('saha.js?v=42','saha.js?v=kg1').replace('mac.js?v=42','mac.js?v=kg1')
    scene=replace((GAME/'saha.js').read_text(),'return {draw,event,reset()', 'return {images:[bg,...heads,bird],draw,event,reset()')
    js=(GAME/'mac.js').read_text()
    boot="prefs();music(false);requestAnimationFrame(frame);if(location.hash==='#kupa')start('cup');"
    js=replace(js,boot,"""window.KuzgunAcilis({
 app, images:[...A.images,...app.querySelectorAll('img')],
 start:()=>{"""+boot+"""}
});""")
    js=replace(js,"window.addEventListener('keydown',e=>{","window.addEventListener('keydown',e=>{if(app.hasAttribute('inert'))return;")
    return {'index.html':page,'mac.js':js,'saha.js':scene}
if __name__=='__main__':
    import difflib
    for file,content in pilot().items():
        path='iki-kisilik-futbol/'+file
        print(''.join(difflib.unified_diff((GAME/file).read_text().splitlines(True),content.splitlines(True),'a/'+path,'b/'+path)),end='')
