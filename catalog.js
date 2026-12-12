/* Rack İmparatorluğu cihaz kataloğu.
 * Tüm marka ve model adları kurgusaldır. Teknik değerler (U yüksekliği, watt, port, kapasite,
 * fiyat aralığı) gerçek veri merkezi donanım sınıflarından esinlenmiştir.
 * Alanlar: [id, kategori, marka, model, sınıf, U, tipik W, azami W, liste fiyatı $, garanti yıl, yıllık arıza %, özellikler] */
(function(g){
'use strict';
const CATS={srv:'Sunucu',gpu:'GPU sunucu',hpc:'HPC',asic:'Madenci',sto:'Depolama',edge:'Edge ve CDN',net:'Ağ anahtarı',sec:'Yönlendirici ve güvenlik',pwr:'Güç',cool:'Soğutma',qnt:'Kuantum'};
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
['c5','cool','Glacio','IM-200','Daldırmalı soğutma tank sistemi',0,0,0,90000000,10,0.3,'Dielektrik sıvı, pompa ve ısı değiştirici dahil']
];
const DEVS={};for(const r of R){DEVS[r[0]]={id:r[0],cat:r[1],br:r[2],m:r[3],cls:r[4],u:r[5],w:r[6],wx:r[7],p:r[8],wy:r[9],afr:r[10],sp:r[11],name:r[2]+' '+r[3]};}
/* Rack tipi başına seçilebilir modeller. o: üretim, p: güç, b: ağ, c: fiyat, f: arıza çarpanı, r: gereken itibar sırası. */
const M={
host:{std:1,l:[
 {d:'s1',t:'Ekonomi',o:0.8,p:0.65,b:0.8,c:0.55,f:1.25,r:0},
 {d:'s2',t:'Standart',o:1,p:1,b:1,c:1,f:1,r:0},
 {d:'s3',t:'Yoğun',o:1.5,p:1.45,b:1.4,c:1.6,f:0.9,r:1},
 {d:'s5',t:'Bulut ölçekli',o:2.2,p:1.9,b:1.8,c:2.3,f:0.85,r:2}]},
vps:{std:1,l:[
 {d:'s3',t:'Ekonomi',o:0.75,p:0.7,b:0.8,c:0.55,f:1.15,r:0},
 {d:'s4',t:'Standart',o:1,p:1,b:1,c:1,f:1,r:0},
 {d:'s8',t:'Hiper yakınsak',o:1.5,p:1.35,b:1.4,c:1.6,f:0.9,r:1},
 {d:'s6',t:'Blade şasi',o:2.4,p:1.9,b:2,c:2.5,f:0.8,r:2}]},
mine:{std:0,l:[
 {d:'a1',t:'Hava soğutmalı',o:1,p:1,b:1,c:1,f:1,r:0},
 {d:'a2',t:'Su soğutmalı',o:1.5,p:1.3,b:1,c:1.7,f:0.8,r:1},
 {d:'a3',t:'Daldırmalı',o:2.1,p:1.7,b:1,c:2.7,f:0.6,r:3}]},
store:{std:1,l:[
 {d:'d1',t:'NAS (HDD)',o:0.6,p:0.5,b:0.7,c:0.45,f:1.1,r:0},
 {d:'d5',t:'Hibrit SAN',o:1,p:1,b:1,c:1,f:1,r:0},
 {d:'d3',t:'Yoğun JBOD',o:1.25,p:0.85,b:0.6,c:0.9,f:1.3,r:1},
 {d:'d4',t:'Bant kütüphanesi',o:0.9,p:0.3,b:0.2,c:0.7,f:0.6,r:2},
 {d:'d2',t:'NVMe flaş',o:1.6,p:1.4,b:1.7,c:1.8,f:0.7,r:2}]},
cdn:{std:0,l:[
 {d:'e1',t:'Edge kutusu',o:1,p:1,b:1,c:1,f:1,r:0},
 {d:'e3',t:'400G akış',o:1.3,p:1.1,b:1.4,c:1.3,f:0.95,r:1},
 {d:'e2',t:'Önbellek',o:1.6,p:1.4,b:1.5,c:1.7,f:0.9,r:2}]},
gpu:{std:0,l:[
 {d:'g1',t:'Çıkarım 4 GPU',o:1,p:1,b:1,c:1,f:1,r:0},
 {d:'g2',t:'Eğitim 8 GPU',o:2.1,p:2.6,b:1.8,c:2.4,f:0.9,r:3},
 {d:'g3',t:'Sıvı soğutmalı 8 GPU',o:2.4,p:2.5,b:1.8,c:2.9,f:0.8,r:4},
 {d:'g4',t:'Kabin ölçekli',o:6,p:6.5,b:4,c:8,f:0.7,r:5}]},
hpc:{std:0,l:[
 {d:'h1',t:'CPU düğümü',o:1,p:1,b:1,c:1,f:1,r:0},
 {d:'h2',t:'Yoğun 4 düğüm',o:1.9,p:1.7,b:1.5,c:2,f:0.9,r:3},
 {d:'h3',t:'Sıvı soğutmalı kabin',o:4.5,p:3.4,b:3,c:5,f:0.7,r:4}]},
qnt:{std:0,l:[
 {d:'q1',t:'20 kübit',o:1,p:1,b:1,c:1,f:1,r:0},
 {d:'q2',t:'100 kübit',o:2.4,p:1.8,b:1.5,c:3,f:0.85,r:5}]}
};
/* Altyapı satın alımlarının cihaz karşılıkları */
const INFRA={trafo:'x_trafo',solar:'x_solar',tm:'x_tm',yg:'x_yg',smr:'x_smr',gen:'x_gen',ups:'p2',pdu:'p3',crac:'c1',inrow:'c2',chill:'c3',liq:'c4',imm:'c5',sw1:'n1',sw2:'n2',sw3:'n3',sw4:'n4',fw1:'f1',fw2:'f2',lb:'f4'};
g.CAT={cats:CATS,devs:DEVS,list:R.map(r=>DEVS[r[0]]),models:M,infra:INFRA};
})(typeof window!=='undefined'?window:globalThis);
