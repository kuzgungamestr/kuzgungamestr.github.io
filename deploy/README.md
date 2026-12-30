# Kuzgun Online · İnternet sürümü

Görev kg-kuzgun-online. Genel giriş https://kuzgungames.com.tr/online/ üzerinden yapılır. Sayfalar online/ içinde, yerel referans sunucusu ve otomasyon portal/online/ içindedir. Üretimde Node sunucusu gerekmez.

Sunucu Supabase üzerinde kuzgun-online-v1 işlevini kullanır. deploy/ko.sql yalnız ilk kurulum içindir. Mevcut kurulumda yeniden çalıştırmayın. Yeni değişikliklerde yeni göç ekleyin. Tarayıcının RPC erişimi yoktur. Sunucu anahtarları yalnız işlev ortamından gelir. Girişte takma ad ve tarayıcıya ait misafir anahtarı kullanılır. Sıralama ve ödül yoktur.

Kutu hamlelerini işlev sunucuda yeniden hesaplar. Fener ve Poyraz sunucu simülasyonu, iki bağlantı arasında Realtime ve yeniden bağlanma için Postgres durum kaydı kullanır. Son kayıt ile bağlantı kaybı arasında birkaç saniyelik hareket tekrarı olabilir. Ücretsiz kota ve eşzamanlı oyuncu sayısı izlenmelidir.

Depo kökünde python deploy/gen.py fizik ve kutu modülünü hazırlar. python deploy/build.py istemciyi hazırlar. online/stage.html kaynak dosyası ayrıca korunur. Fener ve Poyraz HTML sürümü değişirse sunucu, sahne, köprü ve SHA-256 kontrolünü birlikte doğrulayın. Tek başına özeti güncellemeyin.

Python Playwright kuruluyken yerel istemci ve üretim sunucusunu denemek için python deploy/qa.py çalıştırılır. LIVE=1 gerçek Pages adresini kullanır. FP=1 yalnız ortak oyunu dener. Bu betik test ortamındaki HTTPS_PROXY ve CHROME değişkenlerini kullanır. Test bağlantısı için yerel vekil sertifikası istisnası vardır. Otomasyon gerçek misafir profilleri oluşturur, oyuncu ölçümü değildir.
