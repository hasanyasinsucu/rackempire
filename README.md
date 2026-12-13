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

## Kabin, cihaz ve bölge salonları

- Salon karesi artık bir **kabin** (12U, 24U, 42U, 48U). Kabini satın alırsın, içine katalogdaki cihazlardan U yüksekliği kadar yerleştirirsin. Kabin büyütülebilir.
- Üretim, güç ve ağ yükü cihazlardan gelir. Bir cihazın ağırlığı `U / 12`dir: 12U'luk bir kabin dolusu cihaz, eski sürümdeki tek rack ile aynı ekonomiyi verir. Seviye ve onarım her cihaza aittir; kabinden toplu yükseltme yapılır.
- Cihaz ekleme ekranı hizmet türüne göre sekmelidir; arama, "sığanlar", "alabildiklerim" filtreleri ve "Doldur" düğmesi vardır. Her cihaz türü kendi görseliyle çizilir (`drawDev`).
- Dünya bölgesi açmak kendi salonunu açar: ayrı altyapı, kabin ve cihaz yönetimi. Bölge bonusları global kalır.
- Eski kayıtlar açılışta migrate edilir: her eski rack 12U'luk kabin içinde tek (12U) cihaza dönüşür.

## Şehirler ve salonlar

Oyun açılışında şirket adıyla birlikte başlangıç şehri seçilir. Yapı: şehir, şehrin salonları, salonların kabinleri, kabinlerin cihazları.

Her şehrin değerleri gerçek dünyadaki internet ve fiziksel altyapıdan esinlenmiştir (`catalog.js` içindeki `CITIES`): IX noktası ve bant genişliği çarpanı, denizaltı kablo erişimi, elektrik fiyatı, iklim (PUE ve sıcaklık), arazi maliyeti, şebeke güvenilirliği ve deprem riski. Değerler oyun için yaklaşık hale getirilmiştir.

- Başlangıç şehri ücretsizdir ve bölge bonusu vermez, sadece kendi çarpanlarını getirir.
- Diğer şehirler itibar ve parayla açılır, her biri kendi salonuyla başlar. Bulunduğun şehirde "Yeni salon" ile ek salon açarsın.
- Üstteki sekmelerde şehirler, yanlarında seçili şehrin salonları görünür. ⓘ düğmesi şehrin etkilerini ve salonlarını gösterir.
- Deprem, şebeke kesintisi ve sıcak hava olaylarının ihtimali şehre göre değişir.

## Donanım kademeleri

Cihazlar artık 250 seviye yerine bileşen kademeleriyle yükselir: işlemci, RAM ve depolama (her biri 10 kademe) ve güç kaynağı (5 kademe, güç tüketimini azaltır). Motor, kademeyi eski 1..250 seviye ölçeğine eşler, böylece ekonomi aynı kalır. Eski kayıtlar ilk açılışta otomatik dönüştürülür (`v:3`).

Organik talep artık etkin kapasiteye (altyapı sınırlamasından sonra) bağlıdır. Altyapı yetmediğinde yükseltmek talebi büyütüp doluluğu şişirmez. Otomatik büyüme, altyapı darboğazı olan salonda önce güç, soğutma ve ağ (anahtar dahil) kapasitesi satın alır.

## Cihaz görselleri

Katalogdaki 125 cihazın her biri için önceden çizilmiş, animasyonlu (LED yanıp sönme, fan dönme) SVG ön yüz görseli `assets/dev/<id>.svg` altındadır.
Görseller `node tools/gen-art.js` ile üretilir (`tools/art-lib.js` ortak çizim araçları, `art-rack.js` rafa takılan cihazlar, `art-misc.js` trafo, chiller, kabin, kriyostat vb.).
Oyun görselleri tembel yükler; yüklenene kadar eski vektör çizim kullanılır. Kabin tuvalinde statik kare, kartlarda ve envanterde animasyonlu görsel görünür.

## İzometrik salon ve yakınlaştırma

Salon artık izometrik 2.5D çiziliyor: zemin eğik, kabinler dikey kutu, ön yüzde cihaz görselleri görünür.
Klavye: `1` `2` `3` yakınlaştırma seviyeleri, `0` sıfırlar (tüm salon), `+` `-` kademeli. Sağ alttaki düğmeler aynı işi görür.
Yakınlaşınca sürükleyerek gezilir; bir kabine dokununca kamera ona odaklanır. 1. seviyeden itibaren cihaz LED'leri yanıp söner.
Güç, soğutma, ağ ve yangın katmanları zemin düzleminde aynı görünümde çizilir.

## Rack adlandırma

Gerçek veri merkezlerindeki gibi sıralar harfle (A, B, C…), kolonlar numarayla (01, 02…) adlandırılır; kabin adı `A03` gibi. Tam konum kodu `ŞEHİR+salon-A03` biçimindedir (örn. `IST1-A03`). Zeminin kenarlarında sıra harfleri ve kolon numaraları, kabinin ön yüzünde ve kartında adı görünür.
Bir kabin seçilince önünde kalıp onu kapatan kabinler silikleşir.

Döndürme: `←` `→` (veya `Q` `E`) 90° döndürür, yakınlaştırma düğmelerinin yanındaki ↶ ↷ aynı işi yapar; "Genel" görünümde yatay sürükleyerek serbestçe çevrilir ve bırakınca en yakın 90°'ye oturur. Kabinlerin ön yüzü güneye bakar; döndürünce yan ve arka yüzler görünür.

## Denge simülasyonu

`npm run sim -- <saat>` oyunu hızlandırıp basit bir botla oynatır ve 10 dakikada bir nakit, gelir, gider, müşteri, cihaz ve aşırı yüklü hizmet sayısını yazar. Ekonomi değişikliklerinden sonra eğrinin kırılıp kırılmadığına bakmak için kullanılır.

### Ekonomi dengesi (pazar doygunluğu)

Organik talep artık kapasiteyle değil pazarla sınırlı: her hizmetin pazarı itibar, salon sayısı ve pazarlamayla büyür; üst kademe hizmetlerin (CDN, GPU, HPC, kuantum) pazarı daha yüksek itibar eşiğinde açılır (`MKRK`). Kapasite pazardan büyükse fazlası boşta kalır, madencilik gelirinde de zorluk tavanı vardır. Gelirin yaklaşık %25-30'u "işletme" gideri olarak (kira, lisans, vergi) düşer. Simülasyonda yaklaşık 1 saatte 6 bin, 2 saatte 100 bin, 6 saatte 1 milyon $/sn.

## Yol haritası

Salon sekmesinin üstünde sıradaki hedef görünür (15 adımlık zincir: ilk sözleşmeden "Bulut imparatoru"na). Her hedef nakit ve Ar-Ge ödülü verir; karta dokununca tüm liste açılır. İlerleme kayıtta `goal` alanında tutulur.

### Otomasyon bedeli

Otomatik yükseltme, ekleme, altyapı ve imza harcamalarına %15 yönetim ücreti biner (`AUTOFEE`). Elle yönetmek daha ucuzdur; otomasyon zaman kazandırır. Toplam ücret `S.stats.autofee` içinde tutulur ve 90 saniyede bir bildirilir.

## Salon öğeleri
Duvar, sıcak/soğuk koridor, sensör, yangın (sprinkler, gaz, duman dedektörü, söndürücü), ekipman (trafo, UPS, jeneratör, CRAC…) ve kablo tavaları salonda çizilir; üstteki çiplerle tek tek açılıp kapanır (`S.vw`). Kabin yüksekliği U ile orantılıdır (`cabHz`).
