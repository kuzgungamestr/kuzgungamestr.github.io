#!/usr/bin/env python3
# Kuzgun Games arama denetimi. Kullanim: python3 arama-denet.py KLON [yol ...]
# HATA varsa cikis kodu 1. Ag kullanmaz, yalniz depodaki dosyalara bakar.
import json, os, re, sys
from html.parser import HTMLParser

KOK = 'https://kuzgungames.com.tr'
SES = {'script', 'style', 'svg', 'template'}

class Sayfa(HTMLParser):
    def __init__(s):
        super().__init__(convert_charrefs=True)
        s.meta = {}; s.title = ''; s.canon = None; s.h1 = []; s.h2 = []; s.link = []; s.img = []
        s.ld = []; s.lang = None; s.metin = []; s.yigin = []; s.buf = None; s.js = []; s.css = []
    def handle_starttag(s, t, a):
        a = dict(a)
        if t == 'html': s.lang = a.get('lang')
        if t == 'meta': s.meta[(a.get('name') or a.get('property') or '').lower()] = a.get('content') or ''
        if t == 'link':
            if a.get('rel') == 'canonical': s.canon = a.get('href')
            if a.get('rel') == 'stylesheet': s.css.append(a.get('href'))
        if t == 'a' and a.get('href'): s.link.append(a['href'])
        if t == 'img': s.img.append(a)
        if t == 'script' and a.get('src'): s.js.append(a['src'])
        if t == 'br' and s.buf is not None: s.buf += ' '
        if t in ('meta', 'link', 'img', 'br', 'input', 'source', 'hr', 'path', 'rect', 'circle', 'use'): return
        s.yigin.append((t, a.get('type')))
        if t in ('title', 'h1', 'h2') and not any(x[0] == 'svg' for x in s.yigin): s.buf = ''
        if t == 'script' and a.get('type') == 'application/ld+json': s.buf = ''
    def handle_data(s, d):
        if s.buf is not None: s.buf += d
        elif not any(x[0] in SES for x in s.yigin): s.metin.append(d)
        if s.yigin and s.yigin[-1][0] in ('h1', 'h2'): s.metin.append(d)
    def handle_endtag(s, t):
        if s.buf is not None and t in ('title', 'h1', 'h2', 'script'):
            v = ' '.join(s.buf.split())
            if t == 'title': s.title = s.title or v
            elif t == 'script': s.ld.append(v)
            else: getattr(s, t).append(v)
            s.buf = None
        for i in range(len(s.yigin) - 1, -1, -1):
            if s.yigin[i][0] == t: del s.yigin[i:]; break

def oku(yol):
    p = Sayfa(); p.ham = open(yol, encoding='utf8').read(); p.feed(p.ham); return p

def dosya(k, u):
    u = re.sub(r'[?#].*', '', u.replace(KOK, ''))
    if not u.startswith('/'): return None
    f = os.path.join(k, u.lstrip('/'))
    return os.path.join(f, 'index.html') if u.endswith('/') else f

def main():
    k = sys.argv[1]; secili = set(sys.argv[2:]); hata = uyari = 0
    harita = re.findall(r'<loc>(.*?)</loc>', open(k + '/sitemap.xml', encoding='utf8').read())
    robots = open(k + '/robots.txt', encoding='utf8').read()
    sayfalar = {}
    for d, alt, ds in os.walk(k):
        alt[:] = [x for x in alt if not x.startswith('.') and x not in ('node_modules', 'tests')]
        for f in ds:
            if f.endswith('.html'):
                y = os.path.relpath(os.path.join(d, f), k)
                u = '/' + (y[:-10] if y.endswith('index.html') else y)
                sayfalar[u] = oku(os.path.join(k, y))
    gelen = {}
    for u, p in sayfalar.items():
        for l in p.link:
            v = re.sub(r'[?#].*', '', l.replace(KOK, ''))
            if v.startswith('/') and v != u: gelen.setdefault(v, set()).add(u)
    acik = {u: p for u, p in sayfalar.items() if 'noindex' not in p.meta.get('robots', '')}
    basliklar, aciklar = {}, {}
    for u, p in acik.items():
        if p.canon and p.canon != KOK + u: continue  # asil sayfaya bagli kopya sayilmaz
        basliklar.setdefault(p.title, []).append(u); aciklar.setdefault(p.meta.get('description', ''), []).append(u)
    genel = []
    if 'Sitemap: ' + KOK + '/sitemap.xml' not in robots: genel.append(('HATA', 'robots.txt site haritasini gostermiyor'))
    if re.search(r'^Disallow:\s*/\s*$', robots, re.M): genel.append(('HATA', 'robots.txt butun siteyi kapatiyor'))
    for h in harita:
        u = h.replace(KOK, '')
        if u not in sayfalar: genel.append(('HATA', 'site haritasinda olmayan sayfa: ' + u))
        elif u not in acik: genel.append(('HATA', 'site haritasinda noindex sayfa: ' + u))
    for c, m in genel: print(c, m); hata += c == 'HATA'
    for u, p in sorted(acik.items()):
        if secili and u.strip('/') not in secili: continue
        r = []; H = lambda m: r.append(('HATA', m)); U = lambda m: r.append(('UYARI', m))
        oyun = KOK + u in harita
        if p.canon and p.canon != KOK + u and not oyun: continue  # bilerek baska sayfaya bagli kopya
        if not oyun: H('Google\'a acik ama site haritasinda yok (ya ekle ya noindex yap)')
        if p.lang != 'tr': H('html lang="tr" yok')
        n = len(p.title)
        if not n: H('baslik yok')
        elif not 25 <= n <= 65: U(f'baslik {n} harf (25-65 iyi)')
        if len(basliklar.get(p.title, [])) > 1: H('ayni baslik: ' + ', '.join(basliklar[p.title]))
        a = p.meta.get('description', ''); n = len(a)
        if not n: H('aciklama yok')
        elif not 90 <= n <= 165: U(f'aciklama {n} harf (90-165 iyi)')
        if n and len(aciklar.get(a, [])) > 1: H('ayni aciklama: ' + ', '.join(aciklar[a]))
        if p.canon != KOK + u: H(f'canonical {p.canon}')
        if 'width=device-width' not in p.meta.get('viewport', ''): H('telefon viewport satiri yok')
        if not p.h1: H('h1 yok')
        s = len(' '.join(p.metin).split())
        if s < 120: U(f'JavaScript olmadan {s} kelime var (en az 120)')
        if not any('nasıl oynan' in x.lower() for x in p.h2) and oyun and u.count('/') == 2 and u not in ('/yayinci-oyunlari/', '/kuzgo-not/', '/'): U('"nasil oynanir" h2 basligi yok')
        ic = {re.sub(r'[?#].*', '', l) for l in p.link if l.startswith('/')}
        if len([x for x in ic if x != u]) < 3 and u != '/': U(f'{len(ic)} site ici baglanti (en az 3)')
        for l in ic:
            f = dosya(k, l)
            if f and not os.path.exists(f) and not os.path.exists(os.path.join(f, 'index.html')): H('kirik baglanti ' + l)
        g = gelen.get(u, set())
        if u != '/' and '/' not in g: U('ana sayfadan <a href> ile gelinmiyor')
        if len(g) < 2 and u != '/': U(f'yalniz {len(g)} sayfa buraya baglaniyor')
        for i in p.img:
            if 'alt' not in i: H('alt yazisi yok: ' + (i.get('src') or '')[:50])
        for x in ('og:title', 'og:description', 'og:image', 'og:url'):
            if not p.meta.get(x): U(x + ' yok')
        o = p.meta.get('og:image', '')
        if o and dosya(k, o) and not os.path.exists(dosya(k, o)): H('og:image dosyasi yok')
        tur = []
        for j in p.ld:
            try:
                v = json.loads(j); tur.append(v.get('@type')); 
                if v.get('url') and u != '/' and v['url'] != KOK + u: H('JSON-LD url yanlis')
            except Exception: H('JSON-LD bozuk')
        if not tur: U('yapisal veri (JSON-LD) yok')
        elif 'VideoGame' in tur: U('JSON-LD tek basina VideoGame, yanina WebApplication ekle')
        if re.search(r'subway surfers|minecraft|roblox|brawl stars|wordle|tetris|angry birds|candy crush|var mısın yok musun', p.ham, re.I): H('baskasinin oyun ya da program adi geciyor')
        t = sum(os.path.getsize(dosya(k, x)) for x in p.js + p.css if x and dosya(k, x) and os.path.exists(dosya(k, x))) // 1024
        if t > 450: U(f'js+css {t} KB')
        print(f'{"TAMAM" if not r else "     "} {u}  [{len(p.title)}/{len(a)} harf, {s} kelime, {t} KB]')
        for c, m in r: print('   ', c, m); hata += c == 'HATA'; uyari += c == 'UYARI'
    print(f'\n{hata} hata, {uyari} uyari'); sys.exit(1 if hata else 0)
main()
