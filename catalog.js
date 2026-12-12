/* Rack İmparatorluğu cihaz kataloğu.
 * Tüm marka ve model adları kurgusaldır. Teknik değerler (U yüksekliği, watt, port, kapasite,
 * fiyat aralığı) gerçek veri merkezi donanım sınıflarından esinlenmiştir.
 * Alanlar: [id, kategori, marka, model, sınıf, U, tipik W, azami W, liste fiyatı $, garanti yıl, yıllık arıza %, özellikler] */
(function(g){
'use strict';
const CATS={srv:'Sunucu',gpu:'GPU sunucu',hpc:'HPC',asic:'Madenci',sto:'Depolama',edge:'Edge ve CDN',net:'Ağ anahtarı',sec:'Yönlendirici ve güvenlik',pwr:'Güç',cool:'Soğutma',qnt:'Kuantum',nic:'Ağ kartı ve DPU',cab:'Kablolama ve optik',mon:'Yangın ve izleme',enc:'Kabin ve aksesuar'};
const R=[
// Sunucular
['s1','srv','Orvanta','OV-110 Mini','Tek soketli 1U giriş sunucusu',1,140,350,2400,3,1.8,'1x16 çekirdek, 64 GB DDR5, 4x3.5" SATA, 2x1G, tek PSU'],
['s2','srv','Orvanta','OV-120 Edge','Tek soketli 1U NVMe sunucu',1,220,650,6800,3,1.6,'1x32 çekirdek, 256 GB DDR5, 10x NVMe, 2x25G'],
['s3','srv','Helion','HX-1200','Çift soketli 1U sunucu',1,420,1600,14500,5,1.4,'2x64 çekirdek, 1 TB DDR5, 10x NVMe, 2x25G, çift 1600W PSU'],
['s4','srv','Helion','HX-2400','Çift soketli 2U genel amaçlı sunucu',2,650,2000,22000,5,1.3,'2x96 çekirdek, 2 TB DDR5, 24x NVMe, 2x100G, 8 PCIe yuvası'],
['s5','srv','Brontix','BT-2U4N','2U dört düğümlü bulut ölçekli sunucu',2,1100,3000,38000,3,1.7,'4 düğüm, her biri 1x64 çekirdek, 512 GB, 6x NVMe, 2x25G'],
['s6','srv','Brontix','BB-10 Blade','10U blade şasi, 14 çift soketli blade',10,6200,16000,185000,5,1.1,'14 blade, 8x2200W Titanium PSU, 2x100G ağ modülü, şasi yönetimi'],
['s7','srv','Helion','HX-4800','Dört soketli 4U veritabanı sunucusu',4,1800,3200,78000,5,1.2,'4x60 çekirdek, 16 TB DDR5, 32x NVMe, 4x100G'],
['s8','srv','Brontix','BH-2U HCI','2U hiper yakınsak düğüm',2,800,1800,26000,5,1.3,'2x48 çekirdek, 1 TB, 12x NVMe yazılım tanımlı depolama, 2x100G'],
// GPU sunucular
['g1','gpu','Zephra','ZG-410','4U dört PCIe GPU çıkarım sunucusu',4,2200,3200,90000,3,1.5,'4x PCIe GPU (350W), 2x32 çekirdek, 1 TB, 2x200G'],
['g2','gpu','Zephra','ZG-880','8U sekiz GPU SXM eğitim sunucusu',8,10000,12500,420000,3,1.2,'8x SXM GPU (1000W), NVLink anahtarlı, 2 TB, 8x400G, boştayken ~2.9 kW'],
['g3','gpu','Zephra','ZG-880L','4U sıvı soğutmalı sekiz GPU sunucusu',4,11500,14000,470000,3,1.1,'8x SXM GPU, doğrudan çipe sıvı soğutma, 8x400G, kabin CDU gerekir'],
['g4','gpu','Zephra','ZR-72 Kabin','Kabin ölçekli 72 GPU sıvı soğutmalı sistem',42,110000,130000,3200000,3,0.9,'72 GPU tek NVLink alanı, 18 hesap tepsisi, 9 anahtar tepsisi, ~120 kW'],
// HPC
['h1','hpc','Aurelian','AC-1U','1U çift soket HPC düğümü',1,600,1100,19000,5,1.2,'2x128 çekirdek, 1.5 TB, 2x200G InfiniBand'],
['h2','hpc','Aurelian','AC-2U4N','2U dört düğümlü yoğun HPC',2,2800,4400,85000,5,1.3,'4 düğüm x 2x96 çekirdek, 4x200G, hava soğutmalı'],
['h3','hpc','Aurelian','AX-Kabin','Sıvı soğutmalı hesaplama kabini',42,70000,90000,1400000,5,0.9,'Doğrudan sıvı soğutma, 42U, çift 400G dokuma, ~80 kW'],
// Kuantum
['q1','qnt','Qubitra','QX-20','20 kübit süper iletken işlemci ve seyreltme soğutucusu',42,22000,30000,9000000,2,3.0,'10 mK soğutma, kontrol rafı, helyum devresi, hata düzeltme yazılımı'],
['q2','qnt','Qubitra','QX-100','100 kübit modüler kuantum düğümü',42,38000,52000,42000000,2,2.5,'Çok katlı seyreltme soğutucusu, 100 kübit, ağ bağlantılı kontrol rafları'],
// Madenciler
['a1','asic','Hashora','HA-200','Hava soğutmalı ASIC madenci',3,3500,3900,4200,1,4.0,'~200 TH/s, 3.5 kW, 4 fan, 1G'],
['a2','asic','Hashora','HA-335H','Su soğutmalı ASIC madenci',3,5300,5800,9800,1,3.0,'~335 TH/s, 5.3 kW, su bloğu, sessiz çalışma'],
['a3','asic','Hashora','HA-860I','Daldırma soğutmalı ASIC madenci',4,8900,9800,26000,2,2.2,'~860 TH/s, 8.9 kW, dielektrik sıvı için tasarlandı'],
// Depolama
['d1','sto','Kryvault','KV-N12','2U 12 diskli NAS',2,300,600,7500,3,1.0,'12x3.5" HDD, 288 TB ham, 2x25G, SMB/NFS'],
['d2','sto','Kryvault','KV-F24','2U NVMe tam flaş dizi, çift denetleyici',2,700,1100,320000,5,0.7,'24x NVMe, 737 TB ham, 3M IOPS, NVMe-oF, 4x100G'],
['d3','sto','Silvane','SJ-60','4U 60 diskli JBOD genişletme',4,750,1200,48000,3,1.3,'60x3.5" HDD, 1.5 PB ham, 4x SAS-4'],
['d4','sto','Cobaltis','CT-3 Bant','3U LTO-9 bant kütüphanesi',3,200,350,62000,3,0.6,'3 sürücü, 48 yuva, 864 TB doğal kapasite, 400 MB/s sürücü başına'],
['d5','sto','Kryvault','KV-S60 SAN','4U hibrit SAN, çift denetleyici',4,900,1500,95000,5,1.0,'60 bay, flaş önbellekli, FC 32G ve iSCSI 25G, 1 PB ham'],
['d6','sto','Silvane','SX-24 JBOF','2U NVMe genişletme kasası',2,350,600,28000,3,0.8,'24x NVMe, PCIe 5.0 bağlantı, 2x200G NVMe-oF'],
// Edge ve CDN
['e1','edge','Lumenet','LN-E1','1U edge sunucusu',1,180,400,4200,3,1.7,'1x16 çekirdek, 128 GB, 4x NVMe, 2x100G'],
['e2','edge','Pathwave','PW-C2','2U önbellek sunucusu',2,520,1300,19500,5,1.2,'1x64 çekirdek, 512 GB, 24x NVMe, 2x100G'],
['e3','edge','Pathwave','PW-C400','1U 400G akış sunucusu',1,450,900,16000,5,1.2,'1x48 çekirdek, 8x NVMe, 2x200G, TLS hızlandırma'],
// Ağ anahtarları
['n1','net','Vantryx','VX-248','1U yaprak anahtar 48x10G',1,140,300,6500,5,0.8,'48x10G + 4x100G yukarı bağlantı, 1.2 Tbps anahtarlama'],
['n2','net','Vantryx','VX-4825','1U ToR anahtar 48x25G',1,200,455,17500,5,0.7,'48x25G + 8x100G, 4 Tbps anahtarlama, EVPN-VXLAN'],
['n3','net','Vantryx','VS-32C','1U omurga anahtar 32x400G',1,700,1400,88000,5,0.6,'32x400G, 25.6 Tbps, çift PSU, ters hava akışı seçeneği'],
['n4','net','Vantryx','VC-64T','2U çekirdek anahtar 64x800G',2,1500,2850,310000,5,0.5,'64x800G, 51.2 Tbps, sıvı soğutma seçeneği'],
// Yönlendirici ve güvenlik
['f1','sec','Bastion','BF-1600','1U yeni nesil güvenlik duvarı',1,160,400,28000,3,0.9,'24 Gbps NGFW, 25G arayüz, MACsec'],
['f2','sec','Bastion','BF-4700','2U veri merkezi çekirdek güvenlik duvarı',2,1500,2500,380000,3,0.7,'1.4 Tbps, 400G arayüz, TLS çözme'],
['f3','sec','Pathwave','PR-8 Kenar','2U kenar yönlendirici',2,400,750,48000,5,0.8,'190 Gbps yönlendirme, tam internet tablosu, 100G arayüz'],
['f4','sec','Pathwave','PL-4 Denge','1U yük dengeleyici',1,250,500,22000,5,0.9,'100 Gbps L4/L7, TLS sonlandırma, anycast desteği'],
// Güç
['p1','pwr','Voltara','VU-10','6U rack UPS 10 kVA / 7 kW',6,300,700,9500,3,1.0,'Çift dönüşümlü, 3 faz giriş, genişletilebilir batarya'],
['p2','pwr','Voltara','VM-20','Modüler 3 faz UPS 20 kVA / 16 kW',24,500,1200,16500,3,0.8,'Çift dönüşümlü, %97 verim, 1+1 paralel, batarya dolabı ayrı'],
['p3','pwr','Voltara','PD-22','0U akıllı dikey PDU 22 kW',0,20,40,1800,5,0.3,'3 faz 415V, priz başına ölçüm, 42 çıkış'],
['p4','pwr','Voltara','TS-4','Statik transfer anahtarı (ATS)',2,60,120,6500,5,0.4,'Çift şebeke girişi, 4 ms geçiş'],
['x_trafo','pwr','Voltara','TR-Kuru','Kuru tip dağıtım trafosu',0,0,0,12000,10,0.2,'Orta gerilimden 400V a, %98.5 verim'],
['x_solar','pwr','Helioz','HS-Çatı','Çatı güneş paneli dizisi',0,0,0,18000,25,0.3,'Çatı veya arazi dizisi, evirici dahil'],
['x_tm','pwr','Voltara','TM-Merkez','Orta gerilim trafo merkezi',0,0,0,250000,10,0.2,'Orta gerilim şalt, koruma röleleri, SCADA'],
['x_yg','pwr','Voltara','HV-Hat','Yüksek gerilim bağlantı hattı',0,0,0,2500000,20,0.1,'Özel hat ve ölçü transformatörleri'],
['x_smr','pwr','Atomis','NANO-60','Küçük modüler reaktör (SMR)',0,0,0,900000000,40,0.1,'Pasif soğutmalı, 60 MW elektrik, kendi tesis alanı'],
['x_gen','pwr','Ferrox','FG-500','500 kVA dizel jeneratör',0,0,0,140000,5,0.8,'Otomatik devreye girme, 24 saat yakıt tankı'],
// Soğutma
['c1','cool','Cryora','CR-35','Hassas klima (CRAC)',6,4000,9000,22000,3,1.0,'35 kW soğutma, yükseltilmiş zemin, değişken hızlı fan'],
['c2','cool','Cryora','IR-Sıra','Sıra içi soğutucu bankı',0,0,0,60000,5,0.9,'Sıcak koridor kapama, rack arası yerleşim'],
['c3','cool','Glacio','GC-4000','Hava soğutmalı chiller',0,0,0,900000,10,0.5,'4 MW soğutma, serbest soğutma modu'],
['c4','cool','Glacio','CDU-25','Sıvı dağıtım ünitesi (CDU) hattı',0,0,0,6000000,10,0.4,'Doğrudan çipe sıvı soğutma, 5 derece yaklaşım sıcaklığı'],
['c5','cool','Glacio','IM-200','Daldırmalı soğutma tank sistemi',0,0,0,90000000,10,0.3,'Dielektrik sıvı, pompa ve ısı değiştirici dahil'],
// --- Genişletilmiş katalog ---
['s9','srv','Orvanta','OV-210 Depo','Tek soketli 2U depolama ağırlıklı sunucu',2,320,800,9800,3,1.5,'1x32 çekirdek, 256 GB, 12x3.5" HDD + 2x NVMe önbellek, 2x25G'],
['s10','srv','Helion','HX-ARM','ARM mimarili 1U bulut sunucusu',1,300,900,11000,5,1.3,'2x128 çekirdek ARM, 1 TB DDR5, 8x NVMe, 2x100G, düşük watt başına çekirdek'],
['s11','srv','Helion','HX-OCP','21 inç açık hesaplama sunucusu',1,380,1000,9500,3,1.4,'Open Rack uyumlu, ortak 48V bara, 2x64 çekirdek, 1 TB'],
['s12','srv','Orvanta','OV-Telco','Kısa derinlikli telekom kenar sunucusu',1,200,500,8200,5,1.5,'1x24 çekirdek, 192 GB, -48V DC seçeneği, 300 mm derinlik'],
['s13','srv','Helion','HX-8800','Sekiz soketli 8U görev kritik sunucu',8,4200,7000,260000,5,0.9,'8x60 çekirdek, 32 TB DDR5, çevrimiçi bileşen değişimi, RAS özellikleri'],
['s14','srv','Brontix','BM-40 Mikro','Mikro sunucu kasası, 40 düğüm',1,1400,2200,31000,3,1.9,'1U içinde 40 küçük düğüm, paylaşımlı PSU ve anahtar'],
['g5','gpu','Zephra','ZG-210','2U iki GPU giriş sunucusu',2,900,1600,34000,3,1.6,'2x PCIe GPU (300W), 1x32 çekirdek, 512 GB, 2x25G'],
['g6','gpu','Zephra','ZG-1U','1U çıkarım hızlandırıcı sunucu',1,700,1100,28000,3,1.6,'2x düşük profil GPU, 1x24 çekirdek, 4x NVMe, 2x100G'],
['g7','gpu','Zephra','ZG-880A','8U sekiz OAM hızlandırıcı sunucu',8,9500,11800,380000,3,1.3,'8x OAM hızlandırıcı, açık Infinity benzeri bağlantı, 2x64 çekirdek, 8x400G'],
['g8','gpu','Zephra','ZG-Nano','Kenar çıkarım kutusu, tek GPU',1,250,450,9000,3,1.8,'1x GPU (75W), 1x16 çekirdek, 2x25G, geniş sıcaklık aralığı'],
['h4','hpc','Aurelian','AC-ARM','2U ARM HPC düğümü',2,950,1500,31000,5,1.1,'2x144 çekirdek ARM, 768 GB, 2x200G'],
['h5','hpc','Aurelian','AC-HBM','Yüksek bant genişlikli bellekli 1U HPC düğümü',1,850,1400,36000,5,1.2,'2x56 çekirdek, 128 GB HBM, 4x NDR InfiniBand'],
['h6','hpc','Aurelian','AM-Fabric','HPC dokuma anahtarı, 64x400G InfiniBand',2,1600,2400,210000,5,0.6,'64x400G, adaptif yönlendirme, ağda hesaplama (SHARP benzeri)'],
['a4','asic','Hashora','HA-100','Eski nesil hava soğutmalı ASIC',3,3250,3400,1800,1,5.5,'~100 TH/s, 3.25 kW, 4 fan, ikinci el pazar ürünü'],
['a5','asic','Hashora','HA-1200','Yüksek yoğunluklu daldırma madencisi',4,10500,11500,41000,2,2.0,'~1200 TH/s, 10.5 kW, daldırma veya hidro'],
['d7','sto','Silvane','SX-90','5U 90 diskli üstten yüklemeli yoğun depolama',5,1100,1700,72000,3,1.4,'90x3.5" HDD, 2.3 PB ham, 4x SAS-4, titreşim sönümleme'],
['d8','sto','Kryvault','KV-U20','2U birleşik depolama (blok, dosya, nesne)',2,550,950,64000,5,0.9,'24x SAS SSD, 368 TB ham, FC 32G, iSCSI 25G, NFS/SMB'],
['d9','sto','Kryvault','KV-OBJ','2U nesne depolama düğümü (S3)',2,480,900,38000,5,1.0,'12x HDD + 4x NVMe meta veri, silme kodlaması, 2x25G'],
['d10','sto','Cobaltis','CT-12','12U kurumsal bant kütüphanesi',12,600,1100,260000,3,0.5,'12 sürücü, 1000 yuva, 18 PB doğal kapasite, çift robot'],
['d11','sto','Silvane','SD-4N','2U dört düğümlü hiper ölçek depolama',2,900,1600,44000,3,1.4,'4 düğüm, toplam 24x NVMe, yazılım tanımlı depolama'],
['d12','sto','Kryvault','KV-Mini','1U 4 diskli kompakt NAS',1,60,120,2400,3,1.2,'4x3.5" HDD, 112 TB ham, 2x10G'],
['e4','edge','Lumenet','LN-MX','SmartNIC hızlandırmalı edge sunucusu',1,320,700,12500,3,1.4,'1x32 çekirdek, 2x DPU, 4x NVMe, 2x200G, ağ yükünü kartta çalıştırır'],
['e5','edge','Lumenet','LN-Cell','Hücre kulesi dibi edge kutusu',1,150,350,6200,5,1.7,'1x16 çekirdek, -48V, 5G kullanıcı düzlemi hızlandırma'],
['e6','edge','Pathwave','PW-Origin','2U kaynak sunucusu, SSD ve HDD katmanlı',2,600,1300,24000,5,1.2,'1x64 çekirdek, 12x HDD + 12x NVMe, 2x100G'],
['n5','net','Vantryx','VX-1G48','1U 48 port 1G erişim anahtarı',1,45,90,1200,5,0.7,'48x1G + 4x10G yukarı bağlantı, yönetilebilir'],
['n6','net','Vantryx','VX-OOB','Yönetim ağı (OOB) anahtarı 24x1G',1,30,60,900,5,0.6,'24x1G bakır, BMC ve konsol erişimi için ayrı ağ'],
['n7','net','Vantryx','VX-100','1U ToR anahtar 32x100G',1,350,650,26000,5,0.6,'32x100G, 6.4 Tbps, RoCE ve ECN, EVPN-VXLAN'],
['n8','net','Vantryx','VX-248P','1U 48 port 10G PoE anahtar',1,420,900,8800,5,0.8,'48x10G, PoE+ ile kamera ve sensör beslemesi'],
['n9','net','Vantryx','VS-Şasi','16U modüler omurga şasisi, 8 hat kartı',16,4500,9500,520000,5,0.5,'8 hat kartı yuvası, 2 yönetim modülü, 6 kumaş modülü, 230 Tbps'],
['f5','sec','Bastion','BW-WAF','1U web uygulama güvenlik duvarı',1,220,450,32000,3,0.9,'40 Gbps L7, bot yönetimi, API koruması, TLS çözme'],
['f6','sec','Bastion','BH-HSM','1U donanım güvenlik modülü',1,90,180,24000,3,0.4,'Anahtar saklama, FIPS 140-3 sınıfı, 20k RSA işlem/sn'],
['f7','sec','Bastion','BD-Scrub','2U DDoS temizleme cihazı 400G',2,1100,1800,260000,3,0.8,'400 Gbps temizleme, otomatik imza çıkarma, BGP yönlendirme'],
['f8','sec','Pathwave','PR-14','4U modüler çekirdek yönlendirici',4,2200,3800,420000,5,0.6,'14 Tbps, 8 hat kartı, 400G arayüzler, tam internet tablosu'],
['f9','sec','Bastion','BK-KVM','1U IP KVM anahtarı 16 port',1,35,70,3800,3,0.5,'16 sunucu, sanal medya, şifreli oturum'],
['i1','nic','Fluxon','FN-25','Çift port 25G ağ kartı',0,12,18,380,5,0.4,'2x25G SFP28, SR-IOV, RDMA'],
['i2','nic','Fluxon','FN-100','Çift port 100G ağ kartı',0,18,25,900,5,0.4,'2x100G QSFP56, RoCE v2'],
['i3','nic','Fluxon','FN-400','Tek port 400G ağ kartı',0,30,45,2600,5,0.4,'1x400G, PCIe 5.0 x16, donanım zaman damgası'],
['i4','nic','Fluxon','FD-DPU','Veri işleme birimi 2x200G',0,75,100,3800,5,0.5,'16 çekirdek ARM, 2x200G, şifreleme ve depolama yükü boşaltma'],
['o1','cab','Lumina','DAC-25','25G doğrudan bağlantı bakır kablo 3 m',0,0,0,45,10,0.1,'SFP28, pasif, rack içi bağlantı'],
['o2','cab','Lumina','SR8-400','400G SR8 optik alıcı-verici',0,10,12,780,5,0.3,'MPO-16, 100 m çok modlu fiber'],
['o3','cab','Lumina','OS2-144','144 çekirdekli tek modlu trunk kablo',0,0,0,2200,25,0.1,'Salonlar arası omurga, 100 m'],
['o4','cab','Lumina','MPO-Kaset','1U fiber yama kaseti, 72 çekirdek',1,0,0,620,25,0.1,'MPO-LC kasetleri, polarite yönetimi'],
['o5','cab','Lumina','PP-48','1U Cat6A yama paneli, 48 port',1,0,0,380,25,0.1,'Korumalı, kablo yönetim bandı dahil'],
['o6','cab','Lumina','LR-100','100G LR4 tek modlu optik',0,4,5,520,5,0.3,'10 km tek mod fiber, QSFP28'],
['p5','pwr','Voltara','VU-3','2U rack UPS 3 kVA',2,120,300,2300,3,1.2,'Çevrimiçi, 2.7 kW, genişletilebilir batarya'],
['p6','pwr','Voltara','VM-250','250 kVA modüler UPS',0,0,0,160000,3,0.6,'3 güç modülü, %98 verim, paralel çalışma'],
['p7','pwr','Voltara','VB-Li','Lityum iyon batarya dolabı',42,0,0,48000,10,0.3,'15 yıl ömür, kabine entegre izleme, 10 dakikaya kadar yedekleme'],
['p8','pwr','Voltara','PS-33','33 kW güç rafı (Open Rack)',1,0,0,3800,5,0.4,'6x5.5 kW doğrultucu, 48V bara'],
['p9','pwr','Voltara','BW-800','800 A iletken bara sistemi',0,0,0,22000,20,0.1,'Rack sıraları üzerinde modüler çıkış kutuları'],
['p10','pwr','Voltara','DC-48','48V DC doğrultucu sistemi',0,0,0,34000,10,0.4,'Telekom sınıfı, modüler, batarya bağlantılı'],
['p11','pwr','Voltara','PD-B','1U temel PDU, 8 çıkış',1,10,20,320,5,0.2,'Tek faz 32A, C13 prizler'],
['p12','pwr','Voltara','VF-Volan','Volanlı UPS ünitesi',0,0,0,120000,20,0.3,'Kinetik enerji depolama, bataryasız kısa süreli köprü'],
['p13','pwr','Ferrox','FG-2000','2 MVA dizel jeneratör',0,0,0,520000,5,0.7,'Konteyner içinde, eşzamanlama panosu, 48 saat yakıt'],
['p14','pwr','Ferrox','FT-30','30.000 litre yakıt tankı',0,0,0,48000,15,0.1,'Çift cidarlı, seviye ve sızıntı izleme'],
['c6','cool','Cryora','RD-35','Arka kapı ısı değiştirici',0,0,0,9500,5,0.5,'Rack başına 35 kW, soğutulmuş su devresi'],
['c7','cool','Cryora','CRAH-80','Soğutulmuş su beslemeli CRAH 80 kW',6,3500,6500,34000,5,0.8,'EC fanlar, soğuk koridor beslemesi'],
['c8','cool','Glacio','CDU-Rack','Rack içi CDU 4U, 100 kW',4,500,900,42000,5,0.5,'Sıvıdan sıvıya, yedekli pompalar, 5 derece yaklaşım'],
['c9','cool','Cryora','CC-Cold','Soğuk koridor kapama sistemi',0,0,0,14000,15,0.1,'Kapılar, tavan panelleri, yangın ile bağlantılı açılma'],
['c10','cool','Cryora','FW-150','Fan duvarı hava işleme ünitesi 150 kW',0,6000,9000,78000,5,0.7,'12 EC fan, bypass sönümleyiciler, filtre bankı'],
['c11','cool','Glacio','DC-Kuru','Kuru soğutucu serbest soğutma ünitesi',0,2200,4000,95000,10,0.5,'Glikol devreli, dış hava ile soğutma'],
['c12','cool','Glacio','CT-10','Soğutma kulesi 10 MW',0,15000,24000,1200000,15,0.6,'Açık devre, su arıtma üniteli'],
['c13','cool','Glacio','TS-Buz','Termal depolama tankı',0,0,0,380000,20,0.2,'Buz veya soğuk su depolaması, kesinti sırasında soğutma sürdürür'],
['z1','mon','Pyrion','PV-Asp','Aspirasyonlu duman algılama',1,60,90,9500,5,0.5,'Havayı sürekli çeker, çok erken uyarı, 4 bölge'],
['z2','mon','Pyrion','PS-Pre','Ön etkili sprinkler vana grubu',0,0,0,28000,10,0.2,'Çift kilitli, borular kuru, iki sinyalle dolar'],
['z3','mon','Pyrion','PG-Inert','İnert gaz silindirleri 80 L',0,0,0,18000,12,0.1,'Oksijeni düşürür, ekipman hasarsız söndürme, 12 silindir grubu'],
['z4','mon','Sensora','SN-Isı','Rack sıcaklık ve nem sensörü',0,2,3,180,3,0.5,'3 noktalı, PoE veya Modbus'],
['z5','mon','Sensora','SD-DCIM','DCIM yönetim sunucusu',1,180,300,14000,3,1.0,'Varlık takibi, güç ve soğutma kapasitesi planlama, API'],
['z6','mon','Sensora','SL-Sızıntı','Sıvı kaçağı algılama kablosu',0,1,2,420,5,0.3,'30 m sensör kablosu, bölge bazlı alarm'],
['r1','enc','Rackwell','RW-42','42U 600x1200 sunucu kabini',42,0,0,1900,10,0.0,'Delikli kapılar, 1500 kg statik yük, kablo yönetimi'],
['r2','enc','Rackwell','RW-48W','48U 800x1200 geniş kabin',48,0,0,2800,10,0.0,'Geniş yan kablo kanalları, ağ kabini seçeneği'],
['r3','enc','Rackwell','RW-OCP','21 inç Open Rack kabin',48,0,0,3400,10,0.0,'Ortak bara, güç rafı alanı, Open Rack 3 uyumlu'],
['r4','enc','Rackwell','RW-Wall','Duvar tipi 9U ağ kabini',9,0,0,780,5,0.0,'Küçük ofis ve edge noktaları için'],
['r5','enc','Rackwell','RW-Hot','Sıcak koridor kapama kapısı çifti',0,0,0,6400,15,0.1,'Yangın alarmı ile açılır, yükseklik ayarlı']
];
const DEVS={};for(const r of R){DEVS[r[0]]={id:r[0],cat:r[1],br:r[2],m:r[3],cls:r[4],u:r[5],w:r[6],wx:r[7],p:r[8],wy:r[9],afr:r[10],sp:r[11],name:r[2]+' '+r[3]};}
/* Rack tipi başına seçilebilir modeller. o: üretim, p: güç, b: ağ, c: fiyat, f: arıza çarpanı, r: gereken itibar sırası. */
const M={
host:{std:1,l:[
 {d:'s1',t:'Ekonomi',o:0.8,p:0.65,b:0.8,c:0.55,f:1.25,r:0},
 {d:'s2',t:'Standart',o:1,p:1,b:1,c:1,f:1,r:0},
 {d:'s3',t:'Yoğun',o:1.5,p:1.45,b:1.4,c:1.6,f:0.9,r:1},
 {d:'s5',t:'Bulut ölçekli',o:2.2,p:1.9,b:1.8,c:2.3,f:0.85,r:2},
 {d:'s10',t:'ARM verimli',o:1.1,p:0.7,b:1,c:1.2,f:0.95,r:1},
 {d:'s14',t:'Mikro düğüm',o:2.6,p:2.1,b:2.2,c:2.7,f:0.9,r:3}]},
vps:{std:1,l:[
 {d:'s3',t:'Ekonomi',o:0.75,p:0.7,b:0.8,c:0.55,f:1.15,r:0},
 {d:'s4',t:'Standart',o:1,p:1,b:1,c:1,f:1,r:0},
 {d:'s8',t:'Hiper yakınsak',o:1.5,p:1.35,b:1.4,c:1.6,f:0.9,r:1},
 {d:'s6',t:'Blade şasi',o:2.4,p:1.9,b:2,c:2.5,f:0.8,r:2},
 {d:'s7',t:'Büyük bellek',o:1.9,p:1.7,b:1.5,c:2,f:0.85,r:2},
 {d:'s13',t:'Görev kritik',o:3.2,p:2.6,b:2.4,c:3.6,f:0.55,r:4}]},
mine:{std:0,l:[
 {d:'a1',t:'Hava soğutmalı',o:1,p:1,b:1,c:1,f:1,r:0},
 {d:'a2',t:'Su soğutmalı',o:1.5,p:1.3,b:1,c:1.7,f:0.8,r:1},
 {d:'a3',t:'Daldırmalı',o:2.1,p:1.7,b:1,c:2.7,f:0.6,r:3},
 {d:'a4',t:'Eski nesil',o:0.55,p:0.8,b:1,c:0.35,f:1.4,r:0},
 {d:'a5',t:'Yüksek yoğunluk',o:2.9,p:2.2,b:1,c:3.8,f:0.7,r:4}]},
store:{std:1,l:[
 {d:'d1',t:'NAS (HDD)',o:0.6,p:0.5,b:0.7,c:0.45,f:1.1,r:0},
 {d:'d5',t:'Hibrit SAN',o:1,p:1,b:1,c:1,f:1,r:0},
 {d:'d3',t:'Yoğun JBOD',o:1.25,p:0.85,b:0.6,c:0.9,f:1.3,r:1},
 {d:'d4',t:'Bant kütüphanesi',o:0.9,p:0.3,b:0.2,c:0.7,f:0.6,r:2},
 {d:'d2',t:'NVMe flaş',o:1.6,p:1.4,b:1.7,c:1.8,f:0.7,r:2},
 {d:'d9',t:'Nesne depolama',o:1.3,p:1.1,b:1.3,c:1.3,f:0.9,r:1},
 {d:'d7',t:'Ultra yoğun',o:1.5,p:1,b:0.7,c:1.1,f:1.3,r:2},
 {d:'d10',t:'Kurumsal bant',o:1.4,p:0.5,b:0.3,c:1.3,f:0.5,r:3}]},
cdn:{std:0,l:[
 {d:'e1',t:'Edge kutusu',o:1,p:1,b:1,c:1,f:1,r:0},
 {d:'e3',t:'400G akış',o:1.3,p:1.1,b:1.4,c:1.3,f:0.95,r:1},
 {d:'e2',t:'Önbellek',o:1.6,p:1.4,b:1.5,c:1.7,f:0.9,r:2},
 {d:'e4',t:'SmartNIC',o:1.9,p:1.6,b:1.9,c:2.1,f:0.9,r:3},
 {d:'e5',t:'Hücre kenarı',o:0.8,p:0.7,b:0.8,c:0.7,f:1.1,r:1}]},
gpu:{std:0,l:[
 {d:'g1',t:'Çıkarım 4 GPU',o:1,p:1,b:1,c:1,f:1,r:0},
 {d:'g2',t:'Eğitim 8 GPU',o:2.1,p:2.6,b:1.8,c:2.4,f:0.9,r:3},
 {d:'g3',t:'Sıvı soğutmalı 8 GPU',o:2.4,p:2.5,b:1.8,c:2.9,f:0.8,r:4},
 {d:'g4',t:'Kabin ölçekli',o:6,p:6.5,b:4,c:8,f:0.7,r:5},
 {d:'g8',t:'Kenar tek GPU',o:0.45,p:0.45,b:0.6,c:0.4,f:1.15,r:0},
 {d:'g5',t:'Giriş 2 GPU',o:0.6,p:0.6,b:0.7,c:0.55,f:1.1,r:0},
 {d:'g7',t:'OAM 8 hızlandırıcı',o:2.0,p:2.5,b:1.8,c:2.2,f:0.9,r:3}]},
hpc:{std:0,l:[
 {d:'h1',t:'CPU düğümü',o:1,p:1,b:1,c:1,f:1,r:0},
 {d:'h2',t:'Yoğun 4 düğüm',o:1.9,p:1.7,b:1.5,c:2,f:0.9,r:3},
 {d:'h3',t:'Sıvı soğutmalı kabin',o:4.5,p:3.4,b:3,c:5,f:0.7,r:4},
 {d:'h4',t:'ARM düğümü',o:1.3,p:1,b:1.2,c:1.5,f:0.9,r:2},
 {d:'h5',t:'HBM düğümü',o:1.6,p:1.4,b:1.6,c:1.9,f:0.9,r:3}]},
qnt:{std:0,l:[
 {d:'q1',t:'20 kübit',o:1,p:1,b:1,c:1,f:1,r:0},
 {d:'q2',t:'100 kübit',o:2.4,p:1.8,b:1.5,c:3,f:0.85,r:5}]}
};
/* Altyapı satın alımlarının cihaz karşılıkları */
const INFRA={trafo:'x_trafo',solar:'x_solar',tm:'x_tm',yg:'x_yg',smr:'x_smr',gen:'x_gen',ups:'p2',pdu:'p3',crac:'c1',inrow:'c2',chill:'c3',liq:'c4',imm:'c5',sw1:'n1',sw2:'n2',sw3:'n3',sw4:'n4',fw1:'f1',fw2:'f2',lb:'f4',fsm:'z1',fsp:'z2',fgas:'z3'};
/* Yedek parçalar. f: rack yatırım değerinin kesri olarak parça bedeli, w: arıza ağırlığı, t: geçerli rack tipleri (boş: hepsi) */
const PARTS=[
 {id:'psu',n:'Güç kaynağı (PSU)',f:0.03,w:26,sp:'Çift yedekli, sıcak değiştirilebilir 800 ila 3000 W modül'},
 {id:'fan',n:'Fan modülü',f:0.012,w:22,sp:'Sıcak değiştirilebilir hızlı fan kartuşu'},
 {id:'disk',n:'Disk veya SSD',f:0.04,w:24,t:['host','vps','store','cdn'],sp:'NVMe veya SAS sürücü, taşıyıcı dahil'},
 {id:'ram',n:'Bellek modülü (DIMM)',f:0.05,w:14,t:['host','vps','cdn','gpu','hpc','store'],sp:'ECC DDR5 RDIMM'},
 {id:'nic',n:'Ağ kartı',f:0.03,w:10,t:['host','vps','cdn','store','gpu','hpc'],sp:'25G ila 400G arayüz kartı'},
 {id:'opt',n:'Optik modül',f:0.02,w:8,t:['cdn','store','gpu','hpc'],sp:'SFP28, QSFP56 veya OSFP alıcı-verici'},
 {id:'mb',n:'Anakart',f:0.12,w:5,t:['host','vps','cdn','store','gpu','hpc'],sp:'Soket, bellek kanalları ve yönetim denetleyicisi ile'},
 {id:'cpu',n:'İşlemci',f:0.10,w:4,t:['host','vps','cdn','hpc'],sp:'Sunucu sınıfı işlemci ve soğutucu'},
 {id:'ctl',n:'Depolama denetleyicisi',f:0.10,w:8,t:['store'],sp:'Yedekli RAID veya depolama denetleyici kartı'},
 {id:'gpub',n:'GPU kartı',f:0.25,w:14,t:['gpu'],sp:'Hızlandırıcı modül, soğutucu blok ile'},
 {id:'hb',n:'Hash kartı',f:0.20,w:30,t:['mine'],sp:'ASIC çip kartı, 3 kartlı sette biri'},
 {id:'cryo',n:'Seyreltme soğutucu pompası',f:0.30,w:20,t:['qnt'],sp:'Helyum devresi pompası ve ısı değiştirici'},
 {id:'qpu',n:'Kübit çipi',f:0.25,w:20,t:['qnt'],sp:'Süper iletken işlemci ve paketleme'},
 {id:'bbu',n:'Batarya ve kontrolör',f:0.03,w:6,sp:'Yazma önbelleği ve yönetim bataryası'}
];
const PARTX={water:{id:'water',n:'Su hasarı (modül değişimi)',f:0.15,sp:'Sprinkler suyundan zarar gören modüller'},gen:{id:'gen',n:'Genel arıza',f:0.05,sp:'Teşhis ve çeşitli parçalar'}};
g.CAT={cats:CATS,devs:DEVS,list:R.map(r=>DEVS[r[0]]),models:M,infra:INFRA,parts:PARTS,partx:PARTX};
})(typeof window!=='undefined'?window:globalThis);

/* Şehirler: gerçek dünyadaki internet ve fiziksel altyapıdan esinlenmiş oyun değerleri (yaklaşık).
   el: elektrik fiyatı çarpanı, tb: iklim sıcaklık farkı (°C), ixm: IP transit ve IXP bant genişliği çarpanı,
   sub: karanlık fiber ve denizaltı kablo çarpanı, land: salon ve arazi maliyeti çarpanı,
   gr: şebeke kesintisi ihtimali çarpanı, quake: deprem ihtimali çarpanı. */
(typeof window!=='undefined'?window:globalThis).CITIES=[
{id:'ist',reg:'rg_ist',n:'İstanbul',ct:'Türkiye',ix:'DE-CIX Istanbul, Turk-IX',fact:'Avrupa, Orta Doğu ve Orta Asya arasında köprü. Pazar küçük ama hızla büyüyor. Arazi ucuz, en büyük risk deprem.',el:.9,tb:1,ixm:.85,sub:.8,land:.7,gr:1.1,quake:1,cost:5e4,rank:0,rev:.06,slots:1},
{id:'fra',reg:'rg_fra',n:'Frankfurt',ct:'Almanya',ix:'DE-CIX Frankfurt',fact:'Avrupa\'nın en büyük IX noktası: zirve trafiği yaklaşık 20 Tbps, 1.000\'den fazla ağ. Elektrik ve arazi pahalı.',el:1.45,tb:0,ixm:1.5,sub:.9,land:1.6,gr:.7,quake:0,cost:1.5e6,rank:1,rev:.08,slots:2},
{id:'ams',reg:'rg_ams',n:'Amsterdam',ct:'Hollanda',ix:'AMS-IX',fact:'Avrupa\'nın en eski ve büyük IX noktalarından biri. Şebeke kapasitesi kısıtlı, yeni tesis açmak zor ve pahalı.',el:1.3,tb:-1,ixm:1.35,sub:1,land:1.5,gr:.8,quake:0,cost:6e6,rank:1,rev:.07,slots:2},
{id:'sto',reg:'rg_sto',n:'Stockholm',ct:'İsveç',ix:'Netnod',fact:'Soğuk iklim ve düşük karbonlu ucuz elektrik. Serbest soğutma PUE\'yi düşürür. IX daha küçük, bağlantı çeşitliliği sınırlı.',el:.6,tb:-4,ixm:.9,sub:.8,land:1,gr:.6,quake:0,cost:2e7,rank:2,rev:.06,slots:0},
{id:'lon',reg:'rg_lon',n:'Londra',ct:'Birleşik Krallık',ix:'LINX',fact:'Finans ve içerik pazarı çok büyük. Arazi ve elektrik Avrupa\'nın en pahalıları arasında.',el:1.5,tb:-1,ixm:1.3,sub:1.1,land:2,gr:.8,quake:0,cost:8e7,rank:2,rev:.09,slots:2},
{id:'mrs',reg:'rg_mrs',n:'Marsilya',ct:'Fransa',ix:'France-IX Marseille, DE-CIX Marseille',fact:'Avrupa\'nın denizaltı kablo kapısı: 15\'ten fazla kablo Asya, Afrika ve Orta Doğu\'dan buraya iner. Fransız nükleer enerjisiyle elektrik makul.',el:.95,tb:2,ixm:1.1,sub:1.8,land:.9,gr:.8,quake:.1,cost:1.5e8,rank:3,rev:.08,slots:1},
{id:'dub',reg:'rg_dub',n:'Dubai',ct:'BAE',ix:'UAE-IX, DE-CIX Dubai',fact:'Avrupa, Asya ve Afrika kablolarının kesişim noktası. Çöl sıcağı soğutmayı zorlar, elektrik sübvansiyonlu.',el:.7,tb:5,ixm:1,sub:1.1,land:.8,gr:.7,quake:0,cost:3e8,rank:3,rev:.1,slots:2},
{id:'ash',reg:'rg_vir',n:'Kuzey Virginia',ct:'ABD',ix:'Equinix Ashburn',fact:'Dünyanın en yoğun veri merkezi kümesi (Ashburn). Büyük bulut bölgeleri burada, talep güçlü, şebeke yoğun.',el:.8,tb:1,ixm:1.3,sub:1.2,land:1.2,gr:.9,quake:0,cost:4e9,rank:4,rev:.1,slots:0},
{id:'bom',reg:'rg_bom',n:'Mumbai',ct:'Hindistan',ix:'NIXI, DE-CIX Mumbai',fact:'Birçok denizaltı kablonun indiği büyük pazar. Arazi ucuz, yaz sıcağı ve şebeke dalgalanması var.',el:1,tb:4,ixm:.8,sub:1.3,land:.6,gr:1.5,quake:0,cost:1.5e10,rank:4,rev:.1,slots:3},
{id:'jnb',reg:'rg_jnb',n:'Johannesburg',ct:'Güney Afrika',ix:'NAPAfrica',fact:'Afrika\'nın en büyük IX noktası. Planlı elektrik kesintileri yaygın, yedek güç şart. Arazi ucuz.',el:1.1,tb:1,ixm:.8,sub:.9,land:.6,gr:1.8,quake:0,cost:3e10,rank:4,rev:.07,slots:2},
{id:'sin',reg:'rg_sin',n:'Singapur',ct:'Singapur',ix:'Equinix Singapore, SGIX',fact:'Güneydoğu Asya\'nın kablo ve peering merkezi, zirve trafiği yaklaşık 20 Tbps. Nemli sıcak, arazi çok kısıtlı.',el:1.3,tb:4,ixm:1.2,sub:1.5,land:2,gr:.6,quake:0,cost:5e10,rank:4,rev:.12,slots:3},
{id:'tok',reg:'rg_tok',n:'Tokyo',ct:'Japonya',ix:'JPNAP, JPIX',fact:'Transpasifik kabloların kapısı, Asya\'nın en zengin pazarlarından biri. Deprem riski yüksek, arazi pahalı.',el:1.35,tb:1,ixm:1.3,sub:1.3,land:1.8,gr:.6,quake:1.4,cost:6e11,rank:5,rev:.14,slots:3},
{id:'sao',reg:'rg_sao',n:'São Paulo',ct:'Brezilya',ix:'IX.br São Paulo',fact:'Trafik hacmi ve katılımcı sayısında dünyanın en büyük IX noktası (yaklaşık 32 Tbps). Sıcak iklim, şebeke dalgalı.',el:.9,tb:2,ixm:1.5,sub:.9,land:.7,gr:1.3,quake:0,cost:7e12,rank:5,rev:.16,slots:4}
];
