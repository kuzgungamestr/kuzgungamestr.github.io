import json,random,unicodedata,datetime
from pathlib import Path
packs=[
("Kış gecesi",[("KARDELEN","Kar erimeden açabilen beyaz çiçek."),("AYAZ","Açık havadaki keskin, kuru soğuk."),("KIZAK","Kar üzerinde kaymak için kullanılan araç."),("ATKI","Boynu soğuktan koruyan uzun örgü."),("SOBA","Odayı ısıtan, yakıtla ya da elektrikle çalışan araç."),("BUZUL","Yıllarca birikmiş karın oluşturduğu büyük buz kütlesi.")]),
("Deniz kıyısı",[("MARTI","Sahilde sık görülen, uzun kanatlı beyaz kuş."),("İSKELE","Teknelerin yanaştığı, suya uzanan yapı."),("MERCAN","Renkli iskeletler oluşturan deniz canlısı."),("YELKEN","Rüzgârın gücüyle tekneyi ilerleten bez."),("KUMSAL","Deniz kenarındaki kumlu alan."),("DALGA","Suyun yüzeyindeki yükselip alçalan hareket.")]),
("Sabah sofrası",[("ZEYTİN","Yağı da çıkarılan, siyah ya da yeşil küçük meyve."),("PEYNİR","Sütün mayalanmasıyla elde edilen kahvaltılık."),("REÇEL","Meyvelerin şekerle kaynatılmasıyla hazırlanır."),("SİMİT","Susamlı, halka biçiminde hamur işi."),("TEREYAĞI","Süt yağından yapılan, ekmeğe sürülen ürün."),("ÇAY","Demlenip ince belli bardakta sıkça içilen içecek.")]),
("Doğa yürüyüşü",[("PATİKA","Ormanda yürümek için kullanılan dar yol."),("ÇINAR","Geniş yapraklı, çok uzun ömürlü ağaç."),("ŞELALE","Yüksekten aşağı dökülen akarsu."),("KARINCA","Yuva yapan küçük, çalışkan böcek."),("ORMAN","Çok sayıda ağacın oluşturduğu doğal alan."),("KARTAL","Keskin görüşüyle bilinen büyük yırtıcı kuş.")]),
("Gökyüzü",[("GEZEGEN","Bir yıldızın çevresinde dolanan gök cismi."),("YILDIZ","Kendi ışığını üreten sıcak gök cismi."),("TELESKOP","Uzak gök cisimlerini gözlemlemeye yarayan araç."),("YÖRÜNGE","Bir cismin başka bir cisim çevresinde izlediği yol."),("UYDU","Bir gezegenin çevresinde dönen doğal ya da yapay cisim."),("BULUT","Gökyüzündeki su damlacıkları veya buz tanecikleri kümesi.")]),
("Mutfak işi",[("KEVGİR","Suyu süzmek için kullanılan delikli mutfak gereci."),("TENCERE","Yemek pişirilen kapaklı derin kap."),("RENDE","Sebzeyi veya peyniri küçük parçalara ayıran gereç."),("FIRIN","Kapalı sıcak ortamda pişirmeye yarayan araç."),("KASE","Çorba veya yoğurt konan çukur kap."),("MERDANE","Hamuru inceltmek için yuvarlanan silindir.")]),
("Eski mahalle",[("BAKKAL","Günlük gıda ve ihtiyaç ürünlerinin satıldığı küçük dükkân."),("SOKAK","Binaların arasında uzanan daha dar yol."),("ÇARŞI","Dükkânların toplandığı alışveriş bölgesi."),("AVLU","Bir binanın yanında veya içinde kalan açık alan."),("FENER","Elde taşınabilen ya da asılan aydınlatma aracı."),("PENCERE","Binanın dışarıyı görmeye ve ışık almaya yarayan açıklığı.")]),
("Yolculuk",[("BAVUL","Yolculukta eşya taşımaya yarayan çanta."),("BİLET","Bir taşıta binme veya etkinliğe girme hakkını gösterir."),("PERON","Trenlerin yolcu aldığı istasyon bölümü."),("HARİTA","Bir bölgenin küçültülmüş çizimi."),("KÖPRÜ","İki yakayı veya yol kesimini birbirine bağlayan yapı."),("PUSULA","Yön bulmaya yarayan, mıknatıslı ibreli araç.")]),
("Kütüphane",[("ROMAN","Uzun, kurmaca olay örgüsüne sahip edebî eser."),("YAZAR","Kitap veya yazı kaleme alan kişi."),("SAYFA","Bir kitabın numaralanan yüzlerinden biri."),("KAPAK","Kitabın dışını koruyan bölüm."),("RAF","Kitapların dizildiği yatay yüzey."),("SÖZLÜK","Kelimelerin anlamlarını açıklayan başvuru kitabı.")]),
("Bahçe",[("FİDAN","Yeni yetişmeye başlamış genç ağaç."),("TOHUM","Bitkinin çoğalmasını sağlayan üreme yapısı."),("ÇİMEN","Yeri örten kısa yeşil ot."),("TIRMIK","Toprağı düzeltmeye ve yaprak toplamaya yarayan dişli araç."),("LALE","Soğanlı, ilkbaharda açan kadeh biçimli çiçek."),("SULAK","Yeterince suyu bulunan veya bol su tutan yer.")]),
("Atölye",[("ÇEKİÇ","Çivi çakmaya yarayan saplı alet."),("TORNAVİDA","Vidayı sıkıp gevşetmeye yarayan el aleti."),("METRE","Uzunluk ölçmek için kullanılan şerit araç."),("PENSE","Tel ve küçük parçaları tutmaya yarayan mafsallı alet."),("ZIMPARA","Pürüzlü yüzeyleri düzeltmek için kullanılan aşındırıcı."),("ÇİVİ","Bir yüzeye vurularak çakılan sivri metal parça.")]),
("Spor günü",[("MİNDER","Bazı spor dallarında yere serilen yumuşak altlık."),("RAKET","Tenis gibi oyunlarda topa vurulan saplı araç."),("POTA","Basketbolda topun içinden geçtiği çemberli hedef."),("HAKEM","Maç kurallarının uygulanmasını sağlayan görevli."),("FİLE","Voleybolda iki tarafı ayıran ağ."),("MADALYA","Başarı karşılığında verilen, boyna takılabilen ödül.")]),
("İstasyon",[("LOKOMOTİF","Vagonları çekmeye yarayan demiryolu taşıtı."),("VAGON","Treni oluşturan ve yolcu ya da yük taşıyan bölüm."),("RAY","Tren tekerleklerinin üzerinde ilerlediği çelik hat."),("SİNYAL","Geçiş izni veya uyarı veren işaret."),("TREN","Demiryolunda ilerleyen birbirine bağlı taşıt dizisi."),("MAKAS","Demiryolunda bir hattan diğerine geçiş sağlayan düzenek.")]),
("Meyve sepeti",[("KARPUZ","Yeşil kabuklu, kırmızı sulu yaz meyvesi."),("KİRAZ","Genellikle kırmızı, saplı ve tek çekirdekli küçük meyve."),("ARMUT","Alt kısmı geniş, üstü dar biçimli meyve."),("NAR","İçinde çok sayıda kırmızı tane bulunan meyve."),("ÜZÜM","Salkım hâlinde yetişen küçük taneli meyve."),("KAYISI","Turuncu renkli, tek çekirdekli yaz meyvesi.")]),
]
def cells(word,x,y,d):
 return [(x+i*(d==0),y+i*(d==1),c) for i,c in enumerate(word)]
def layout(words,seed):
 rng=random.Random(seed); best=None
 for attempt in range(900):
  order=list(range(len(words)))
  if attempt%3==0: order.sort(key=lambda j:-len(words[j][0]))
  else:rng.shuffle(order)
  board={};used={};places=[]
  def place(j,x,y,d):
   for a,b,c in cells(words[j][0],x,y,d):
    board[(a,b)]=c;used.setdefault((a,b),set()).add(d)
   places.append((j,x,y,d))
  d=attempt%2;place(order.pop(0),0,0,d)
  while order:
   candidates=[]
   for j in order:
    w=words[j][0]
    for (a,b),letter in list(board.items()):
     for i,c in enumerate(w):
      if c!=letter:continue
      for d in (0,1):
       if d in used[(a,b)]:continue
       x,y=a-i*(d==0),b-i*(d==1);coords=cells(w,x,y,d)
       before=(x-(d==0),y-(d==1));after=(x+len(w)*(d==0),y+len(w)*(d==1))
       if before in board or after in board:continue
       overlaps=0;ok=True
       for X,Y,C in coords:
        pos=(X,Y)
        if pos in board:
         if board[pos]!=C or d in used[pos]:ok=False;break
         overlaps+=1
        elif any(p in board for p in [(X+(d==1),Y+(d==0)),(X-(d==1),Y-(d==0))]):ok=False;break
       if not ok or not overlaps:continue
       pts=list(board)+[(X,Y) for X,Y,C in coords]
       wdt=max(x for x,y in pts)-min(x for x,y in pts)+1;hgt=max(y for x,y in pts)-min(y for x,y in pts)+1
       if max(wdt,hgt)>12:continue
       score=wdt*hgt+abs(wdt-hgt)*2-overlaps*20+rng.random()*18
       candidates.append((score,j,x,y,d))
   if not candidates:break
   _,j,x,y,d=min(candidates);place(j,x,y,d);order.remove(j)
  if order:continue
  minx=min(x for x,y in board);miny=min(y for x,y in board);W=max(x for x,y in board)-minx+1;H=max(y for x,y in board)-miny+1
  score=W*H+max(W,H)*5
  if best is None or score<best[0]:
   best=(score,W,H,[(j,x-minx,y-miny,d) for j,x,y,d in places])
  if best[0]<95:break
 if not best:raise ValueError(words)
 _,W,H,places=best;places.sort(key=lambda e:(e[2],e[1],e[3]))
 nums={};entries=[]
 for j,x,y,d in places:
  num=nums.setdefault((x,y),len(nums)+1);w,clue=words[j]
  entries.append(dict(id=f"{num}{'Y' if d==0 else 'D'}",num=num,x=x,y=y,dir="across" if d==0 else "down",answer=w,clue=clue))
 return dict(w=W,h=H,entries=entries)
res=[]
for i,(theme,words) in enumerate(packs):
 p=layout(words,20261224+i);p['theme']=theme;p['id']=i;res.append(p);print(i,theme,p['w'],p['h'])
(Path(__file__).resolve().parents[2] / 'kelime-bulmaca/puzzles.js').write_text('/* Original curated Turkish clues and verified crossword layouts. */\nconst PUZZLES='+json.dumps(res,ensure_ascii=False,separators=(',',':'))+';\n',encoding='utf8')
