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
