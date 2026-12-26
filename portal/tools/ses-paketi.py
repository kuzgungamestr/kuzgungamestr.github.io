#!/usr/bin/env python3
"""Gercek kayitlardan oyun ses paketi yapar. Ses uretmez; yalniz kaydi keser, karistirir, duzeyini ayarlar.
Anlatimi: portal/SES-REHBERI.md. Gerekenler: python3 -m pip install numpy scipy soundfile (ffmpeg varsa kullanilir, sart degil)

  ara "regex"           CC0 listelerinde ara
  olc DOSYA|ADRES|k1    kaydi olc: vuruslar nerede, ne kadar yuksek (paket:kutu/para gibi site ici ses de olur)
  yap TARIF.json        paketi uret (portal/tools/sesler/cikti icine, siteye dokunmaz)
  bagla TARIF.json      yalniz bu oyunun paketini siteye koy: mp3, ses.js, SOURCES.md
"""
import sys,os,re,io,json,subprocess,shutil,tempfile,urllib.request,urllib.parse
import numpy as np
from scipy import signal
from scipy.ndimage import minimum_filter1d
try: import soundfile as sf
except ImportError: sf=None
SR=44100
KOK=os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)),'../..'))
IND=os.path.join(tempfile.gettempdir(),'kuzgun-kayitlar')
CIK=os.path.join(KOK,'portal/tools/sesler/cikti')
FF=shutil.which('ffmpeg')
SAHA='https://raw.githubusercontent.com/RezAIT00/rezsfx/main/packs/field/'
FOLEY='https://raw.githubusercontent.com/Robj1925/free-sfx-library/main/'
IZIN=('CC0','CC0 1.0','PD')

# ---------- dosya ----------
def indir(url):
    if not url.startswith('https://'): sys.exit('Yalniz https adresi: '+url)
    os.makedirs(IND,exist_ok=True); ad=re.sub(r'[^\w.-]+','_',urllib.parse.unquote(url.split('://',1)[1]))[-150:]; y=os.path.join(IND,ad)
    if not os.path.exists(y):
        with urllib.request.urlopen(urllib.request.Request(urllib.parse.quote(url,safe=':/%?=&#'),headers={'User-Agent':'ses-paketi'}),timeout=50) as r: b=r.read()
        open(y+'.p','wb').write(b); os.replace(y+'.p',y)
    return y
def coz(yol):
    """dosyayi stereo 44100 dizi olarak oku: soundfile, olmazsa ffmpeg"""
    x=None
    if sf:
        try: x,sr=sf.read(yol,always_2d=True,dtype='float64')
        except Exception: x=None
    if x is None:
        if not FF: sys.exit('Okunamadi: '+yol+' (soundfile ya da ffmpeg gerekli)')
        b=subprocess.run([FF,'-v','error','-i',yol,'-f','f32le','-ac','2','-ar',str(SR),'-'],capture_output=True,check=True).stdout; x,sr=np.frombuffer(b,'<f4').reshape(-1,2).astype(float),SR
    if sr!=SR: g=np.gcd(sr,SR); x=signal.resample_poly(x,SR//g,sr//g,axis=0)
    return np.repeat(x,2,1) if x.shape[1]==1 else x[:,:2].copy()
def paketler():
    s=open(KOK+'/portal/oyun/ses.js',encoding='utf8').read(); return s,json.loads(re.search(r'/\*PAKET\*/(.*?)/\*PAKET\*/',s,re.S)[1])
def profiller(): s=open(KOK+'/portal/audio-profiles.js',encoding='utf8').read(); return json.loads(s[s.index('({')+1:s.rindex(')')])
_oku={}
def kaynak(k,kayitlar=None):
    """'paket:kutu/para#1' (ses.js), 'profil:tavla/roll#2' (audio-profiles.js), tarifteki kayit adi, dosya ya da adres"""
    if k in _oku: return _oku[k].copy()
    m=re.match(r'(paket|profil):([\w-]+)/(\w+)(?:#(\d+))?$',k)
    if m:
        t,a,o,n=m[1],m[2],m[3],int(m[4] or 1)-1
        if t=='paket': p=paketler()[1][a]; dosya,ilk,l=p['dosya'],p['ilk'],p['olay'][o]
        else: p=profiller()[a]; dosya,ilk,l=p['effects'],p['first'],p['events'][o]
        l=l if isinstance(l[0],list) else [l]; x=coz(KOK+dosya); b,d=l[n]; x=x[int((b+ilksesi(x)-ilk)*SR):][:int((d+.02)*SR)]
    else:
        r=(kayitlar or {}).get(k)
        if r: x=coz(indir(r['indir']) if r.get('indir') else os.path.join(KOK,r['dosya']))
        else: x=coz(indir(k) if k.startswith('https://') else k)
    _oku[k]=x; return x.copy()

# ---------- olcu ----------
db=lambda v:20*np.log10(max(float(v),1e-9))
def ilksesi(x): n=int(SR*.3); i=int(np.argmax(np.abs(x[:n,0])>=.04)); return i/SR
def olaylar(m,esik=-26,bos=.12):
    n=int(SR*.005); k=len(m)//n; e=np.sqrt((m[:k*n].reshape(k,n)**2).mean(1)); on=e>e.max()*10**(esik/20); o=[];i=0;b=int(bos/.005)
    while i<k:
        if not on[i]: i+=1; continue
        j=s=i
        while j<k and j-s<b:
            if on[j]: s=j
            j+=1
        o.append((i*.005,(s-i+1)*.005,db(np.abs(m[i*n:(s+2)*n]).max()))); i=j
    return o
_k=(([1.53512485958697,-2.69169619938640,1.19839281085285],[1,-1.69065929318241,.73248077421585]),([1,-2,1],[1,-1.99004745483398,.99007225036621]))
def gur(y,ms=200):
    """kulagin duydugu yukseklik (en gur 200 ms, LUFS gibi)"""
    for c in _k: y=signal.lfilter(*c,y,axis=0)
    e=(y**2).sum(1); n=int(SR*ms/1000); e=np.pad(e,(0,max(0,n-len(e)))); return -.691+10*np.log10(max(signal.fftconvolve(e,np.ones(n)/n,'valid').max(),1e-12))

# ---------- isleme ----------
def suz(y,tur,f): return signal.sosfilt(signal.butter(2,f,tur,fs=SR,output='sos'),y,axis=0)
def katman(k,kayitlar):
    x=kaynak(k['kayit'],kayitlar); a=k.get('bas',0); d=k.get('sure',len(x)/SR-a); y=x[int(a*SR):int((a+d)*SR)]
    if len(y)<200: sys.exit(f"{k['kayit']}: bu aralikta ses yok (bas {a}, kayit {len(x)/SR:.2f} s)")
    y=y-y.mean(0)
    if k.get('kalinkes'): y=suz(y,'high',k['kalinkes'])
    if k.get('incekes'): y=suz(y,'low',k['incekes'])
    st=k.get('perde',0)
    if st:
        r=2**(st/12); y=signal.sosfiltfilt(signal.butter(6,.92/r,'low',output='sos'),y,axis=0) if r>1 else y
        p=np.arange(int(len(y)/r))*r; y=np.stack([np.interp(p,np.arange(len(y)),y[:,c]) for c in (0,1)],1)
    y=y/max(np.abs(y).max(),1e-9)*10**(k.get('db',0)/20)
    fi,fo=int(max(k.get('giris',0),.7)*SR/1000),min(len(y),int(k.get('cikis',40)*SR/1000)); y[:fi]*=np.linspace(0,1,len(y[:fi]))[:,None]; y[-fo:]*=(np.cos(np.linspace(0,np.pi,fo))[:,None]+1)/2
    return y
def tavan(y,lim=10**(-1.8/20)):
    p=np.abs(y).max(1)
    if p.max()<=lim: return y
    n=int(.003*SR); g=minimum_filter1d(np.minimum(1,lim/np.maximum(p,1e-9)),2*n+1); w=np.hanning(2*n+1); return y*np.convolve(np.pad(g,n,mode='edge'),w/w.sum(),'valid')[:,None]
def karistir(kats,duzey,enuzun,kayitlar):
    ps=[(int(k.get('gecik',0)*SR),katman(k,kayitlar)) for k in kats]; b=np.zeros((max(a+len(y) for a,y in ps),2))
    for a,y in ps: b[a:a+len(y)]+=y
    b=suz(b,'high',45)
    if enuzun and len(b)>enuzun*SR: b=b[:int(enuzun*SR)]; f=int(enuzun*.3*SR); b[-f:]*=((np.cos(np.linspace(0,np.pi,f))+1)/2)[:,None]
    for _ in range(3): b=tavan(b*10**((duzey-gur(b))/20))
    p=np.abs(b).max(1); son=np.where(p>max(p.max()*10**(-55/20),5e-4))[0][-1]; b=b[:son+int(.005*SR)]; f=min(len(b),int(.02*SR)); b[-f:]*=np.linspace(1,0,f)[:,None]; return b
def dongu(k,sure,duzey,kayitlar):
    """surekli ses: sonu basina karisir, kesik duyulmaz. Kaydin sure'den en az 0,3 s uzun olmasi gerekir"""
    y=katman({**k,'giris':0,'cikis':1},kayitlar); L=int(sure*SR); f=len(y)-L
    if f<SR*.3: sys.exit('Dongu icin kayit kisa: sure en az 0,3 s kucuk olmali')
    r=np.linspace(0,np.pi/2,f)[:,None]; y=np.vstack([y[:f]*np.sin(r)+y[L:]*np.cos(r),y[f:L]]); return y*10**((duzey-gur(y))/20)
def oku_tarif(yol):
    t=json.load(open(yol,encoding='utf8'))
    for a,r in t.get('kayitlar',{}).items():
        if r.get('lisans') not in IZIN or not r.get('sayfa','').startswith('https://') or not r.get('ad'): sys.exit(f"{a}: ad, sayfa (https) ve lisans (CC0 ya da PD) yazilmali")
    if 'dokun' not in t['olaylar']: t['olaylar']={'dokun':{'duzey':-25,'cesit':[[{'kayit':'paket:kutu/dokun#%d'%i}] for i in (1,2,3)]},**t['olaylar']}
    return t
def yap(yol):
    t=oku_tarif(yol); kay=t.get('kayitlar',{}); parca=[np.zeros((int(.05*SR),2))]; n=len(parca[0]); olay={};dg={}
    print('== '+t['ad'])
    for o,v in t['olaylar'].items():
        olay[o]=[]
        for kats in v['cesit']:
            y=karistir(kats,v['duzey'],v.get('enuzun'),kay); olay[o].append([round(n/SR,4),round(len(y)/SR,3)]); bos=np.zeros((int(.07*SR),2)); parca+=[y,bos]; n+=len(y)+len(bos)
            print(f"  {o:12s} {len(y)/SR:5.2f} s  duzey {gur(y):6.1f}  tepe {db(np.abs(y).max()):5.1f}"+('  UYARI: hedefe ulasmadi, ses cok sivri' if abs(gur(y)-v['duzey'])>1.5 else ''))
    for o,v in t.get('donguler',{}).items():
        y=dongu(v['kayit'],v['sure'],v['duzey'],kay); u=int(.05*SR); dg[o]=[round((n+u)/SR,4),round(len(y)/SR,5)]; y=np.vstack([y[-u:],y,y[:u],np.zeros((int(.07*SR),2))]); parca.append(y); n+=len(y); print(f"  {o:12s} dongu {v['sure']} s")
    os.makedirs(CIK,exist_ok=True); x=np.vstack(parca); m=f"{CIK}/{t['ad']}.mp3"
    if FF: subprocess.run([FF,'-v','error','-y','-f','f32le','-ar',str(SR),'-ac','2','-i','-','-c:a','libmp3lame','-q:a','6','-map_metadata','-1',m],input=x.astype('<f4').tobytes(),check=True)
    elif sf and 'MP3' in sf.available_formats(): sf.write(m,x,SR,format='MP3')
    else: sys.exit('mp3 yazilamadi: python3 -m pip install -U soundfile')
    y=coz(m); ilk=round(ilksesi(y),4); p={'dosya':f"/portal/oyun/ses/{t['ad']}-v{t.get('surum',1)}.mp3",'ilk':ilk,'olay':olay,**({'dongu':dg} if dg else {})}
    json.dump(p,open(f"{CIK}/{t['ad']}.json",'w')); print(f'  {m}  {os.path.getsize(m)//1024} KB, {len(x)/SR:.1f} s, ilk ses {ilk}')
    if not .03<ilk<.12: sys.exit('Ilk ses beklenen yerde degil')
    return t,p,m
def kaynakca(t):
    s=set()
    for v in list(t['olaylar'].values())+[{'cesit':[[v['kayit']]]} for v in t.get('donguler',{}).values()]:
        for kats in v['cesit']:
            for k in kats:
                r=t.get('kayitlar',{}).get(k['kayit']); q=re.match(r'(paket|profil):([\w-]+)/',k['kayit'])
                s.add(f"- {r['ad']}, {r['sayfa']}" if r else f"- Sitenin kendi kaydi: {k['kayit'].split('#')[0]} (kaynagi bu dosyadaki {q[2]} listesinde)")
    return '\n'.join(sorted(s))
def bagla(yol):
    t,p,m=yap(yol)
    if t.get('ornek'): sys.exit('Bu dosya ornektir, siteye baglanmaz.')
    s,eski=paketler(); yeni={**{k:v for k,v in eski.items() if k!='kuzgo'},t['ad']:p,'kuzgo':eski['kuzgo']}
    if t['ad']=='kuzgo' or any(yeni[k]!=v for k,v in eski.items() if k!=t['ad']): sys.exit('Baska paket degisirdi, durdum.')
    shutil.copy(m,KOK+p['dosya']); j=json.dumps(yeni,separators=(',',':'),ensure_ascii=False); s=re.sub(r'/\*PAKET\*/.*?/\*PAKET\*/',lambda _:'/*PAKET*/'+j+'/*PAKET*/',s,flags=re.S); open(KOK+'/portal/oyun/ses.js','w',encoding='utf8').write(s)
    y=KOK+'/portal/audio/SOURCES.md'; q=open(y,encoding='utf8').read(); b='## '+t['baslik']; blok=b+'\n'+kaynakca(t)+'\n\n'
    q=re.sub(re.escape(b)+r'\n.*?(?=\n## |\Z)',lambda _:blok.rstrip('\n')+'\n',q,flags=re.S) if b+'\n' in q else q.replace('## Müzikler',blok+'## Müzikler',1); open(y,'w',encoding='utf8').write(q)
    print('Baglandi: ses.js, '+p['dosya']+', SOURCES.md. Simdi sayfandaki ses.js?v= sayisini bir artir ve testleri calistir.')
def ara(r):
    n=0
    for x in json.load(open(indir(SAHA+'index.json'),encoding='utf8'))['sounds']:
        if re.search(r,x['title']+' '+' '.join(x['tags']),re.I): n+=1; print(f"{x['title']} ({x['creator']}) {x['durationMs']/1000:.1f} s\n   sayfa {x['sourceUrl']}\n   indir {SAHA+x['file']}")
        if n>=40: break
    n=0
    for l in open(indir(FOLEY+'CATALOG.csv'),encoding='utf8'):
        d=l.split(',')[0]
        if '/lavender-cc0-sounds/' in d and re.search(r,d.split('/lavender-cc0-sounds/')[1],re.I): n+=1; print(f"{d.split('/lavender-cc0-sounds/')[1]}\n   indir {FOLEY+urllib.parse.quote(d)}")
        if n>=40: break
def olc(k):
    x=kaynak(k); m=x.mean(1); print(f'{len(x)/SR:.2f} s, tepe {db(np.abs(x).max()):.1f} dB, yukseklik {gur(x):.1f}')
    z=np.array_split(m,min(60,max(1,len(m)//200))); print('sekil '+''.join(str(max(0,min(9,int((db(np.abs(v).max())-db(np.abs(m).max())+54)/6)))) for v in z))
    if np.mean(np.abs(m)>.98*np.abs(m).max())>.002: print('UYARI: kayit patlamis olabilir')
    s=np.sort([np.sqrt((v**2).mean()) for v in np.array_split(m,max(4,len(m)//2205))]); print(f'dip gurultu tepeden {db(np.abs(m).max())-db(s[max(0,len(s)//10)]):.0f} dB asagida (30 ve ustu iyi)')
    for a,d,t in olaylar(m)[:40]: print(f'  vurus: bas {a:.3f}  sure {d:.3f}  tepe {t:.1f}')
if __name__=='__main__':
    if len(sys.argv)<3 or sys.argv[1] not in ('ara','olc','yap','bagla'): sys.exit(__doc__)
    {'ara':ara,'olc':olc,'yap':yap,'bagla':bagla}[sys.argv[1]](sys.argv[2])
