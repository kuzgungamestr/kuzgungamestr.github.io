#!/usr/bin/env python3
"""Ana sayfadaki sokagi (index.html ve en/index.html) cizer.
Kullanim: python3 portal/tools/sokak/uret.py   (depo kokunden; fonttools ve brotli ister)
Olcu: genislik W, gok y=20'den baslar, dukkan tabani y=498, kaldirim 496-536, yol 540-680 (ust serit dolmus, alt serit yaris).
Yer degisirse portal/yilbasi.js icindeki kar listesi de degismeli."""
import json,os,random,re,sys
from fontTools.ttLib import TTFont
KOK=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../..')
W=4190;UST=20;ALT=680;T=498
PARCA=json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'parca.json')))
_f=[TTFont(os.path.join(KOK,'portal/fonts',a)) for a in('paytone-one-latin-400-normal.woff2','paytone-one-latin-ext-400-normal.woff2')]
def en(s,p):
    t=0
    for c in s:
        for f in _f:
            m=f.getBestCmap()
            if ord(c) in m:t+=f['hmtx'][m[ord(c)]][0]/f['head'].unitsPerEm;break
        else:t+=.6
    return t*p
def n(v):
    v=round(v,1);return str(int(v)) if v==int(v) else str(v)
def bo(k):
    if not k:return ''
    return f' fill="{k}"' if k[0]=='#' or k=='none' else f' class="{k}"'
def R(x,y,w,h,k='',r=0,e=''):return f'<rect x="{n(x)}" y="{n(y)}" width="{n(w)}" height="{n(h)}"{bo(k)}'+(f' rx="{n(r)}"' if r else '')+(' '+e if e else '')+'/>'
def C(x,y,r,k='',e=''):return f'<circle cx="{n(x)}" cy="{n(y)}" r="{n(r)}"{bo(k)}'+(' '+e if e else '')+'/>'
def E(x,y,a,b,k='',e=''):return f'<ellipse cx="{n(x)}" cy="{n(y)}" rx="{n(a)}" ry="{n(b)}"{bo(k)}'+(' '+e if e else '')+'/>'
def P(d,k='',e=''):return f'<path d="{d}"{bo(k)}'+(' '+e if e else '')+'/>'
def L(d,renk,k,e=''):return f'<path d="{d}" fill="none" stroke="{renk}" stroke-width="{n(k)}" stroke-linecap="round" stroke-linejoin="round"'+(' '+e if e else '')+'/>'
def Y(x,y,s,p,k='sd',e=''):return f'<text x="{n(x)}" y="{n(y)}" font-size="{n(p)}" class="{k}" text-anchor="middle"'+(' '+e if e else '')+f'>{s}</text>'
def G(x,y,ic,e=''):return f'<g transform="translate({n(x)} {n(y)}){e}">{ic}</g>'
def tabela(cx,y,s,k='bw',p=23,h=40,sinir=0):
    """Dukkan tabelasi. sinir verilirse tabela o genislikte kalir, uzun yazi sikistirilir. 'tabela' sinifina yilbasi kari yagar."""
    e='';w=sinir or en(s,p)+28
    if sinir and en(s,p)+14>sinir:
        p=max(18,p*(sinir-14)/en(s,p))
        if en(s,p)+14>sinir:e=f'textLength="{n(sinir-14)}" lengthAdjust="spacingAndGlyphs"'
    return R(cx-w/2,y+4,w,h,'shade',7)+R(cx-w/2,y,w,h,k if sinir or k=='k-turuncu' else k+' tabela',7)+Y(cx,y+h/2+p*.355,s,p,'sd',e)
def tente(x,y,w,adet,a,b='bw',boy=24):
    d=w/adet;o='';i=0
    ara={a:'',b:''}
    for i in range(adet):ara[a if i%2==0 else b]+=f'M{n(x+i*d)} {n(y)}h{n(d)}v{boy}a{n(d/2)} {n(d*.42)} 0 0 1 {n(-d)} 0z'
    return ''.join(P(v,k) for k,v in ara.items())
def pencere(x,y,isik=0,cerceve='k-mercan2',w=40,h=38):
    return R(x-3,y-3,w+6,h+6,cerceve,2)+R(x,y,w,h,'cam isik' if isik else 'cam',1)+f'<path d="M{n(x+w/2)} {n(y)}v{h}" class="cita"/>'+R(x-6,y+h,w+12,6,'bw',2)
def spot(id,alan,ic,s):
    ad,adres=s['yer'][id];x,y,w,h=alan
    return f'<a class="spot" id="yer-{id}" href="{adres}" aria-label="{ad}">'+R(x,y,w,h,'alan')+ic+'</a>'

# ---------- dukkanlar (x: sol kenar) ----------
def nobet(x,s):
    o=R(18,-152,140,152,'k-lacivert',5)+R(18,-70,140,8,'k-lacivert2')+R(28,-138,120,68,'cam isik',4)
    o+=P('M52 -70q4 -26 36 -26t36 26z','k-lacivert2')+C(88,-103,19,'ten')+P('M68 -108q2 -22 20 -22t20 22l5 4H63z','k-lacivert2')+R(66,-109,44,5,'#101a3c',2)+C(88,-119,4,'k-sari')
    o+=C(81,-101,2.3,'sd')+C(95,-101,2.3,'sd')+P('M77 -94q6 -5 11 -1q5 -4 11 1q-5 5 -11 2q-6 3 -11 -2z','#3a2418')
    o+=P('M28 -138h30l-24 68h-6z','parlak')+R(8,-168,160,18,'k-sari',5)
    # kimlik karti
    o+=G(88,-34,R(-48,-22,96,48,'#0003',6)+R(-48,-25,96,48,'bw',6)+P('M-48 -12v-7a6 6 0 0 1 6 -6h84a6 6 0 0 1 6 6v7z','k-mavi')+Y(0,-14.5,s['kimlik'],10,'st')+C(-28,4,12,'#bfe6f5')+C(-28,2,6,'ten')+P('M-37 12q9 -9 18 0z','k-yesil')+R(-8,-3,44,5,'#b9b4c9',2)+R(-8,6,32,5,'#b9b4c9',2),' rotate(-4)')
    o+=R(184,-84,16,84,'ink2',4)+C(192,-74,9,'k-sari')
    kol=R(188,-80,104,14,'bw',7)+P('M206 -80h14l-7 14h-14zM236 -80h14l-7 14h-14zM266 -80h14l-7 14h-14z','k-kirmizi')
    o+=f'<g class="bariyer">{kol}</g>'
    return spot('nobet',(x,T-214,290,214),G(x,T,o)+tabela(x+96,T-212,s['nobet']),s)
def cati(x,s):
    b=R(8,-264,244,264,'k-mercan')+R(232,-264,20,264,'golge')+R(0,-276,260,16,'k-mercan2',3)
    for j,yy in enumerate((-238,-180)):
        for i,xx in enumerate((28,96,164)):b+=pencere(xx,yy,(i+j)%2==1,w=44,h=36)
    b+=C(112,-204,6,'yaprak')+C(123,-206,8,'yaprak')+C(134,-204,6,'yaprak')
    b+=R(206,-316,34,42,'k-gri',3)+R(202,-324,42,12,'k-gri2',3)+f'<path d="M28 -276v-40m-20 0h40m-33 -10h26" class="anten"/>'
    kurye=(L('M10 44L2 66M22 44L34 62','#25356f',11)+E(0,69,9,5,'bw')+E(38,64,9,5,'bw')
      +R(-20,4,24,32,'#ff8a1f',7)+R(-18,14,20,5,'#c85f0b')
      +R(-2,2,32,44,'k-kirmizi',12)+R(-2,22,32,7,'bw')
      +L('M22 12L44 -6','#d8392b',10)+C(46,-8,6,'ten')+L('M46 -4V-64','#6d3f23',4)
      +C(16,-10,15,'ten')+C(20,-9,2.2,'sd')+C(28,-9,2.2,'sd')+P('M0 -12q2 -20 18 -19q15 1 16 17l6 3v3H1z','k-sari')
      +P('M46 -84C16 -84 -6 -68 -10 -44Q0 -52 9 -44Q18 -53 28 -44Q37 -53 46 -44Q55 -53 64 -44Q74 -53 83 -44Q92 -52 102 -44C98 -68 76 -84 46 -84z','k-kirmizi')
      +P('M46 -84C34 -78 28 -62 28 -44Q18 -53 9 -44C14 -66 28 -80 46 -84zM46 -84C58 -78 64 -62 64 -44Q55 -53 46 -44Q46 -66 46 -84zM46 -84C68 -80 80 -64 83 -44Q92 -52 102 -44C98 -68 76 -84 46 -84z','bw')
      +P('M46 -84v-8','','stroke="#6d3f23" stroke-width="5" stroke-linecap="round"'))
    return (G(x,T,b)+spot('kurye',(x,T-440,260,262),G(x+114,T-306-49,f'<g class="kurye">{kurye}</g>',' scale(.88)')+tabela(x+130,T-294,s['kurye'],'k-sari'),s))
def tramvay(x,s):
    w=290
    o=E(w/2,2,w/2+4,6,'#0003')
    o+=C(66,-10,13,'lastik')+C(66,-10,5,'k-gri')+C(96,-10,13,'lastik')+C(96,-10,5,'k-gri')+C(196,-10,13,'lastik')+C(196,-10,5,'k-gri')+C(226,-10,13,'lastik')+C(226,-10,5,'k-gri')
    o+=P(f'M6 -16V-108q0 -12 12 -12H{w-22}q16 0 18 16l2 74q0 14 -14 14z','#d8392b')+P(f'M6 -16v-22h{w-8}l.4 8q0 14 -14 14z','#a82a20')
    o+=P(f'M0 -118q4 -14 20 -14H{w-24}q18 0 24 14z','#fff1d6')
    o+=R(20,-108,34,86,'#a82a20',3)+R(25,-103,24,46,'cam isik',2)
    for i in range(4):o+=R(64+i*46,-108,38,38,'cam isik',4)
    o+=P('M70 -70q2 -16 13 -16t13 16z','#7a2c48')+C(83,-92,7,'ten')+P('M162 -70q2 -16 13 -16t13 16z','#1f5c39')+C(175,-92,7,'ten')
    o+=P(f'M254 -108h16q10 0 12 10l2 30h-30z','cam isik')+C(w-8,-34,6,'far')
    harf=s['harf'];g=0
    for i,h in enumerate(harf):
        xx=66+i*30
        o+=R(xx,-60,26,30,'#0003',5)+R(xx,-63,26,30,'bw',5)+Y(xx+13,-41,h,20)
    o+=R(16,-3,w-30,3,'#b9b4c9')
    return spot('kelime',(x,T-184,w,190),G(x,T,o)+tabela(x+w/2,T-176,s['kelime']),s)
def durak(x,s):
    w=206
    o=R(12,-118,w-24,100,'cam','','opacity=".55"')+P('M12 -118h50l-36 100H12z','parlak')
    o+=R(10,-122,8,122,'ink2')+R(w-18,-122,8,122,'ink2')+R(34,-34,w-68,8,'k-kahve',3)+R(46,-28,6,28,'ink2')+R(w-52,-28,6,28,'ink2')
    # teyze oturuyor, ogrenci ayakta
    o+=P('M52 -34q-4 -36 20 -40q24 4 20 40z','#8a5bd8')+L('M66 -30L62 -4M80 -30L80 -4','#231c3d',8)+P('M54 -84q-2 -24 18 -24t18 24q0 18 -18 20q-18 -2 -18 -20z','#ff8a6e')+C(73,-86,11,'ten')+C(70,-87,1.9,'sd')+C(78,-87,1.9,'sd')+R(86,-50,20,22,'k-kahve',4)+L('M90 -50q6 -12 12 0','#6d3f23',3)
    o+=L('M128 -34V-5M142 -34V-5','#25356f',10)+R(119,-74,32,44,'k-yesil',11)+R(110,-70,14,30,'k-sari',6)+C(136,-88,14,'ten')+P('M121 -90q0 -17 16 -17t15 14q-9 -1 -14 -6q-6 7 -17 9z','sac')+C(134,-87,2,'sd')+C(142,-87,2,'sd')
    o+=R(0,-134,w,16,'k-mavi',6)+G(w-6,-92,R(-3,-10,6,102,'ink2')+C(0,-22,20,'bw')+C(0,-22,16,'k-mavi')+Y(0,-14.5,'D',21,'st'))
    return spot('dolmus',(x-6,T-184,w+30,190),G(x,T,o)+tabela(x+w/2,T-178,s['dolmus'],'k-sari'),s)
def m_okey():
    o=R(0,0,108,80,'#1f7a6c')+P('M0 0h108v26L88 14H20L0 26z','#17594f')
    o+=P('M6 60h96l6 20H0z','#8a5227')+P('M6 60h96v6H6z','#b06c34')
    for i,(t,r) in enumerate((('7','#d8392b'),('8','#d8392b'),('9','#d8392b'),('1','#2c6fd6'),('1','#231c3d'))):o+=R(9+i*18.4,38,16.5,25,'#0003',3)+R(9+i*18.4,36,16.5,25,'#fff8ea',3)+f'<text x="{n(17.2+i*18.4)}" y="53.5" font-size="15" fill="{r}" text-anchor="middle">{t}</text>'
    ta=''.join(E(0,-5.6,2.7,4.4,'#2c6fd6',f'transform="rotate({a})"') for a in range(0,360,45))
    return o+G(56,17,R(-12,-13,24,31,'#0003',4)+R(-12,-15,24,31,'#fff8ea',4)+G(0,1,ta+C(0,0,2.4,'#fff8ea')),' rotate(8)')
def m_tavla():
    o=R(0,0,108,80,'#7a4320')+R(6,6,46,68,'#e9b877')+R(56,6,46,68,'#e9b877')
    a=b=''
    for q in(6,56):
        for i in range(5):
            u=f'M{n(q+i*9.2)} 6h9.2l-4.6 27zM{n(q+(4-i)*9.2)} 74h9.2l-4.6 -27z'
            if i%2:a+=u
            else:b+=u
    o+=P(a,'#c0402c')+P(b,'#23635f')
    for y in(12,21,30):o+=C(10.6,y,4.8,'#fff4e0')
    for y in(68,59):o+=C(97.4,y,4.8,'#231c3d')
    z=lambda p:R(-11,-11,22,22,'bw',5)+''.join(C(i*5.5,j*5.5,2.2,'sd') for i,j in p)
    return o+G(44,41,z([(-1,-1),(1,1),(-1,1),(1,-1),(0,0)]),' rotate(-14)')+G(70,47,z([(-1,-1),(1,1),(0,0)]),' rotate(16)')
def m_mangala():
    o=R(0,0,108,80,'#7fae4b')+P('M0 18q54 -14 108 0v62H0z','#d99a55')+P('M0 18q54 -14 108 0v6q-54 -14 -108 0z','#c07f3d')
    cev=lambda x,y,r=6.5:C(x,y,r,'#a9682f')+L(f'M{n(x-r*.6)} {n(y-r*.3)}q{n(r*.6)} {n(r*.7)} {n(r*1.2)} {n(r*.2)}','#6d3f1b',1.6)
    for i,k in enumerate((2,1,3)):
        x=20+i*34;o+=E(x,36,14.5,8.5,'#6d3b1c')+''.join(cev(x-6+j*6,34-(j%2)*3) for j in range(k))
    for i,k in enumerate((3,0,2)):
        x=20+i*34;o+=E(x,62,15.5,9.5,'#6d3b1c')+''.join(cev(x-7+j*7,60-(j%2)*3) for j in range(k))
    return o+cev(58,20,7)+cev(70,10,7)
def m_satranc():
    o=R(0,0,108,80,'#1d5a3a')+P('M0 80L14 48h80l14 32z','#fff1d6')
    d=''
    sat=[(48,58.7,14,94),(58.7,69.3,9.3,98.7),(69.3,80,4.7,103.3)]
    for r in range(3):
        y1=48+r*10.7;y2=y1+10.7;l1=14-(y1-48)*14/32;l2=14-(y2-48)*14/32;w1=(108-2*l1)/6;w2=(108-2*l2)/6
        for c in range(6):
            if (r+c)%2:d+=f'M{n(l1+c*w1)} {n(y1)}H{n(l1+(c+1)*w1)}L{n(l2+(c+1)*w2)} {n(y2)}H{n(l2+c*w2)}z'
    o+=P(d,'#b5562f')
    o+=P('M54 6L20 80H92z','#ffe9a8','opacity=".2"')+P('M36 10q2 -10 18 -10t18 10z','#d8392b')
    o+=P('M38 66q-2 -8 6 -14q6 -6 4 -11q-6 3 -9 7q-5 3 -8 -2q1 -8 9 -14l2 -9l7 5q17 3 17 24q0 7 2 14z','bw','stroke="#231c3d" stroke-width="2.6" stroke-linejoin="round"')+R(34,65,38,7,'bw',3,'stroke="#231c3d" stroke-width="2.6"')+C(45,37,1.9,'sd')
    return o+G(86,60,P('M-7 0h14l-3 -12h3l-2 -6h-10l-2 6h3z','#231c3d')+C(0,-22,5,'#231c3d'))
def bacadan(x,s):
    """Yilbasi oyunu: girisin ustunde ucan Kuzgo ve tabelasi. Kis bitince spot kalkarsa zemin degismez."""
    w=en(s['bacadan'],25)+30
    return spot('bacadan',(x,30,270,134),f'<image href="/portal/brand/sokak-bacadan.webp" x="{n(x+2)}" y="34" width="104" height="120"/>'+tabela(x+108+w/2,82,s['bacadan'],'k-sari',p=25,h=44),s)
def kahve(x,s):
    w=494
    o=R(10,-160,w-20,160,'k-yesil')+R(0,-174,w,20,'k-yesil2',4)+R(10,-26,w-20,26,'k-yesil2')
    o+=tente(10,-154,w-20,18,'k-yesil2','bw',8)
    b=''
    for i,(id,ciz) in enumerate((('okey',m_okey),('tavla',m_tavla),('mangala',m_mangala),('satranc',m_satranc))):
        xx=x+19+i*115;y=T-136
        b+=spot(id,(xx-3,y-6,114,130),R(xx-1,y-1,110,84,'k-kahve',7)+f'<svg x="{xx+2}" y="{y+2}" width="104" height="78" viewBox="2 1 104 78">{ciz()}</svg>'+tabela(xx+54,y+76,s[id],p=21,h=36,sinir=110),s)
    cay=R(0,-34,56,7,'k-kahve',3)+f'<path d="M28 -30v30m-16 0h32" class="ayak"/>'
    for i in(16,40):cay+=G(i,-34,P('M-6 0q-3 -8 0 -12q1 -4 -1 -7h14q-2 3 -1 7q3 4 0 12z','cay')+E(0,0,10,2.4,'bw'))
    return G(x,T,o)+tabela(x+179,T-208,s['kahve'],'k-sari',p=25,h=42)+b+G(x+w-44,T+30,cay,' scale(.95)')
def plaka(x,s):
    w=330
    o=R(56,226,14,86,'ink2')+R(w-70,226,14,86,'ink2')
    o+=R(40,96,8,24,'ink2')+R(w-48,96,8,24,'ink2')+R(110,96,8,24,'ink2')+R(w-118,96,8,24,'ink2')
    for xx,a,k in((8,s['il1'],'k-mavi'),(170,s['il2'],'#1f7a45')):o+=R(xx,62,152,46,'bw',7)+R(xx+3,65,146,40,k,5)+Y(xx+76,94,a,26,'st')
    o+=R(8,116,w-16,128,'ink2',9)+R(18,126,w-36,108,'k-mavi',5)
    o+=Y(w/2,156,s['plaka'],min(29,(w-50)/en(s['plaka'],1)),'st')
    o+=R(40,170,w-80,56,'#0003',8)+R(40,166,w-80,56,'bw',8)+R(45,171,30,46,'k-lacivert',5)+Y(60,209,'TR',14,'st')+Y(w/2+18,207,'34 KZ 081',36,'sd plaka')
    return spot('plaka',(x,60,w,215),G(x,0,o),s)
def kuzgo(x,s):
    y=128;d=x-858
    bx=x+48;bw=en(s['ne'],23)+36
    o=f'<g id="kuzgo" class="kuzgo" role="button" tabindex="0" aria-label="{s["kuzgo"]}"><g class="davet">'+P(f'M{n(bx)} 62h{n(bw-24)}a12 12 0 0 1 12 12v28a12 12 0 0 1 -12 12h{n(-(bw-24-36))}l-16 14 -4 -14h-16a12 12 0 0 1 -12 -12v-28a12 12 0 0 1 12 -12z','bw')+Y(bx+bw/2-12,96,s['ne'],23)+f'</g><rect x="{x}" y="{y}" width="125" height="203" fill="transparent"/></g>'
    o+=f'<g id="oneri" class="oneri" display="none"><g transform="translate({d} 40)">'+P('M1016 26h316a18 18 0 0 1 18 18v154a18 18 0 0 1 -18 18h-316a18 18 0 0 1 -18 -18v-26l-22 -10 22 -14v-104a18 18 0 0 1 18 -18z','bw')
    o+=f'<text x="1022" y="62" font-size="21" class="sd ince" text-anchor="start">{s["gak"]}</text><text x="1022" y="102" font-size="31" class="sd" text-anchor="start" id="oneriAd">{s["ilkoneri"][0]}</text>'
    o+=f'<a id="oneriAc" class="oneri-dugme" href="{s["ilkoneri"][1]}">'+R(1018,126,130,70,'k-kirmizi',20)+Y(1083,169,s['oyna'],25,'st')+f'</a><g id="oneriBaska" class="oneri-dugme" role="button" tabindex="0" aria-label="{s["baskaad"]}">'+R(1160,126,170,70,'baska',20)+Y(1245,168,s['baska'],23)+'</g></g></g>'
    return o
def saha(x,s):
    w=306
    o=R(0,-132,w,132,'k-turkuaz2','','opacity=".35"')
    d=''.join(f'M{i*26} -132l{min(132,w-i*26)} {min(132,w-i*26)}M{i*26+26} -132l{-min(132,i*26+26)} {min(132,i*26+26)}' for i in range(0,11))
    o+=f'<g class="tel"><path d="{d}"/></g>'+R(0,-46,w,46,'cim')+P(f'M0 -46h52l-14 46H0zM112 -46h56l4 46h-72zM226 -46h{w-226}v46h-66z','#ffffff','opacity=".1"')
    o+=f'<path d="M0 -24h{w}" class="cizgi"/>'
    # kale ve kaleci
    o+=P('M196 -8V-104H296V-8','','class="kale"').replace(' class="kale"',' class="kale"',1)
    o+=f'<path d="M212 -104v96m16 -96v96m16 -96v96m16 -96v96m16 -96v96M196 -88h100m-100 16h100m-100 16h100m-100 16h100m-100 16h100" class="ag"/>'
    o+=G(248,0,L('M-8 -34L-14 -6M8 -34L14 -6','#f3b98d',8)+L('M-15 -6h-6M15 -6h6','#231c3d',9)+L('M-14 -60L-32 -78M14 -60L32 -78','#ffc93c',10)+C(-34,-81,8,'k-yesil')+C(34,-81,8,'k-yesil')+R(-17,-66,34,38,'k-sari',11)+Y(0,-40,'1',18)+C(0,-78,14,'ten')+P('M-15 -80q0 -16 15 -16t15 16q-7 -6 -15 -6t-15 6z','sac')+C(-5,-77,2,'sd')+C(5,-77,2,'sd'))
    # topa vuran cocuk
    kosan=(L('M-4 -46L-14 -24L-26 -6','#f3b98d',10)+L('M-28 -5l12 2','#ff8a1f',11)+L('M10 -46L30 -44L50 -52','#f3b98d',10)+L('M44 -51L44 -51','#1f519f',13)+L('M52 -58L58 -44','#ff8a1f',12)
      +P('M-14 -56h30l4 16q-18 8 -36 0z','bw')+L('M-10 -78L-32 -66','#f3b98d',8)+L('M12 -80L30 -92','#f3b98d',8)+P('M-16 -84q16 -8 32 0l2 32q-18 6 -34 0z','k-mavi')+P('M4 -80l-9 12h6l-3 10 10 -13h-6z','k-sari')
      +C(2,-100,17,'ten')+P('M-18 -100l-6 -8 8 -1 -5 -11 10 3 -1 -12 10 7 5 -10 6 9 10 -6 -2 11 8 1 -6 9q-18 -7 -37 8z','#4a2614')+P('M-15 -103q17 -10 34 -2l0 5q-17 -7 -34 3z','#1f519f')+L('M-15 -100l-14 2M-15 -100l-11 8','#1f519f',4)+C(5,-96,2.2,'sd')+C(14,-96,2.2,'sd')+L('M5 -89q5 4 9 0','#231c3d',2))
    o+=G(78,0,kosan)
    o+=G(166,-66,L('M-34 14l16 -6M-36 2l14 -2M-30 26l12 -9','#ffffff',4)+C(0,0,14,'bw')+P('M0 -7l7 5 -3 8h-8l-3 -8zM-13 -5l5 3 -3 7 -4 -2zM13 -5l-5 3 3 7 4 -2zM-5 13l1 -4h8l1 4z','ink2'))
    o+=R(-4,-134,8,134,'ink2',2)+R(w-4,-134,8,134,'ink2',2)+R(-4,-136,w+8,8,'ink2')
    o+=R(6,-262,8,262,'ink2',2)+R(-14,-280,48,26,'ink2',5)+C(-3,-267,5.5,'ampul')+C(10,-267,5.5,'ampul')+C(23,-267,5.5,'ampul')
    return spot('mahalle',(x-6,T-184,w+12,186),G(x,T,o)+tabela(x+w/2+6,T-176,s['mahalle']),s)
def sarnic(x,s):
    w=186
    o=P(f'M0 0V-112q0 -58 93 -58t93 58V0z','tas')+f'<g class="tascizgi"><path d="M0 -76h22M0 -38h22M164 -76h22M164 -38h22M24 -148l16 18M162 -148l-16 18M72 -168l4 18M114 -168l-4 18"/></g>'
    o+=P('M22 0V-104q0 -42 71 -42t71 42V0z','karanlik')+P('M22 -26h142V0H22z','#1f6f86')+L('M34 -14h22M74 -9h30M124 -15h26','#7fd8e6',3)+P('M22 -34h142v9H22z','k-gri2')
    o+=C(62,-68,32,'feneriso')
    o+=L('M46 -96q16 -20 32 0','#8a5227',6)+R(42,-98,40,10,'#8a5227',4)+R(44,-90,36,42,'#ffc561',8)+R(48,-86,28,34,'#fff0b8',7)+C(56,-72,2.8,'sd')+C(68,-72,2.8,'sd')+L('M57 -64q5 4 10 0','#231c3d',2.4)+C(52,-66,2.6,'#ff9a6e')+C(72,-66,2.6,'#ff9a6e')+R(40,-50,44,10,'#8a5227',4)+R(48,-41,9,8,'#8a5227',3)+R(67,-41,9,8,'#8a5227',3)
    o+=P('M104 -84q-2 -22 20 -24q24 -2 26 20q12 4 8 16q-6 10 -18 8q-4 10 -16 12q10 4 6 12q-22 2 -28 -14q-2 -8 4 -14q-6 -8 -2 -16z','#a9ecf5')+P('M112 -88q2 -12 14 -13','','stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round"')+C(121,-86,3,'sd')+C(135,-86,3,'sd')+C(128,-77,3.4,'#2d6a76')
    return spot('sarnic',(x-4,T-212,w+8,214),G(x,T,o)+tabela(x+w/2,T-208,s['sarnic'],'k-sari'),s)
def kutu(x,s):
    w=236
    o=R(8,-214,w-16,214,'k-mor')+R(w-26,-214,18,214,'golge')+R(0,-226,w,16,'k-mor2',4)
    o+=R(22,-174,w-44,150,'#1b1440',10)
    o+=P('M118 -96L40 -174h36zM118 -96L98 -174h40zM118 -96L160 -174h36z','#ffd75c','opacity=".35"')
    o+=P('M22 -164q0 -10 10 -10h22q4 70 -18 150h-4q-10 0 -10 -10zM214 -164q0 -10 -10 -10h-22q-4 70 18 150h4q10 0 10 -10z','#d8392b')+L('M34 -168q2 60 -6 138M46 -170q0 50 -8 100M202 -168q-2 60 6 138M190 -170q0 50 8 100','#a82a20',3)
    for a,(bx,by) in(('7',(58,-24)),('20',(178,-24))):o+=R(bx-20,by-32,40,32,'#b97a3c',3)+R(bx-20,by-32,40,6,'#d49a58')+R(bx-12,by-23,24,17,'bw',3)+Y(bx,by-9.5,a,14)
    o+=P('M80 -88l-18 -14 34 -4 22 14 22 -14 34 4 -18 14z','#ffcf8a')+R(78,-90,80,66,'k-karton',4)+R(78,-90,80,10,'#a86f34')+R(98,-74,40,42,'bw',7)+Y(118,-42,'?',36)
    o+=P('M118 -92l-14 -40h28z','#fff0b8','opacity=".8"')
    for i in range(9):o+=C(30+i*22,-196,5,'ampul' if i%2 else 'k-sari')
    return spot('kutu',(x,T-272,w,274),G(x,T,o)+tabela(x+w/2,T-268,s['kutu']),s)
def fenerkule(x,s):
    w=196;m=w/2
    o=P(f'M{m-62} 0L{m-42} -226H{m+42}L{m+62} 0z','bw')+P(f'M{m-62} 0l5 -56h114l5 56zM{m-52} -112l5 -56h94l5 56z','k-kirmizi')+P(f'M{m+20} -226h22L{m+62} 0h-32z','golge')
    o+=R(m-54,-236,108,12,'ink2',4)+f'<path d="M{m-50} -236v-20h100v20M{m-26} -256v20M{m} -256v20M{m+26} -256v20" class="anten" stroke-width="3"/>'
    o+=R(m-32,-288,64,52,'cam isik',3)+C(m,-262,13,'k-sari')+f'<path d="M{m-32} -288v52M{m+32} -288v52" class="anten"/>'+P(f'M{m-42} -286q42 -46 84 0z','k-kirmizi')+C(m,-312,6,'ink2')
    o+=R(m-54,-30,24,30,'k-kahve',12)
    # merdiven ve tirmanan cocuk
    o+=L(f'M{m-6} 0V-222M{m+34} 0V-222','#a9682f',7)+L(''.join(f'M{n(m-6)} {-14-i*20}h40' for i in range(11)),'#c98a4a',5)
    o+=G(m+14,-116,L('M-6 24L-10 44M8 24L12 38','#25356f',10)+L('M-14 -6L-20 -26M14 -6L20 -20','#d8392b',9)+C(-20,-29,5.5,'ten')+C(20,-23,5.5,'ten')+R(-17,-14,34,42,'k-kirmizi',11)+R(-13,-12,26,30,'k-turuncu',7)+R(-9,-2,18,5,'#c85f0b')+C(0,-26,14,'ten')+P('M-16 -24q0 -19 16 -19t16 19z','k-sari'))
    o+=G(m+64,-206,P('M-24 -26h48a10 10 0 0 1 10 10v30a10 10 0 0 1 -10 10h-26l-14 13 -1 -13h-7a10 10 0 0 1 -10 -10v-30a10 10 0 0 1 10 -10z','bw')+f'<text y="14" font-size="38" fill="#d8392b" text-anchor="middle">?</text>')
    return spot('merdiven',(x,T-362,w+6,364),G(x,T,o)+tabela(x+m,T-362,s['merdiven'],'k-sari'),s)
def sehir(x,s):
    w=214
    o=R(8,-172,w-16,172,'#a5643a')+R(w-28,-172,20,172,'golge')+R(0,-184,w,16,'#6d3f23',4)
    o+=''.join(R(a,b,18,7,'#00000018'.replace('#00000018','golge'),2) for a,b in((16,-160),(150,-160),(18,-20),(130,-12),(60,-158)))
    o+=R(18,-142,136,112,'#4d2c18',6)+R(24,-136,124,100,'#f3dcae',4)
    o+=P('M30 -96q10 -14 24 -10q8 -12 24 -8q16 -8 30 0q14 -6 26 4q8 4 8 12q-6 10 -16 10q-6 12 -20 10q-12 8 -26 2q-14 6 -24 -2q-16 2 -20 -8q-8 -2 -6 -10z','#e2b66e','stroke="#b9854a" stroke-width="2.5"')
    o+=L('M44 -96L72 -118L112 -104','#d8392b',2.5)+C(44,-96,4.5,'k-kirmizi')+C(72,-118,4.5,'k-kirmizi')+C(112,-104,4.5,'k-kirmizi')
    o+=L('M104 -62L128 -36','#4d2c18',11)+C(88,-80,27,'#8a5227')+C(88,-80,21,'#ffe169')+P('M76 -88l12 -6 10 6 4 10 -10 10 -14 -2 -6 -8z','#ffc93c','stroke="#d8392b" stroke-width="3" stroke-linejoin="round"')+L('M74 -88q4 -9 12 -11','#ffffff',4)
    o+=R(164,-88,36,88,'#4d2c18',4)+R(169,-82,26,38,'cam isik',3)+C(192,-36,3,'k-sari')
    return spot('sehir',(x,T-230,w,232),G(x,T,o)+tabela(x+w/2,T-226,s['sehir']),s)
def refleks(x,s):
    w=136;m=w/2
    o=R(m-6,-170,12,170,'ink2',2)+R(m-30,-262,60,146,'ink2',15)+C(m,-232,18,'l-k')+C(m,-189,18,'l-s')+C(m,-146,24,'#35c46a','opacity=".35"')+C(m,-146,18,'l-y')+P(f'M{m+4} -159l-13 15h9l-4 12 13 -16h-9z','bw')
    o+=P(f'M{m-34} 0l6 -20h56l6 20z','k-gri2')+E(m,-20,30,8,'k-gri')+P(f'M{m-22} -21v-8h44v8q-22 9 -44 0z','#d99a10')+E(m,-29,22,7.5,'k-sari')
    r=s['refleks']
    k=max(en(r[0],21),en(r[1],21))+26
    o+=R(m-k/2,-108,k,62,'shade',7)+R(m-k/2,-112,k,62,'bw',7)+Y(m,-86,r[0],21)+Y(m,-61,r[1],21)
    return spot('refleks',(x,T-266,w,268),G(x,T,o),s)
def eski(id,x0,dx,alan,etiket,s,once=''):
    return once+spot(id,(alan[0]+dx,alan[1],alan[2],alan[3]),G(dx,0,PARCA[id])+etiket,s)
def carsi(s):
    o=''
    d=902
    dede=G(1899,412,P('M-17 32q0 -22 17 -22t17 22z','k-turkuaz2')+C(0,-1,13,'ten')+P('M-14 -4q0 -14 14 -14t14 14z','#e9dcc3')+R(-15,-6,30,4,'#d3c1a1',2)+P('M-9 5q4 -4 9 -1q5 -3 9 1q-4 6 -9 3q-5 3 -9 -3z','bw')+C(-5,-1,1.7,'sd')+C(5,-1,1.7,'sd'))
    p=PARCA['sekerci'];i=p.index('<rect x="1850" y="422"');PARCA['sekerci']=p[:i]+dede+p[i:] if 'e9dcc3' not in p else p
    o+=eski('sekerci',0,d,(1814,238,242,262),tabela(1902+d,312,s['sekerci'],p=22),s,G(d,0,PARCA['sekerci-bina']))
    o+=eski('kedi',0,d,(2074,254,200,250),tabela(2175+d,258,s['kedi'],'k-sari'),s)
    o+=eski('salkim',0,d,(2292,268,198,232),tabela(2391+d,268,s['salkim']),s)
    o+=eski('kazi',0,920,(2490,290,170,210),tabela(2574+920,292,s['kazi'],'k-sari'),s)
    o+=eski('kozbekci',0,920,(2674,204,180,296),tabela(2764+920,346,s['kozbekci'],'k-turuncu'),s)
    k=PARCA['eslestir']
    # acik iki kart: ayni cay bardagi, yani bulunmus bir cift
    k=re.sub(r'<rect x="2943" y="355" width="21" height="29" class="k-sari" rx="2"/><circle[^>]*/>',G(2953.5,381,P('M-6 0q-4 -7 0 -12q2 -4 -1 -8h14q-3 4 -1 8q4 5 0 12z','cay')+E(0,0,9,2.2,'k-gri')),k)
    k=re.sub(r'<rect x="2977" y="397" width="21" height="29" class="k-sari" rx="2"/><circle[^>]*/>',G(2987.5,423,P('M-6 0q-4 -7 0 -12q2 -4 -1 -8h14q-3 4 -1 8q4 5 0 12z','cay')+E(0,0,9,2.2,'k-gri')),k)
    PARCA['eslestir']=k
    o+=eski('eslestir',0,926,(2872,268,196,232),tabela(2970+926,268,s['eslestir'],'k-sari'),s)
    o+=eski('isiklar',0,944,(3067,160,164,340),tabela(3148+944,368,s['isiklar'],p=22),s)
    return o
def yaris(x,s):
    y=664
    f=en(s['serit'],24)+34
    o=E(f+190,y,112,6,'#0005')
    o+=P(f'M0 {y-48}h{n(f)}l-14 19 14 19H0l12 -19z','k-kirmizi')+Y(f/2+1,y-20.5,s['serit'],24,'st')+L(f'M{n(f-12)} {y-29}h64','#ffffff',3)
    c=(P('M-6 -26l-30 -5 14 9 -20 5 22 3 -12 8z','#ff8a1f')+P('M-6 -23l-16 -2 8 5 -10 4 18 3z','#ffe169')
      +P('M0 -10V-30q0 -10 12 -12l22 -4 28 -20q6 -4 14 -4h34q10 0 17 7l18 18 36 6q13 3 13 15v14z','#ffc93c')+P('M0 -10v-8h194v8z','#d99a10')
      +P('M48 -46l19 -13q4 -3 9 -3h9v16zM93 -62h16q7 0 11 5l11 11H93z','#2a2344')+P('M52 -46l16 -11h5l-9 11z','parlak')
      +P('M134 -44l14 2 -18 24h-14zM156 -40l10 2 -14 20h-10z','#2a2344')+R(6,-56,34,6,'#2a2344',2)+R(16,-52,6,12,'#2a2344')+R(184,-28,10,9,'far',3)+R(0,-30,6,10,'#d8392b',2)
      +R(72,-34,48,16,'bw',3)+Y(96,-21.5,'KZG 06',12)
      +''.join(C(a,-10,15,'lastik')+C(a,-10,7,'k-gri')+C(a,-10,2.5,'ink2') for a in(38,152)))
    o+=G(f+90,y,c).replace('<g ','<g class="araba" ',1)
    return spot('serit',(x-4,y-72,f+300,84),f'<g class="yaris">'+G(x,0,o)+'</g>',s)
def kamyon(x):
    y=664
    return G(x,y,E(110,0,116,6,'#0005')+R(0,-88,150,76,'#d8392b',6)+R(0,-20,150,8,'#a82a20')+''.join(R(12+i*46,-80,40,54,'#c23024',3) for i in range(3))+P('M156 -12V-66q0 -8 8 -8h26q8 0 11 8l10 26q2 4 2 9v19z','#ff8a6e')+P('M170 -66h18q4 0 6 5l7 19h-31z','cam')+R(204,-26,9,9,'far',2)+R(148,-18,66,8,'ink2')+''.join(C(a,-9,14,'lastik')+C(a,-9,6,'k-gri') for a in(34,66,182)))

OTOBUS='''<svg viewBox="0 0 260 124" aria-hidden="true" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="beam"><stop stop-color="#fff49c" stop-opacity=".6"/><stop offset="1" stop-color="#fff49c" stop-opacity="0"/></linearGradient></defs>
<ellipse cx="130" cy="117" rx="122" ry="6" fill="#0a0c22" opacity=".45"/><path d="M250 82L352 62V116L250 94Z" fill="url(#beam)"/>
<path d="M6 104V22Q6 8 20 8H232Q246 8 248 22L254 64V104Z" fill="#f4f7fb"/><path d="M6 66H254V104H6Z" fill="#1f6fd0"/><path d="M6 66H254V72H6ZM6 96H254V104H6Z" fill="#164f9c"/><path d="M12 8Q14 2 24 2H226Q236 2 240 8Z" fill="#c9d5e6"/>
<g class="yolcucam"><rect x="16" y="24" width="34" height="36" rx="4"/><rect x="56" y="24" width="34" height="36" rx="4"/><rect x="96" y="24" width="34" height="36" rx="4"/><rect x="136" y="24" width="34" height="36" rx="4"/><path d="M212 24H232Q237 24 238 29L243 60H212Z"/></g>
<rect x="176" y="22" width="30" height="78" rx="3" fill="#164f9c"/><g class="yolcucam"><rect x="180" y="27" width="10" height="50" rx="2"/><rect x="192" y="27" width="10" height="50" rx="2"/></g>
<g><path d="M21 60q1-13 12-13t12 13z" fill="#d8392b"/><path d="M61 60q1-13 12-13t12 13z" fill="#ffc93c"/><path d="M141 60q1-13 12-13t12 13z" fill="#2f9a55"/><path d="M214 60q1-14 13-14t13 14z" fill="#25356f"/><g fill="#f3b98d"><circle cx="33" cy="40" r="8"/><circle cx="73" cy="40" r="8"/><circle cx="153" cy="40" r="8"/><circle cx="227" cy="39" r="8"/></g><path d="M24 40q0-10 9-10t9 10q-4-4-9-4t-9 4z" fill="#8a5bd8"/><path d="M64 38q1-9 10-8t8 9q-8-1-10-4-3 3-8 3z" fill="#3a2418"/><path d="M145 38q0-9 8-9t8 9z" fill="#d9d4e4"/><path d="M218 36q1-7 9-7t9 6l3 2h-21z" fill="#18244f"/></g>
<rect x="60" y="9" width="70" height="14" rx="3" fill="#1b1736"/><text x="95" y="20.300" fill="#ffd75c" font-size="12" text-anchor="middle">ULUS</text><text x="93" y="90" fill="#fff" font-size="17" text-anchor="middle" letter-spacing="3">ANKARA</text>
<rect x="6" y="76" width="8" height="12" rx="3" fill="#ff4438"/><rect x="245" y="78" width="9" height="13" rx="3" fill="#fff6c4"/>
<g><circle cx="52" cy="104" r="16" fill="#1c1830"/><circle cx="52" cy="104" r="8" fill="#c9d2df"/><circle cx="52" cy="104" r="3" fill="#44526d"/><circle cx="214" cy="104" r="16" fill="#1c1830"/><circle cx="214" cy="104" r="8" fill="#c9d2df"/><circle cx="214" cy="104" r="3" fill="#44526d"/></g></svg>'''

def zemin():
    rnd=random.Random(6)
    o=R(0,UST,W,ALT-UST,'sky')
    o+='<g class="yildiz" aria-hidden="true">'
    for r in(1.4,2,2.7):o+=''.join(C(rnd.randrange(10,W),rnd.randrange(26,230),r) for _ in range(34))
    o+='</g><g aria-hidden="true">'+C(446,170,66,'gunes')
    bulut='M0 40h150a24 24 0 0 0 -6 -47a38 38 0 0 0 -70 -12a30 30 0 0 0 -50 16a22 22 0 0 0 -24 43z'
    for x,y,k in((30,96,.8),(640,92,1),(1640,110,1),(2060,92,.75),(2480,120,1.1),(3000,96,1),(3420,128,.8),(3880,100,1)):o+=f'<path class="bulut" transform="translate({x} {y}) scale({k})" d="{bulut}"/>'
    # uzak: Ankara'nin silueti
    d=f'M0 {T}V330'
    x=0
    while x<W:
        g=rnd.choice((50,60,70,80));h=rnd.randrange(270,390);d+=f'V{h}h{g}';x+=g
    d+=f'V{T}z'
    o+=P(d,'uzak')
    simge=''
    # Atakule, Kocatepe, Anitkabir, Kale
    simge+=G(700,T,P('M-9 0V-250h18V0zM-34 -250l10 -26h48l10 26q-34 14 -68 0zM-20 -276q20 -26 40 0zM-3 -296h6v-34h-6z'))
    simge+=G(1700,T,P('M-60 0V-150q0 -52 60 -56q60 4 60 56V0zM-3 -206h6v-20h-6zM-86 0V-250l7 -30 7 30V0zM72 0V-250l7 -30 7 30V0z'))
    simge+=G(2580,T,P('M-100 0V-140h200V0zM-112 -140h224v-18h-224z'))
    simge+=G(3340,T,P('M-150 0V-120l40 -30v-22h14v12h14v-12h14v12h14v-12h14v30l50 -20v-34h12v10h12v-10h12v10h12v-10h12v60l40 40V0z')+P('M30 -206v-44h3v8l30 9 -30 9v18z'))
    o+=f'<g class="uzak">{simge}</g>'
    d=f'M0 {T+4}V430';x=0
    while x<W:
        g=rnd.choice((70,90,110));h=rnd.randrange(396,452);c=rnd.random()
        d+=f'V{h}'+(f'l{g/2} -22 {g/2} 22' if c<.45 else f'h{g}');x+=g
    o+=P(d+f'V{T+4}z','orta')+'</g>'
    o+=R(0,496,W,40,'kaldirim')+R(0,532,W,8,'bordur')+R(0,540,W,ALT-540,'yol')
    o+='<g aria-hidden="true">'+f'<path class="derz" d="{"".join(f"M{i*75} 496v36" for i in range(1,W//75+1))}"/>'
    o+=f'<path class="seritcizgi" d="M20 610H{W}"/>'
    o+=''.join(R(2558+i*24,546,14,128,'gecit',2) for i in range(6))+'</g>'
    return o
def sokak(s):
    o=zemin()
    o+=bacadan(16,s)+nobet(10,s)+cati(312,s)+tramvay(302,s)+durak(628,s)+kahve(866,s)+plaka(880,s)
    ek=kuzgo(1222,s)
    o+=saha(1384,s)+sarnic(1712,s)+kutu(1920,s)+fenerkule(2168,s)+sehir(2374,s)+refleks(2582,s)
    o+=carsi(s)+'<g aria-hidden="true">'+kamyon(3340)+'</g>'+yaris(1700,s)+ek
    svg=f'<svg class="sahne" viewBox="0 {UST} {W} {ALT-UST}" role="group" aria-label="{s["sahne"]}">{o}</svg>'
    kus='<div class="layer06" aria-hidden="true"><div class="bird"><div class="torso"><img alt="" src="/portal/brand/kuzgo-gamer.webp" width="125" height="203"></div><div class="face"><img alt="" src="/portal/brand/kuzgo-gamer.webp" width="125" height="203"><svg viewBox="0 0 125 203" class="blink" fill="#10132c"><ellipse cx="58" cy="47" rx="14" ry="13"/><ellipse cx="83" cy="39" rx="10" ry="9"/><path d="M48 46q10 6 20-1m8-6q7 4 13-1" stroke="#516597" stroke-width="1.8" fill="none"/></svg></div></div></div>'
    ad,adres=s['yer']['dolmus']
    return f'<div class="avenue">{svg}{kus}<a href="{adres}" id="shuttle" aria-label="{s["dolmus"]}" tabindex="-1">{OTOBUS}</a></div>'

TR=dict(bacadan='Tam Bacadan',nobet='Günün Nöbeti',kimlik='KİMLİK',kurye='Çatı Kuryesi',harf='KELİME',kelime='Kelime Rotası',dolmus='Mahalle Dolmuşu',kahve='Kahve Masası',okey='Okey',tavla='Tavla',mangala='Mangala',satranc='Satranç',plaka='Plaka Kapışması',il1='İZMİR',il2='ANKARA',ne='Ne oynasam?',gak='Gak! Bunu oyna:',ilkoneri=('Tavla','/tavla-oyna/'),oyna='Oyna',baska='Başka oyun',baskaad='Başka bir oyun öner',kuzgo='Kuzgo, bana bir oyun öner',mahalle='Mahalle Maçı',sarnic='Fener ve Poyraz',kutu='Kutu Kapışması',merdiven='Bilgi Merdiveni',sehir='Şehir Dedektifi',refleks=('Yıldırım','Refleks'),sekerci='Şekerci Dükkânı',kedi='Kedi Kuyruğu',salkim='Salkım Saçak',kazi='Kazı Var',kozbekci='Közbekçi',eslestir='Çiftini Bul',isiklar='Işıkları Söndür',serit='Şerit Kaçışı',sahne='Oyun mahallesi')
EN=dict(TR,bacadan='Chimney Crow',nobet='Daily Shift',kimlik='ID CARD',kurye='Rooftop Courier',harf='PUZZLE',kelime='Word Route',dolmus='Minibus Driver',kahve='Game Café',tavla='Backgammon',satranc='Chess',plaka='Plate Challenge',ne='What to play?',gak='Caw! Try this!',ilkoneri=('Backgammon','/en/tavla-oyna/'),oyna='Play',baska='Another',mahalle='Street Football',sarnic='Fener and Poyraz',kutu='Box Battle',merdiven='Quiz Ladder',sehir='City Detective',refleks=('Lightning','Reflexes'),sekerci='Candy Shop',kedi='Cat Parade',salkim='Grape Harvest',kazi='Dig Site',eslestir='Memory Match',isiklar='Lights Off',serit='Lane Escape')
BOLGE=dict(tr=(('nobet','Çatılar'),('okey','Kahve'),('mahalle','Saha'),('kutu','Stüdyo'),('sekerci','Çarşı')),en=(('nobet','Rooftops'),('okey','Café'),('mahalle','Pitch'),('kutu','Studio'),('sekerci','Market')))
def yaz(dosya,s,dil):
    global PARCA
    PARCA=json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'parca.json')))
    yol=os.path.join(KOK,dosya);h=open(yol,encoding='utf8').read()
    s=dict(s,yer={m[0]:(m[2],m[1]) for m in re.findall(r'<a class="spot" id="yer-([^"]*)" href="([^"]*)" aria-label="([^"]*)"',h)})
    for k,d in(('sahne',r'<svg class="sahne"[^>]*aria-label="([^"]*)"'),('kuzgo',r'id="kuzgo"[^>]*aria-label="([^"]*)"'),('baskaad',r'id="oneriBaska"[^>]*aria-label="([^"]*)"')):s[k]=re.search(d,h)[1]
    s['yer'].setdefault('bacadan',('Chimney Crow' if dil=='en' else 'Tam Bacadan','/en/tam-bacadan/' if dil=='en' else '/tam-bacadan/'));assert len(s['yer'])==24
    i=h.index('<div class="avenue">');j=h.index('<p class="gizli" id="kuzgoDuyuru"')
    yeni=sokak(s);h=h[:i]+yeni+'</div>'+h[j:]
    h=re.sub(r'(<div class="stops"[^>]*>).*?</div>',lambda m:m[1]+''.join(f'<button type="button" data-stop="{a}" aria-pressed="{"true" if k==0 else "false"}">{b}</button>' for k,(a,b) in enumerate(BOLGE[dil]))+'</div>',h,count=1,flags=re.S)
    open(yol,'w',encoding='utf8').write(h);print(dosya,len(yeni)//1024,'KB')
if __name__=='__main__':yaz('index.html',TR,'tr');yaz('en/index.html',EN,'en')
