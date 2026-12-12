# Rack İmparatorluğu

Tarayıcıda oynanan, Türkçe bir veri merkezi (data center) tycoon oyunu. Tek dosya (`index.html`), kütüphane yok.

## Çalıştırma
`index.html` dosyasını bir tarayıcıda aç. Kurulum gerekmez. İlerleme tarayıcının `localStorage` alanına kaydedilir.

## Özellikler
- 2 boyutlu salon, 8 rack türü, seviye ve bonus basamakları
- Güç, soğutma ve ağ altyapısı, çoklu salon ve site
- Müşteri sözleşmeleri, hizmet bazlı kapasite, Ar-Ge ağacı, personel
- Olaylar, günlük görevler, sezonlar, halka arz (prestij), başarımlar
- Çevrimdışı kazanç

## Dosyalar
- `index.html`: sayfa iskeleti
- `style.css`: tüm stiller
- `game.js`: oyun mantığı, çizim ve arayüz
- `tests/smoke.test.js`: otomatik duman testi (eski kayıt göçü, çoklu site, olaylar, görevler, kayıt gidiş-dönüşü, halka arz)

## Geliştirme
```
npm install
npm test        # testleri çalıştırır
npm run check   # game.js sözdizimi kontrolü
```
Oyunu denemek için `index.html` dosyasını tarayıcıda açmak yeterli.

## Cihaz kataloğu

`catalog.js` oyundaki tüm donanımı içerir: sunucular, GPU ve HPC sistemleri, depolama dizileri, ağ anahtarları,
güvenlik duvarları, UPS ve PDU, soğutma sistemleri. Marka ve model adlarının tamamı kurgusaldır. Teknik değerler
(U yüksekliği, watt, port ve kapasite, fiyat aralığı) gerçek veri merkezi donanım sınıflarından esinlenmiştir.

- Her rack tipi için 2 ila 5 model seçilebilir (boş kareye dokun, "Modeller").
- Ağ kapasitesi `min(hat kapasitesi, anahtar kapasitesi)` olarak hesaplanır. Eski kayıtlar için mevcut hat kapasitesi
  bir kez "devir" anahtar kapasitesi sayılır.
- Menü sekmesinde tüm katalog kategori kategori listelenir.
