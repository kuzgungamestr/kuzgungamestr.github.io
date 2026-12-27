import json,base64,subprocess,numpy as np
from scipy.signal import butter,sosfilt,resample_poly
from pathlib import Path as P
a,b,c=P('../fx.js').read_text().split('/*PAKET*/')
bank=json.loads(b); bank={k:bank[k] for k in ['fener','kuzgo']}
rate=44100
def wav(file):return np.frombuffer(subprocess.check_output(['ffmpeg','-v','error','-i',file,'-f','f32le','-ar','44100','-ac','2','-']),np.float32).reshape(-1,2).copy()
x=wav('src.mp3')
def part(t,d):return x[round(t*rate):round((t+d)*rate)].copy()
def db(v):return round(20*np.log10(max(v,1e-8)),2)
def rms(x):return np.mean(x*x)**.5
def trim(x,hz):
 y=sosfilt(butter(3,hz,fs=rate,btype='bandpass',output='sos'),x,axis=0)
 return y/rms(y)
# A close reed gust, with the soft air tail from a second take.
for i,(t,d) in enumerate(bank['fener']['olay']['ufle']):
 old=part(t,d);n=int(.362*rate)
 body=trim(resample_poly(old,5,6,axis=0)[:n],[145,2500])
 low=trim(resample_poly(part([8.14,8.76,7.52][i],.43),5,4,axis=0)[:n],[90,750])
 env=np.interp(np.arange(n)/rate,[0,.018,.067,.125,.24,.36],[0,.44,1,.78,.28,0])[:,None]
 y=(body*.56+low*.67)*env
 y*=min(10**(-28/20)/rms(y),.61/abs(y).max())
 print(i,'ufle old/new RMS dBFS',db(rms(old)),db(rms(y)),'peak',db(abs(y).max()))
 j=round(t*rate);x[j:j+len(old)]=0;x[j:j+n]=y
 bank['fener']['olay']['ufle'][i][1]=.365
subprocess.run(['ffmpeg','-loglevel','error','-y','-f','f32le','-ar','44100','-ac','2','-i','-','-q:a','2','poyraz.mp3'],input=x.astype('f').tobytes(),check=True)
bank['fener']['dosya']='poyraz.mp3'
P('fx.js').write_text(a+'/*PAKET*/'+json.dumps(bank,separators=(',',':'))+'/*PAKET*/'+c)
