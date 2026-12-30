"""Adayı tek HTML'e taşır. Portal ölçümü ve ortak müzik pakete dahil değildir."""
import re,base64,sys
from pathlib import Path
here=Path(__file__).resolve().parent
def file(p):
 p=p.split('?')[0];return here/('..'+p if p.startswith('/') else p)
def data(p,mime='image/webp'):
 return 'data:'+mime+';base64,'+base64.b64encode(file(p).read_bytes()).decode()
s=file('index.html').read_text()
s=re.sub('<link rel="stylesheet" href="([^"]+)">',lambda m:'<style>'+file(m[1]).read_text()+'</style>',s)
s=re.sub('<link [^>]*>','',s)
s=re.sub('<script src="/portal/audio-profiles[^<]+</script><script>.+?</script><script src="/portal/game-audio[^<]+</script>','',s)
def inline(m):
 p=m[1]
 if p.startswith('/portal/') and not ('ses.js' in p or 'hazir.js' in p):return ''
 src=file(p).read_text()
 if 'ses.js' in p:
  for n in ['kuzgo','football']:
   q='/portal/oyun/ses/'+n+'-v1.mp3';src=src.replace(q,data(q,'audio/mpeg'))
  src=src.replace('button[data-ses],a[data-ses]','button[data-ses],a[data-ses],button[data-sound-toggle]')
 if p.startswith('mac.js'):
  src=src.replace("$('online').onclick=()=>onlineMenu()", "$('online').onclick=()=>Tayfa.open()")
 return '<script>'+src+'</script>'
s=re.sub('<script[^>]*?src="([^"]+)"[^\\n]*?</script>',inline,s)
s=s.replace('href="/"','href="https://kuzgungames.com.tr/"').replace('href="klasik.html"','href="https://kuzgungames.com.tr/iki-kisilik-futbol/klasik.html"').replace('href="/en/', 'href="https://kuzgungames.com.tr/en/')
s=s.replace("location.origin+location.pathname);","'https://kuzgungames.com.tr/iki-kisilik-futbol/');")
s=s.replace('src="head\'+kit.face+\'.webp"', 'src="\'+faces[kit.face]+\'"').replace("'head'+$('face').value+'.webp'","faces[$('face').value]")
for i in '01':
 q="state.players.find(x=>x.id===state.ids["+i+"]).face"
 s=s.replace("head'+"+q+"+'.webp","'+faces["+q+"]+'")
s=s.replace("const Tayfa=", "const faces=['head0.webp','head1.webp'];const Tayfa=")
s=s.replace('<button data-music-toggle>Müzik</button><label>Müzik seviyesi<input type="range" min="0" max="100" data-music-volume></label>', '')
s=s.replace('id="online">Online','id="online">Tayfa')
for a in ['ankara.webp','head0.webp','head1.webp','volley.webp','/img/kuzgo.webp']:s=s.replace(a,data(a))
s=s.replace('<title>', '<title>Özel aday • ')
assert 'const Tayfa=' in s and 'src="/portal/' not in s
Path(sys.argv[1]).write_text(s)
