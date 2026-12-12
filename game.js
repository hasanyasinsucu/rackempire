(()=>{
'use strict';
const $=s=>document.querySelector(s);
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const rnd=(a,b)=>a+Math.random()*(b-a);
const pick=a=>a[Math.floor(Math.random()*a.length)];
const SUF=['','K','M','B','T','Qa','Qi','Sx','Sp','Oc','No','Dc'];
function fmt(n){
  if(!isFinite(n))return '∞';
  const neg=n<0;n=Math.abs(n);
  let s;
  if(n<1000){s=n<10?(n%1?n.toFixed(2):String(n)):n<100?(n%1?n.toFixed(1):String(n)):String(Math.floor(n));}
  else{const i=Math.min(SUF.length-1,Math.floor(Math.log10(n)/3));const v=n/Math.pow(1000,i);s=v.toFixed(v<10?2:v<100?1:0)+SUF[i];}
  return (neg?'-':'')+s;
}
const $$=n=>'$'+fmt(n);
function dur(s){s=Math.max(0,Math.ceil(s));if(s<60)return s+' sn';if(s<3600)return Math.floor(s/60)+' dk '+(s%60)+' sn';return Math.floor(s/3600)+' sa '+Math.floor(s%3600/60)+' dk';}

/* ===================== VERİ ===================== */
const MAXC=10,MAXR=6;
const HALLS=[[4,2],[4,3],[5,3],[5,4],[6,4],[6,5],[7,5],[8,5],[8,6],[10,6]];
const HALLC=[0,300,1500,8000,4e4,2e5,1e6,6e6,4e7,3e8];
const TIERC=[2e4,5e5,2e7,6e8];
const SITEN=['Ana salon','Salon 2','Salon 3','Salon 4','Salon 5'];
const SITEC=[5e7,2e9,8e10,3e12];
const PREPN=3;
const RANKS=['Garaj girişimi','Yerel sağlayıcı','Bölgesel oyuncu','Ulusal marka','Kıtasal güç','Küresel dev','Bulut imparatoru'];
const RTH=[0,30,120,500,2000,8000,30000];
const TYPES={
  host:{n:'Web hosting',c:'#4dd6e8',cost:40,out:1.5,kw:0.8,bw:0.3,req:null},
  vps:{n:'Bulut VPS',c:'#7aa2ff',cost:700,out:13,kw:2.2,bw:1,req:'virt'},
  mine:{n:'Kripto madenci',c:'#ffb84a',cost:3500,out:22,kw:7,bw:0.2,req:'asic',crypto:true},
  store:{n:'Depolama dizisi',c:'#a495ff',cost:7000,out:100,kw:4,bw:3,req:'san'},
  cdn:{n:'CDN ve edge',c:'#5fd69a',cost:60000,out:760,kw:6,bw:14,req:'cdn'},
  gpu:{n:'GPU ve yapay zeka',c:'#ff7ac6',cost:6e5,out:6500,kw:18,bw:8,req:'gpu'},
  hpc:{n:'Süper bilgisayar',c:'#ff9f5a',cost:6e6,out:60000,kw:60,bw:20,req:'hpc'},
  qnt:{n:'Kuantum düğümü',c:'#e8e8ff',cost:8e7,out:850000,kw:40,bw:30,req:'qc'}
};
const TORDER=['host','vps','mine','store','cdn','gpu','hpc','qnt'];
const SVCS=TORDER.filter(k=>!TYPES[k].crypto);
const MS=[10,25,50,75,100,150,200,250];const MAXLV=250;
const LVF=[0,1];for(let l=2;l<=MAXLV+1;l++){const i=l-1;LVF[l]=LVF[l-1]*(i<10?1.15:i<25?1.12:i<50?1.09:i<100?1.07:i<150?1.055:1.05);}
const msMult=l=>{let m=1;for(const x of MS)if(l>=x)m*=2;return m;};
const rOut=(k,l)=>TYPES[k].out*l*msMult(l);
const rKW=(k,l)=>TYPES[k].kw*(1+0.1*(l-1));
const rBW=(k,l)=>TYPES[k].bw*(1+0.1*(l-1));

const RES=[
['virt','Sanallaştırma','Bulut VPS rack tipini açar.',8,[]],
['aisle','Koridor kapatma','Sıcak ve soğuk koridor ayrımı. PUE -0.25.',15,[]],
['asic','ASIC madencilik','Kripto madenci rack tipini açar.',25,['virt']],
['san','SAN depolama','Depolama dizisi rack tipini açar.',30,['virt']],
['peer','IXP peering','Peering ağ kapasitesi satın alınabilir.',40,['virt']],
['solar','Güneş enerjisi','Güneş santrali satın alınabilir.',50,[]],
['inrow','In-row soğutma','Güçlü sıra içi soğutucular açılır.',60,['aisle']],
['hv','Alt istasyon','Trafo merkezi satın alınabilir.',80,['aisle']],
['eff1','Verimli donanım','Tüm gelir +%15.',100,['virt']],
['sales1','CRM otomasyonu','Teklif slotu +1, teklifler %25 daha sık gelir.',120,['virt']],
['cdn','CDN ve edge','CDN rack tipini açar.',150,['peer','san']],
['free','Doğal soğutma','Dış hava ile soğutma. PUE -0.25.',200,['inrow']],
['rp1','Ar-Ge laboratuvarı','Ar-Ge puanı üretimi x2.',200,['aisle']],
['chiller','Chiller tesisi','Chiller soğutma kapasitesi açılır.',300,['inrow']],
['auto1','NOC otomasyonu','Otomatik rack yükseltme açılır.',500,['aisle']],
['fiber','Karanlık fiber','Fiber hat satın alınabilir.',800,['peer']],
['gpu','GPU kümeleri','GPU ve yapay zeka rack tipini açar.',900,['cdn']],
['hv2','Yüksek gerilim hattı','Yüksek gerilim hattı satın alınabilir.',1200,['hv']],
['auto2','Otomatik sözleşme','Uygun teklifleri otomatik imzalar.',1500,['sales1','auto1']],
['eff2','Yapay zeka kaynak planlama','Tüm gelir +%25.',2500,['gpu']],
['liquid','Sıvı soğutma','Sıvı soğutma açılır. PUE -0.20.',4000,['chiller','gpu']],
['sub','Denizaltı kablo','Denizaltı kablo hakkı satın alınabilir.',5000,['fiber']],
['rp2','Küresel Ar-Ge ağı','Ar-Ge puanı üretimi x2.5.',5000,['rp1','gpu']],
['hpc','Süper bilgisayar','Süper bilgisayar rack tipini açar.',6000,['gpu','liquid']],
['smr','SMR reaktör','Küçük modüler reaktör satın alınabilir.',20000,['hv2']],
['imm','Daldırmalı soğutma','Daldırmalı soğutma açılır. PUE -0.15.',30000,['liquid']],
['eff3','Otonom veri merkezi','Tüm gelir +%40.',40000,['eff2','hpc']],
['qc','Kuantum bilişim','Kuantum düğümü rack tipini açar.',100000,['hpc','imm']],
['eff4','Dünya modeli','Tüm gelir +%80.',400000,['eff3','qc']]
];
const RESM={};RES.forEach(r=>RESM[r[0]]={id:r[0],n:r[1],d:r[2],c:r[3],req:r[4]});
const resName=id=>RESM[id].n;
const RQ=id=>()=>S.r[id]?null:'Ar-Ge: '+resName(id);
const gp=(b,g)=>n=>b*Math.pow(g,n);
const POWV={trafo:40,tm:500,yg:5000,smr:60000,solar:30};
const COOLV={crac:35,inrow:400,chill:4000,liq:25000,imm:200000};
const NETV={transit:4,ixp:50,fiber:600,cable:10000};
const SECN=['Kartlı giriş ve kafes','CCTV ve 7/24 nöbet','WAF ve güvenlik duvarı','DDoS koruması ve SOC','Gazlı söndürme ve biyometrik kapı','Sıfır güven mimarisi'];
const SECC=[800,12000,150000,2e6,2.5e7,4e8];
const SECD=['Kapıyı kilitler. E-ticaret müşterileri gelir.','Hırsızlığı caydırır. Oyun ve medya müşterileri gelir.','Siber saldırı zararını azaltır.','DDoS saldırılarının çoğunu otomatik keser. Bankalar gelir.','Yangını otomatik söndürür. Telekom gelir.','Kamu ve savunma müşterileri gelir.'];
const REGS=[
{id:'rg_ist',n:'İstanbul PoP',cost:5e4,rank:0,rev:.06,slots:1},
{id:'rg_fra',n:'Frankfurt bağlantı noktası',cost:1.5e6,rank:1,rev:.08,slots:2},
{id:'rg_sto',n:'Stockholm soğuk iklim kampüsü',cost:2e7,rank:2,rev:.06,slots:0,pue:.08},
{id:'rg_dub',n:'Dubai bölgesi',cost:3e8,rank:3,rev:.10,slots:2},
{id:'rg_vir',n:'Kuzey Virginia kampüsü',cost:4e9,rank:4,rev:.10,slots:0,elec:.2},
{id:'rg_sin',n:'Singapur bölgesi',cost:5e10,rank:4,rev:.12,slots:3},
{id:'rg_tok',n:'Tokyo bölgesi',cost:6e11,rank:5,rev:.14,slots:3},
{id:'rg_sao',n:'São Paulo bölgesi',cost:7e12,rank:5,rev:.16,slots:4}
];
const regDesc=r=>['Tüm gelir +%'+Math.round(r.rev*100),r.slots?'müşteri slotu +'+r.slots:'',r.pue?'PUE -'+r.pue:'',r.elec?'elektrik faturası -%'+Math.round(r.elec*100):''].filter(Boolean).join(', ')+'.';
const regSum=f=>REGS.reduce((s,r)=>s+(nb(r.id)?(r[f]||0):0),0);
const BUY=[
{id:'trafo',g:'pow',n:'Trafo hattı',d:'+40 kW güç kapasitesi',c:gp(400,1.11),max:200},
{id:'solar',g:'pow',n:'Güneş santrali',d:'+30 kW güç, elektrik faturası -%1',c:gp(3000,1.12),max:30,lock:RQ('solar')},
{id:'tm',g:'pow',n:'Trafo merkezi',d:'+500 kW güç kapasitesi',c:gp(45000,1.13),max:100,lock:RQ('hv')},
{id:'yg',g:'pow',n:'Yüksek gerilim hattı',d:'+5 MW güç kapasitesi',c:gp(9e5,1.14),max:100,lock:RQ('hv2')},
{id:'smr',g:'pow',n:'SMR reaktör',d:'+60 MW güç kapasitesi',c:gp(8e7,1.16),max:50,lock:RQ('smr')},
{id:'gen',g:'pow',n:'Dizel jeneratör',d:'Şebeke kesintisinde güç kaybını %15 azaltır.',c:gp(2500,1.35),max:8},
{id:'ups',g:'pow',n:'UPS ve batarya',d:'Kesinti ve yangın hasarını %12 azaltır.',c:gp(4000,1.35),max:8},
{id:'crac',g:'cool',n:'Hassas klima',d:'+35 kW soğutma kapasitesi',c:gp(450,1.11),max:200},
{id:'inrow',g:'cool',n:'In-row soğutucu',d:'+400 kW soğutma kapasitesi',c:gp(5e4,1.13),max:100,lock:RQ('inrow')},
{id:'chill',g:'cool',n:'Chiller tesisi',d:'+4 MW soğutma kapasitesi',c:gp(1.1e6,1.14),max:100,lock:RQ('chiller')},
{id:'liq',g:'cool',n:'Sıvı soğutma hattı',d:'+25 MW soğutma kapasitesi',c:gp(3e7,1.15),max:100,lock:RQ('liquid')},
{id:'imm',g:'cool',n:'Daldırmalı tank',d:'+200 MW soğutma kapasitesi',c:gp(8e8,1.16),max:100,lock:RQ('imm')},
{id:'transit',g:'net',n:'IP transit hattı',d:'+4 Gbps bant genişliği',c:gp(300,1.11),max:200},
{id:'ixp',g:'net',n:'IXP peering',d:'+50 Gbps bant genişliği',c:gp(3e4,1.13),max:100,lock:RQ('peer')},
{id:'fiber',g:'net',n:'Karanlık fiber',d:'+600 Gbps bant genişliği',c:gp(7e5,1.14),max:100,lock:RQ('fiber')},
{id:'cable',g:'net',n:'Denizaltı kablo hakkı',d:'+10 Tbps bant genişliği',c:gp(4e7,1.15),max:100,lock:RQ('sub')},
...SECN.map((n,i)=>({id:'sec'+(i+1),g:'sec',n:(i+1)+'. '+n,d:SECD[i],c:()=>SECC[i],max:1,lock:i?()=>nb('sec'+i)?null:'Önce '+i+'. seviye':null})),
{id:'hall',g:'fac',n:'Salon genişletme',d:'Daha fazla rack yeri. Sonraki boyut hesaplanır.',c:n=>HALLC[n+1],max:HALLS.length-1},
{id:'tier',g:'fac',n:'Tier sertifikası',d:'Gelir çarpanı ve daha az arıza. Gelir x1.1 / 1.25 / 1.5 / 1.8',c:n=>TIERC[n],max:4,lock:()=>{
  const t=nb('tier')+1;if(t>4)return null;
  const R=[null,{s:1,g:0,u:0,r:0},{s:2,g:1,u:1,r:1},{s:3,g:3,u:3,r:3},{s:5,g:6,u:6,r:5}][t];const m=[];
  if(secLv()<R.s)m.push('Güvenlik '+R.s);if(nbA('gen')<R.g)m.push(R.g+' jeneratör');if(nbA('ups')<R.u)m.push(R.u+' UPS');if(rankIdx()<R.r)m.push(RANKS[R.r]);
  return m.length?'Gerekli: '+m.join(', '):null;}},
{id:'site',g:'fac',n:'Yeni salon',d:'',c:n=>SITEC[n],max:4},
{id:'mkt',g:'biz',n:'Pazarlama kampanyası',d:'Kendiliğinden gelen talep +%5 (en çok %85).',c:gp(1500,1.55),max:7},
...REGS.map(r=>({id:r.id,g:'reg',n:r.n,d:regDesc(r),c:()=>r.cost,max:1,lock:()=>rankIdx()>=r.rank?null:'İtibar: '+RANKS[r.rank]}))
];
const GROUPS=[['pow','Güç'],['cool','Soğutma'],['net','Ağ'],['sec','Güvenlik'],['fac','Tesis'],['reg','Bölgeler'],['biz','İş']];
const STAFF=[
{id:'tech',n:'Teknisyen',d:'Arızalı rackleri onarır, arıza şansını düşürür.',base:600,gr:1.18,sal:0.25,max:30},
{id:'eng',n:'Ar-Ge mühendisi',d:'+0.25 Ar-Ge puanı / sn',base:900,gr:1.2,sal:0.5,max:40},
{id:'soc',n:'Güvenlik analisti',d:'Siber saldırıları ve DDoS saldırılarını otomatik durdurma şansı.',base:3000,gr:1.22,sal:0.9,max:20},
{id:'sales',n:'Satış temsilcisi',d:'Daha sık ve daha çok müşteri teklifi.',base:2500,gr:1.22,sal:0.7,max:20}
];
const TASKS=[
{id:'maint',st:'tech',n:'Önleyici bakım',d:'120 sn boyunca arıza şansı %80 azalır.',cd:240,cost:()=>Math.max(150,C.gross*40)},
{id:'sprint',st:'eng',n:'Ar-Ge sprinti',d:'60 sn boyunca Ar-Ge puanı üretimi x3.',cd:180,cost:()=>Math.max(100,C.gross*20)},
{id:'pen',st:'soc',n:'Sızma testi',d:'180 sn boyunca saldırılar otomatik engellenir. +5 itibar.',cd:300,cost:()=>Math.max(300,C.gross*60)},
{id:'road',st:'sales',n:'Satış turu',d:'Hemen 2 yeni müşteri teklifi getirir.',cd:150,cost:()=>Math.max(200,C.gross*30)}
];
const SECT=[
{id:'st',svc:['host','vps'],n:'Startup',mult:1.0,sla:.75,sec:0,tier:0,rep:0,sfx:['Labs','Soft','Yazılım','Tech','Works']},
{id:'ec',svc:['vps','store'],n:'E-ticaret',mult:1.25,sla:.85,sec:1,tier:0,rep:1,sfx:['Pazar','Market','Mağaza','Alışveriş']},
{id:'gm',svc:['vps','gpu'],n:'Oyun stüdyosu',mult:1.45,sla:.88,sec:2,tier:0,rep:2,sfx:['Games','Oyun','Interactive','Studios']},
{id:'md',svc:['cdn','store'],n:'Medya ve yayın',mult:1.6,sla:.9,sec:2,tier:1,rep:2,sfx:['Yayın','Stream','TV','Medya']},
{id:'bk',svc:['vps','store'],n:'Banka ve finans',mult:2.0,sla:.95,sec:4,tier:2,rep:3,sfx:['Bank','Finans','Yatırım','Kredi']},
{id:'ai',svc:['gpu','hpc'],n:'Yapay zeka labı',mult:2.4,sla:.93,sec:3,tier:2,rep:4,sfx:['AI Lab','Zeka','Neural','Mind']},
{id:'tc',svc:['cdn','vps'],n:'Telekom',mult:2.3,sla:.96,sec:5,tier:3,rep:4,sfx:['Telekom','Mobil','Hat','İletişim']},
{id:'gv',svc:['store','hpc','qnt'],n:'Kamu ve savunma',mult:3.0,sla:.98,sec:6,tier:4,rep:5,sfx:['Veri Ofisi','Kamu Bulutu','Savunma Sistemleri']}
];
const SECTM={};SECT.forEach(s=>SECTM[s.id]=s);
const PRE=['Anka','Boğaz','Kervan','Pusula','Zirve','Atlas','Meltem','Karadeniz','Ege','Toros','Lodos','Poyraz','Ceylan','Nova','Orion','Vega','Delta','Kuzey','Güney','Yıldız','Mavi','Kızıl','Altın','Demir','Bulut','Eksen','Çınar','Kartal'];
const EVD={
outage:{n:'Şebeke kesintisi',bad:1,dur:40,min:1,w:3},
heat:{n:'Sıcak hava dalgası',bad:1,dur:70,min:1,w:3},
ddos:{n:'DDoS saldırısı',bad:1,dur:35,min:1,w:3},
ransom:{n:'Fidye yazılımı',bad:1,dur:25,min:2,w:2},
fail:{n:'Donanım arızası',bad:1,dur:0,min:0,w:4},
fire:{n:'Rack yangını',bad:1,dur:14,min:3,w:1},
chip:{n:'Çip kıtlığı',bad:1,dur:120,min:1,w:2},
priceup:{n:'Elektrik zammı',bad:1,dur:120,min:0,w:2},
viral:{n:'Viral talep',bad:0,dur:60,min:0,w:3},
crypto:{n:'Kripto boğa piyasası',bad:0,dur:90,min:0,w:2},
pricedown:{n:'Yeşil enerji indirimi',bad:0,dur:120,min:0,w:2},
grant:{n:'Devlet teşviki',bad:0,dur:0,min:0,w:2},
audit:{n:'ISO denetimi',bad:0,dur:0,min:2,w:1},
vip:{n:'VIP müşteri teklifi',bad:0,dur:0,min:1,w:2}
};
const maxL=()=>S.sites.reduce((m,s)=>s.racks.reduce((a,r)=>r?Math.max(a,r.l):a,m),0);
const hasT=k=>S.sites.some(s=>s.racks.some(r=>r&&r.k===k));
const hallFull=()=>{const [c,r]=HALLS[nb('hall')];for(let y=0;y<r;y++)for(let x=0;x<c;x++)if(!S.racks[y*MAXC+x])return false;return true;};
const ACH=[
['r5','Küçük başlangıç','5 rack kur.',()=>nRacks()>=5],
['r15','Büyüyen salon','15 rack kur.',()=>nRacks()>=15],
['r40','Dev salon','40 rack kur.',()=>nRacks()>=40],
['full','Dolu salon','Salonun her karesine rack koy.',()=>hallFull()],
['e1k','İlk bin','Toplam 1K kazan.',()=>S.total>=1e3],
['e1m','Milyoner','Toplam 1M kazan.',()=>S.total>=1e6],
['e1b','Milyarder','Toplam 1B kazan.',()=>S.total>=1e9],
['e1t','Trilyoner','Toplam 1T kazan.',()=>S.total>=1e12],
['e1q','Ekonomi büyüklüğünde','Toplam 1Qa kazan.',()=>S.total>=1e15],
['c1','İlk müşteri','Bir sözleşme imzala.',()=>S.cust.length>=1],
['c5','Portföy','Aynı anda 5 müşteri.',()=>S.cust.length>=5],
['c12','Müşteri hattı','Aynı anda 12 müşteri.',()=>S.cust.length>=12],
['l10','Güçlendirme','Bir racki 10. seviyeye çıkar.',()=>maxL()>=10],
['l25','Ağır sıklet','Bir racki 25. seviyeye çıkar.',()=>maxL()>=25],
['l50','Efsane donanım','Bir racki 50. seviyeye çıkar.',()=>maxL()>=50],
['l100','Yüzüncü seviye','Bir racki 100. seviyeye çıkar.',()=>maxL()>=100],
['s3','Duvar örülü','3. güvenlik seviyesi.',()=>secLv()>=3],
['s6','Sıfır güven','6. güvenlik seviyesi.',()=>secLv()>=6],
['t1','Sertifikalı','Tier I sertifikası al.',()=>nb('tier')>=1],
['t4','Tier IV','Tier IV sertifikası al.',()=>nb('tier')>=4],
['gpu','Yapay zeka çağı','Bir GPU rack kur.',()=>hasT('gpu')],
['qnt','Kuantum atılımı','Bir kuantum düğümü kur.',()=>hasT('qnt')],
['kw1','Megawatt kulübü','1 MW güç yükü.',()=>C.loadT>=1e3],
['kw2','Gigawatt','1 GW güç yükü.',()=>C.loadT>=1e6],
['k100','Tıkla tıkla','100 destek talebi çöz.',()=>S.stats.clicks>=100],
['b10','Fırsat avcısı','10 altın baloncuk topla.',()=>S.stats.bubbles>=10],
['rp','Saygın marka','Ulusal marka rütbesine ulaş.',()=>rankIdx()>=3],
['rp6','İmparator','Bulut imparatoru ol.',()=>rankIdx()>=6],
['fx','Tamirci','25 rack onar.',()=>S.stats.repairs>=25],
['blk','Kalkan','5 saldırıyı engelle.',()=>S.stats.blocked>=5],
['rs10','Laboratuvar','10 teknoloji araştır.',()=>Object.keys(S.r).length>=10],
['ipo','Halka arz','İlk halka arzını yap.',()=>S.ipos>=1]
];

const SEASONS=[
{id:'bf',n:'Efsane Cuma',from:[11,17],to:[11,30],rev:1,svc:{vps:1.4,cdn:1.4,store:1.2},offer:1.5,d:'E-ticaret trafiği patladı: VPS ve CDN geliri +%40.'},
{id:'xm',n:'Yılbaşı alışveriş sezonu',from:[12,10],to:[1,3],rev:1.1,svc:{vps:1.3,store:1.3},offer:1.3,d:'Tüm gelir +%10, VPS ve depolama geliri +%30.'},
{id:'ny',n:'Yeni yıl gecesi',from:[12,31],to:[1,1],rev:1.4,svc:{cdn:2},offer:1.5,d:'Tüm gelir +%40, CDN geliri x2.'},
{id:'vd',n:'Sevgililer günü',from:[2,10],to:[2,15],rev:1.15,svc:{},offer:1.3,d:'Tüm gelir +%15.'},
{id:'fin',n:'Beyanname dönemi',from:[3,1],to:[3,31],rev:1,svc:{store:1.3,vps:1.2},offer:1.2,d:'Depolama +%30, VPS +%20.'},
{id:'gm',n:'Yaz oyun sezonu',from:[6,15],to:[8,31],rev:1,svc:{gpu:1.4,vps:1.2},offer:1.2,d:'GPU geliri +%40, VPS +%20.'},
{id:'sch',n:'Okula dönüş',from:[9,1],to:[9,30],rev:1,svc:{store:1.3,host:1.3},offer:1.2,d:'Depolama ve hosting geliri +%30.'},
{id:'ai',n:'Yapay zeka zirvesi',from:[10,1],to:[10,31],rev:1,svc:{gpu:1.5,hpc:1.5},offer:1.3,d:'GPU ve süper bilgisayar geliri +%50.'}
];
let SEAS={rev:1,svc:{},offer:1,list:[]};
function inSeason(s,d){const v=(d.getMonth()+1)*100+d.getDate();const a=s.from[0]*100+s.from[1],b=s.to[0]*100+s.to[1];return a<=b?(v>=a&&v<=b):(v>=a||v<=b);}
function updSeason(){
  const d=new Date();const act=SEASONS.filter(s=>inSeason(s,d));const o={rev:1,svc:{},offer:1,list:act};
  for(const s of act){o.rev*=s.rev;o.offer*=s.offer;for(const k in s.svc)o.svc[k]=(o.svc[k]||1)*s.svc[k];}
  SEAS=o;
}
function seasonLeft(s){
  const d=new Date();const v=(d.getMonth()+1)*100+d.getDate();const a=s.from[0]*100+s.from[1],b=s.to[0]*100+s.to[1];
  let y=d.getFullYear();if(a>b&&v>=a)y++;
  const n=Math.max(0,Math.ceil((new Date(y,s.to[0]-1,s.to[1],23,59,59)-d)/864e5));return n<=1?'son gün':n+' gün kaldı';
}
const QPOOL=[
{id:'clk',n:'Destek talebi çöz',st:'clicks',t:[25,40,60]},
{id:'bub',n:'Altın baloncuk topla',st:'bubbles',t:[1,2,3]},
{id:'rep',n:'Rack onar',st:'repairs',t:[3,6,10]},
{id:'sgn',n:'Sözleşme imzala',st:'signed',t:[1,2,3]},
{id:'ups',n:'Rack yükselt',st:'ups',t:[10,20,35]},
{id:'res',n:'Teknoloji araştır',st:'res',t:[1,1,2]},
{id:'blk',n:'Saldırı engelle',st:'blocked',t:[1,2,3]},
{id:'ern',n:'Kazanç elde et',st:'total',t:'earn'}
];
/* ===================== DURUM ===================== */
const KEY='rack_imparatorlugu_v1';
let S,C={G:1,hw:1,load:0,cap:0};
function fresh(){
  const racks=new Array(MAXC*MAXR).fill(null);racks[0]={k:'host',l:1,br:false,inv:40};
  return {v:1,cash:200,rp:0,rep:0,t:0,run:0,total:0,shares:0,ipos:0,racks,sites:[{n:SITEN[0],racks,b:{},temp:22}],cs:0,dq:{day:'',list:[]},b:{},r:{},st:{},offers:[],cust:[],ev:[],ach:{},
    stats:{clicks:0,bubbles:0,repairs:0,blocked:0,signed:0,sold:0,ups:0,res:0},oc:{until:0,cd:0},auto:{upg:true,sign:true},tk:{},bf:{maint:0,sprint:0,pen:0},
    last:Date.now(),daily:{day:'',streak:0},snd:false,temp:22,cp:1,ep:1,nextEv:150,nextOffer:6,nextBubble:60,sel:-1,tab:'floor',sub:'pow',tut:true,lastNet:0,lastRp:0,techAcc:0};
}
function parse(raw){
  try{
    const o=JSON.parse(raw);const f=fresh();const s={...f,...o};
    for(const k of ['b','r','st','ach','stats','oc','auto','daily','tk','bf','dq'])s[k]={...f[k],...(o[k]||{})};
    if(!Array.isArray(s.racks)||s.racks.length!==MAXC*MAXR)s.racks=f.racks;
    for(const k of ['offers','cust','ev'])if(!Array.isArray(s[k]))s[k]=[];
    for(const list of [s.offers,s.cust])for(const x of list)if(!x.k||!TYPES[x.k])x.k=(SECTM[x.s]&&SECTM[x.s].svc[0])||'host';
    if(!Array.isArray(o.sites)||!o.sites.length){const b={};for(const id of PS){if(s.b[id]!==undefined){b[id]=s.b[id];delete s.b[id];}}s.sites=[{n:SITEN[0],racks:s.racks,b,temp:s.temp}];s.cs=0;}
    s.sites.forEach((st,i)=>{st.n=st.n||SITEN[i]||('Salon '+(i+1));st.b=st.b||{};if(!Array.isArray(st.racks)||st.racks.length!==MAXC*MAXR)st.racks=new Array(MAXC*MAXR).fill(null);st.temp=st.temp||22;});
    s.cs=clamp(s.cs|0,0,s.sites.length-1);s.racks=s.sites[s.cs].racks;s.temp=s.sites[s.cs].temp;
    if(!Array.isArray(s.dq.list))s.dq.list=[];
    return s;
  }catch(e){return null;}
}
function ser(){return JSON.stringify({...S,racks:undefined});}
function save(){
  try{S.last=Date.now();S.lastNet=C.net||0;S.lastRp=rpRate();localStorage.setItem(KEY,ser());}catch(e){}
}
const PS=new Set(BUY.filter(b=>['pow','cool','net'].includes(b.g)||b.id==='hall').map(b=>b.id));
const nb=id=>(PS.has(id)?S.sites[S.cs].b:S.b)[id]|0;
const nbA=id=>PS.has(id)?S.sites.reduce((s,t)=>s+(t.b[id]|0),0):(S.b[id]|0);
const bset=id=>{const d=PS.has(id)?S.sites[S.cs].b:S.b;d[id]=(d[id]|0)+1;};
const nS=id=>S.st[id]|0;
const secLv=()=>{let n=0;for(let i=1;i<=6;i++)if(nb('sec'+i))n=i;return n;};
const rankIdx=()=>{let i=0;for(let k=0;k<RTH.length;k++)if(S.rep>=RTH[k])i=k;return i;};
const nRacks=()=>S.sites.reduce((n,s)=>n+s.racks.reduce((a,r)=>a+(r?1:0),0),0);
const achCount=()=>Object.keys(S.ach).length;
const evA=k=>S.ev.find(e=>e.k===k);
const custMax=()=>4+2*S.sites.reduce((s,t)=>s+(t.b.hall|0),0)+2*nb('tier')+regSum('slots');
const rpRate=()=>(0.1+0.25*nS('eng')+(C.rpRack||0))*(S.r.rp1?2:1)*(S.r.rp2?2.5:1)*(1+0.1*rankIdx())*(S.t<S.bf.sprint?3:1);
const upCost=(k,l)=>Math.ceil(TYPES[k].cost*0.7*LVF[l]*C.hw);
const unlocked=k=>!TYPES[k].req||S.r[TYPES[k].req];

/* ===================== HESAP ===================== */
function calc(){
  S.sites[S.cs].temp=S.temp;
  const idx=rankIdx();
  let G=1+0.1*S.shares;
  G*=1+0.01*achCount();G*=1+0.05*idx;G*=1+regSum('rev');G*=[1,1.1,1.25,1.5,1.8][nb('tier')];
  if(S.r.eff1)G*=1.15;if(S.r.eff2)G*=1.25;if(S.r.eff3)G*=1.4;if(S.r.eff4)G*=1.8;
  const oc=S.t<S.oc.until;if(oc)G*=1.5;
  if(evA('viral'))G*=1.6;
  const pue=Math.max(1.05,1.9-(S.r.aisle?.25:0)-(S.r.free?.25:0)-(S.r.liquid?.2:0)-(S.r.imm?.15:0)-regSum('pue'));
  const orgF=Math.min(0.85,0.5+0.05*nb('mkt'));
  const cpE=S.cp*(evA('crypto')?3:1);
  const epE=S.ep*(evA('priceup')?1.8:evA('pricedown')?0.5:1);
  const svc={};for(const k of SVCS)svc[k]={cap:0,eff:0,org:0,d:0,dr:0};
  const SC=[];let mineRev=0,kwT=0,loadT=0,broken=0,elec=0,rpRack=0,wq=0,wcap=0;
  S.sites.forEach((st,si)=>{
    let skw=0,sbw=0,smine=0,sbr=0,scap=0;const sc={};
    for(const r of st.racks){
      if(!r)continue;if(r.br){sbr++;continue;}
      const o=rOut(r.k,r.l);
      if(TYPES[r.k].crypto)smine+=o;else{sc[r.k]=(sc[r.k]||0)+o*G;scap+=o*G;}
      skw+=rKW(r.k,r.l);sbw+=rBW(r.k,r.l);
      if(r.k==='gpu')rpRack+=0.02*r.l;else if(r.k==='hpc')rpRack+=0.08*r.l;else if(r.k==='qnt')rpRack+=0.3*r.l;
    }
    if(oc)skw*=1.4;
    let supply=10;for(const k in POWV)supply+=POWV[k]*(st.b[k]|0);
    const ou=S.ev.find(e=>e.k==='outage'&&e.sid===si);if(ou)supply*=1-ou.sev;
    const sload=skw*pue;const pThr=sload>0?Math.min(1,supply/sload):1;
    let cool=8;for(const k in COOLV)cool+=COOLV[k]*(st.b[k]|0);
    if(S.ev.some(e=>e.k==='heat'&&e.sid===si))cool*=0.75;
    const heatR=cool>0?skw/cool:9;const t=st.temp;const hThr=t<=30?1:Math.max(0.25,1-(t-30)/20);
    let nc=2;for(const k in NETV)nc+=NETV[k]*(st.b[k]|0);
    const nd=sbw*(S.ev.some(e=>e.k==='ddos'&&e.sid===si)?3:1);
    const nThr=nd>0?Math.min(1,nc/nd):1;
    const q=Math.min(pThr,hThr,nThr);
    for(const k in sc){svc[k].cap+=sc[k];svc[k].eff+=sc[k]*q;}
    mineRev+=smine*G*cpE*q;
    elec+=skw*pue*epE*0.15*(1-Math.min(0.3,0.01*(st.b.solar|0)))*(1-regSum('elec'));
    wq+=q*(scap+1e-9);wcap+=scap+1e-9;kwT+=skw;loadT+=sload;broken+=sbr;
    SC.push({n:st.n,supply,load:sload,kw:skw,cool,heatR,temp:t,hThr,pThr,nc,nd,nThr,q,broken:sbr});
  });
  const q=wcap>1e-6?wq/wcap:1;
  for(const c of S.cust){const s=svc[c.k];if(s){const d=c.nd*G;s.d+=d;s.dr+=d*c.mult;}}
  let capG=0,D=0,used=0,effT=0,rev=0;
  for(const k of SVCS){const s=svc[k];s.org=s.cap*orgF;s.D=s.org+s.d;
    s.served=s.D>0?Math.min(1,s.eff/s.D):1;s.load=s.eff>0?s.D/s.eff:(s.D>0?9:0);s.q=s.cap>0?s.eff/s.cap:0;
    s.rev=(s.org+s.dr)*s.served*(SEAS.svc[k]||1)*SEAS.rev;capG+=s.cap;D+=s.D;used+=Math.min(s.D,s.eff);effT+=s.eff;rev+=s.rev;}
  let sal=0;for(const s of STAFF)sal+=s.sal*nS(s.id);sal*=1+0.5*nb('tier');
  const gross=rev+mineRev;const cu=SC[S.cs];
  C={G,pue,load:cu.load,loadT,kw:cu.kw,supply:cu.supply,pThr:cu.pThr,cool:cu.cool,heatR:cu.heatR,hThr:cu.hThr,nc:cu.nc,nd:cu.nd,nThr:cu.nThr,q,orgF,cap:capG,organic:capG*orgF,D,util:effT>0?used/effT:0,svc,sites:SC,rev,mine:mineRev,gross,elec,sal,cost:elec+sal,net:gross-elec-sal,broken,hw:evA('chip')?1.3:1,oc,cpE,epE,idx,rpRack};
}

/* ===================== OYUN MANTIĞI ===================== */
const HIST={net:[],load:[],temp:[]},LOG=[];let logId=0;
function toast(m,cls){
  LOG.push({id:++logId,t:S?S.t:0,m,c:cls});if(LOG.length>30)LOG.shift();
  const t=document.createElement('div');t.className='toast '+(cls||'');t.textContent=m;
  const box=$('#toasts');box.appendChild(t);while(box.children.length>2)box.removeChild(box.firstChild);
  document.body.classList.add('hasT');setTimeout(()=>{t.remove();if(!box.children.length)document.body.classList.remove('hasT');},3200);
}
let AC=null;
function beep(f,d,ty,v){
  if(!S.snd)return;
  try{AC=AC||new(window.AudioContext||window.webkitAudioContext)();const o=AC.createOscillator(),g=AC.createGain();
    o.type=ty||'sine';o.frequency.value=f;g.gain.value=v||0.05;o.connect(g);g.connect(AC.destination);o.start();
    g.gain.exponentialRampToValueAtTime(0.0001,AC.currentTime+(d||0.08));o.stop(AC.currentTime+(d||0.08)+0.02);}catch(e){}
}
function fx(txt,x,y,col){
  const e=document.createElement('div');e.className='fx';e.textContent=txt;e.style.left=x+'px';e.style.top=y+'px';e.style.color=col||'#ffb84a';
  document.body.appendChild(e);setTimeout(()=>e.remove(),1000);
}
function bcost(it){return Math.ceil(it.c(nb(it.id)));}
function buyItem(id){
  const it=BUY.find(b=>b.id===id);if(!it)return;
  if(nb(id)>=it.max)return;if(it.lock&&it.lock())return;
  const c=bcost(it);if(S.cash<c)return;
  S.cash-=c;bset(id);beep(560,0.08);beep(840,0.1);
  if(id==='site'){S.sites.push({n:SITEN[S.sites.length]||('Salon '+(S.sites.length+1)),racks:new Array(MAXC*MAXR).fill(null),b:{},temp:22});toast('Yeni salon açıldı: '+S.sites[S.sites.length-1].n+'. Üstteki salon sekmesinden geçiş yap.','gold');}
  if(id==='hall'){layoutDirty=true;toast('Salon büyüdü: '+HALLS[nb('hall')].join(' x ')+' kare','good');}
  if(id==='tier')toast('Tier '+['','I','II','III','IV'][nb('tier')]+' sertifikası alındı.','gold');
  calc();render(true);
}
function hire(id){
  const s=STAFF.find(x=>x.id===id);const n=nS(id);if(n>=s.max)return;
  const c=Math.ceil(s.base*Math.pow(s.gr,n));if(S.cash<c)return;
  S.cash-=c;S.st[id]=n+1;beep(520,0.08);calc();render(true);
}
const cashPerRP=()=>Math.max(20,C.gross/Math.max(0.05,rpRate())*0.6);
function doRes(id,quick){
  const r=RESM[id];if(S.r[id]||!r.req.every(x=>S.r[x]))return;
  if(S.rp>=r.c)S.rp-=r.c;
  else if(quick){const cc=(r.c-S.rp)*cashPerRP();if(S.cash<cc)return;S.cash-=cc;S.rp=0;}
  else return;
  S.r[id]=1;S.stats.res++;toast('Araştırma tamam: '+r.n,'good');beep(700,0.1);beep(1000,0.12);calc();render(true);
}
function placeRack(i,k){
  if(S.racks[i]||!unlocked(k))return;const c=Math.ceil(TYPES[k].cost*C.hw);if(S.cash<c)return;
  S.cash-=c;S.racks[i]={k,l:1,br:false,inv:c};beep(480,0.07);beep(720,0.09);calc();renderSel();
}
function upPlan(rk,n){
  let l=rk.l,cost=0,cnt=0;const lim=n==='max'?999:+n;
  while(cnt<lim&&l<MAXLV){const c=upCost(rk.k,l);if(n==='max'&&cost+c>S.cash)break;cost+=c;l++;cnt++;}
  if(n==='max'&&cnt===0&&rk.l<MAXLV){cost=upCost(rk.k,rk.l);cnt=1;l=rk.l+1;}
  return {cnt,cost,l};
}
function upgrade(i,n,st){
  const rk=(st||S.sites[S.cs]).racks[i];if(!rk)return;const p=upPlan(rk,n);if(!p.cnt||S.cash<p.cost)return;
  S.cash-=p.cost;rk.inv+=p.cost;S.stats.ups+=p.cnt;
  const before=rk.l;rk.l=p.l;rk.fl=performance.now();rk.fd=p.l-before;
  for(const m of MS)if(before<m&&rk.l>=m)toast(TYPES[rk.k].n+' seviye '+m+': üretim x2!','gold');
  beep(600,0.06);beep(900,0.08);calc();renderSel();
}
function sellRack(i){const rk=S.racks[i];if(!rk)return;S.cash+=Math.floor(rk.inv*0.5);S.racks[i]=null;S.stats.sold++;calc();renderSel();}
function repair(i){const rk=S.racks[i];if(!rk||!rk.br)return;rk.br=false;S.stats.repairs++;beep(420,0.06);calc();}
function repairAll(){
  const n=C.broken;if(!n)return;
  const c=n*Math.max(10,C.gross*2);if(S.cash<c)return;S.cash-=c;S.sites.forEach(st=>st.racks.forEach(r=>{if(r&&r.br){r.br=false;S.stats.repairs++;}}));calc();renderSel();
}
const ticketVal=()=>1+Math.max(0,C.gross)*0.2;
function ticket(e){
  const v=ticketVal();S.cash+=v;S.run+=v;S.total+=v;S.stats.clicks++;beep(900,0.04,'triangle',0.03);
  if(e&&e.clientX!==undefined)fx('+'+$$(v),e.clientX-14,e.clientY-20);
}
function overclock(){
  if(S.t<S.oc.until||S.t<S.oc.cd)return;S.oc.until=S.t+15;S.oc.cd=S.t+75;toast('Overclock açık: gelir x1.5, ısı ve arıza riski artar.','gold');beep(300,0.2,'sawtooth',0.04);calc();
}
function genOffer(vip){
  const idx=rankIdx();const av=SECT.filter(s=>s.rep<=idx);
  const s=vip?pick(av.slice(-3)):pick(av);
  let ks=s.svc.filter(unlocked);if(!ks.length)ks=['host'];const k=pick(ks);
  const ref=Math.max(C.svc&&C.svc[k]?C.svc[k].cap:0,TYPES[k].out*(C.G||1)*2);
  const d=Math.max(0.8,ref*rnd(0.1,0.24))*(vip?2:1);
  const mult=s.mult*rnd(0.92,1.15)*(vip?1.6:1);
  S.offers.push({id:'o'+Math.random().toString(36).slice(2,8),s:s.id,k,name:pick(PRE)+' '+pick(s.sfx),nd:d/C.G,mult,sla:s.sla,fee:Math.ceil(d*mult*45),exp:S.t+rnd(90,170),vip:!!vip});
}
function offerLock(o){
  const s=SECTM[o.s];const m=[];
  if(!(C.svc&&C.svc[o.k]&&C.svc[o.k].cap>0))m.push(TYPES[o.k].n+' rack gerekli');
  if(secLv()<s.sec)m.push('Güvenlik '+s.sec);if(nb('tier')<s.tier)m.push('Tier '+s.tier);
  if(S.cust.length>=custMax())m.push('Kapasite dolu');
  return m;
}
function signOffer(id){
  const o=S.offers.find(x=>x.id===id);if(!o||S.cash<o.fee||offerLock(o).length)return;
  S.cash-=o.fee;S.offers=S.offers.filter(x=>x!==o);
  S.cust.push({id:o.id,name:o.name,s:o.s,k:o.k,nd:o.nd,mult:o.mult,sla:o.sla,sat:70,vip:o.vip});
  S.stats.signed++;S.rep+=3+2*rankIdx();toast(o.name+' ile sözleşme imzalandı.','good');beep(660,0.08);beep(990,0.1);calc();render(true);
}
function tradePlan(rk,k){
  const nc=Math.ceil(TYPES[k].cost*C.hw);let credit=rk.inv*0.8;const pay=Math.max(0,nc-credit);credit=Math.max(0,credit-nc);
  let l=1;while(l<MAXLV){const c=upCost(k,l);if(credit<c)break;credit-=c;l++;}
  return {pay,l,nc};
}
function tradeIn(i,k){
  const rk=S.racks[i];if(!rk||!unlocked(k)||k===rk.k)return;const p=tradePlan(rk,k);if(S.cash<p.pay)return;
  S.cash-=p.pay;S.racks[i]={k,l:p.l,br:false,inv:Math.ceil(rk.inv*0.8+p.pay)};toast('Takas tamam: '+TYPES[k].n+' seviye '+p.l,'good');beep(520,0.08);beep(780,0.1);calc();renderSel();
}
function planPrep(k){
  const T=TYPES[k];const cu=C.sites[S.cs];const N=PREPN;
  const need={pow:Math.max(0,T.kw*C.pue*N-(cu.supply-cu.load)),cool:Math.max(0,T.kw*N-(cu.cool-cu.kw)),net:Math.max(0,T.bw*N-(cu.nc-cu.nd))};
  const V={pow:POWV,cool:COOLV,net:NETV};let cost=0;const buys=[];const added={};
  for(const g of ['pow','cool','net']){
    let d=need[g];let guard=0;
    while(d>0&&guard++<300){
      let best=null,bs=Infinity;
      for(const it of BUY){if(it.g!==g||!V[g][it.id])continue;const n=nb(it.id)+(added[it.id]||0);if(n>=it.max||(it.lock&&it.lock()))continue;const sc=it.c(n)/V[g][it.id];if(sc<bs){bs=sc;best=it;}}
      if(!best)return {ok:false,cost,buys};
      const n=nb(best.id)+(added[best.id]||0);cost+=Math.ceil(best.c(n));added[best.id]=(added[best.id]||0)+1;buys.push(best.id);d-=V[g][best.id];
    }
  }
  return {ok:true,cost,buys};
}
function prepInfra(k){
  const pl=planPrep(k);if(!pl.ok||!pl.cost||S.cash<pl.cost)return;
  S.cash-=pl.cost;for(const id of pl.buys)bset(id);toast('Altyapı hazırlandı: '+pl.buys.length+' parça eklendi.','good');beep(560,0.08);beep(840,0.1);calc();renderSel();
}
function switchSite(i){
  if(i===S.cs||!S.sites[i])return;S.sites[S.cs].temp=S.temp;S.cs=i;S.racks=S.sites[i].racks;S.temp=S.sites[i].temp;S.sel=-1;layoutDirty=true;calc();render(true);
}
function hashStr(s){let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619);}return h>>>0;}
const statOf=st=>st==='total'?S.total:(S.stats[st]|0);
const qProg=q=>Math.min(q.t,Math.max(0,statOf(q.st)-q.base));
function genQuests(){
  const day=today();let seed=hashStr(day+'q');const rr=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
  const pool=QPOOL.slice();const list=[];const net=Math.max(1,C.net||1),rp=rpRate();
  for(let i=0;i<3;i++){
    const q=pool.splice(Math.floor(rr()*pool.length),1)[0];
    const t=q.t==='earn'?Math.max(2000,Math.round(net*[300,600,1200][i])):q.t[i];
    const rw=[{c:Math.max(500,net*150)},{c:Math.max(1000,net*300),p:Math.max(5,rp*120)},{c:Math.max(2000,net*600),p:Math.max(10,rp*300),r:15*(1+rankIdx())}][i];
    list.push({id:q.id,n:q.n,st:q.st,t,base:statOf(q.st),rw,claimed:false});
  }
  S.dq={day,list};
}
const claimable=()=>S.dq.list.some(q=>!q.claimed&&qProg(q)>=q.t);
function qClaim(i){
  const q=S.dq.list[i];if(!q||q.claimed||qProg(q)<q.t)return;q.claimed=true;const r=q.rw;
  if(r.c)S.cash+=r.c;if(r.p)S.rp+=r.p;if(r.r)S.rep+=r.r;toast('Görev tamam: '+q.n,'gold');beep(800,0.1);beep(1200,0.15);render(true);
}
function questRows(){
  const rows=[{k:'qh',c:'sum',h:'<div class="selhd"><h4>Günlük görevler</h4><span class="tag">Her gün yenilenir</span></div>'}];
  S.dq.list.forEach((q,i)=>{
    const p=qProg(q);const done=p>=q.t;
    const rw=[q.rw.c?$$(q.rw.c):'',q.rw.p?fmt(q.rw.p)+' Ar-Ge':'',q.rw.r?'+'+fmt(q.rw.r)+' itibar':''].filter(Boolean).join(' · ');
    rows.push({k:'q'+i,c:'row cust'+(q.claimed?' done':''),h:'<div class="i"><h4>'+q.n+' <em '+ta('qp'+i,q.st==='total'?$$(p)+' / '+$$(q.t):p+' / '+q.t)+'></em></h4><p>Ödül: '+rw+'</p><div class="bar"><i '+fa('qf'+i,p/q.t)+'></i></div></div>'+(q.claimed?'<span class="tag">Alındı</span>':'<button class="btn" data-a="qclaim" data-i="'+i+'"'+(done?'':' disabled')+'>Ödülü al</button>')});
  });
  return rows;
}
function doTask(id){
  const t=TASKS.find(x=>x.id===id);if(!t||nS(t.st)<1||S.t<(S.tk[id]||0))return;const c=t.cost();if(S.cash<c)return;
  S.cash-=c;S.tk[id]=S.t+t.cd;
  if(id==='maint'){S.bf.maint=S.t+120;toast('Önleyici bakım başladı: arıza şansı düştü.','good');}
  if(id==='sprint'){S.bf.sprint=S.t+60;toast('Ar-Ge sprinti: puan üretimi x3.','good');}
  if(id==='pen'){S.bf.pen=S.t+180;S.rep+=5;toast('Sızma testi: 3 dk boyunca saldırılar engellenecek.','good');}
  if(id==='road'){genOffer();genOffer();toast('Satış turu: yeni teklifler geldi.','good');}
  beep(640,0.08);calc();render(true);
}
function startEv(k){
  const d=EVD[k];const sec=secLv();const idx=rankIdx();
  if(k==='fail'){
    const live=[];S.sites.forEach((st,si)=>st.racks.forEach((r,i)=>{if(r&&!r.br)live.push([si,i]);}));if(!live.length)return;
    const n=Math.min(live.length,1+Math.floor(Math.random()*Math.max(1,live.length/8)));
    for(let j=0;j<n;j++){const p=live.splice(Math.floor(Math.random()*live.length),1)[0];S.sites[p[0]].racks[p[1]].br=true;}
    toast(n+' rack arızalandı. Dokunarak onar.','bad');beep(200,0.2,'square',0.04);return;
  }
  if(k==='grant'){const g=Math.max(100,C.net*90);S.cash+=g;toast('Devlet teşviki: +'+$$(g),'gold');return;}
  if(k==='audit'){
    if(sec>=1+idx){S.rep+=15+5*idx;S.rp+=20*(1+idx);toast('ISO denetimi başarılı: itibar ve Ar-Ge puanı kazandın.','good');}
    else{const f=S.cash*0.03;S.cash-=f;S.rep=Math.max(0,S.rep-10);toast('ISO denetimi başarısız: '+$$(f)+' ceza.','bad');}
    return;
  }
  if(k==='vip'){genOffer(true);toast('VIP müşteri teklifi geldi. Müşteri sekmesine bak.','gold');return;}
  if(k==='ransom'||k==='ddos'){
    if(S.t<S.bf.pen){S.stats.blocked++;toast(d.n+' sızma testi sayesinde engellendi.','good');return;}
    const ch=Math.min(0.9,0.12*nS('soc')+(sec>=4?0.25:0));
    if(Math.random()<ch){S.stats.blocked++;toast(d.n+' otomatik engellendi.','good');return;}
  }
  const e={k,end:S.t+d.dur,born:S.t};
  if(k==='outage'||k==='heat'||k==='ddos')e.sid=Math.floor(Math.random()*S.sites.length);
  if(k==='outage'){const st=S.sites[e.sid];e.sev=0.7*Math.pow(0.85,st.b.gen|0)*Math.pow(0.88,st.b.ups|0);}
  if(k==='fire'){const live=[];S.sites.forEach((st,si)=>st.racks.forEach((r,i)=>{if(r)live.push([si,i]);}));if(!live.length)return;if(sec>=5){S.stats.blocked++;toast('Yangın otomatik söndürüldü.','good');return;}const pp=pick(live);e.sid=pp[0];e.ix=pp[1];}
  S.ev.push(e);toast(d.n+'!',d.bad?'bad':'good');if(d.bad)beep(220,0.25,'square',0.04);
}
function endEv(e,expired){
  if(e.k==='ransom'&&expired){const l=S.cash*0.08*Math.pow(0.85,secLv());S.cash-=l;S.rep=Math.max(0,S.rep-10);toast('Fidye yazılımı veri kaybettirdi: -'+$$(l),'bad');}
  if(e.k==='fire'&&expired){const fs=S.sites[e.sid]||S.sites[0];const rk=fs.racks[e.ix];if(rk){fs.racks[e.ix]=null;toast('Yangında bir rack yandı.','bad');S.rep=Math.max(0,S.rep-8);}}
  if(e.k==='outage'&&expired)toast('Şebeke geri geldi.','good');
}
function evAct(k){
  const e=evA(k);if(!e)return;
  if(k==='outage'){e.end=S.t+(e.end-S.t)*0.4;toast('Operatör arandı: kesinti kısalıyor.','good');}
  else if(k==='heat'){const c=Math.max(50,C.gross*25);if(S.cash<c)return;S.cash-=c;S.ev=S.ev.filter(x=>x!==e);toast('Acil soğutma kamyonu geldi.','good');}
  else if(k==='ddos'||k==='ransom'||k==='fire'){S.ev=S.ev.filter(x=>x!==e);S.stats.blocked++;S.rep+=2;toast('Müdahale başarılı.','good');beep(800,0.1);}
  calc();render(true);
}
function bubble(){
  if(document.hidden)return;
  const b=document.createElement('button');b.className='bub';b.innerHTML='SPOT<br>TALEP';
  const W=innerWidth,H=innerHeight;b.style.left=clamp(rnd(20,W-90),10,W-80)+'px';b.style.top=clamp(rnd(170,H-140),150,H-130)+'px';
  b.setAttribute('aria-label','Spot talep bonusu');
  b.addEventListener('click',e=>{
    e.stopPropagation();const r=Math.random();let m;
    if(r<0.6){const g=Math.max(25,C.gross*rnd(45,110));S.cash+=g;S.run+=g;S.total+=g;m='Spot talep: +'+$$(g);}
    else if(r<0.85){const g=Math.max(2,rpRate()*rnd(45,100));S.rp+=g;m='Spot talep: +'+fmt(g)+' Ar-Ge puanı';}
    else{S.ev.push({k:'viral',end:S.t+45,born:S.t});m='Spot talep: 45 sn gelir x1.6';}
    S.stats.bubbles++;toast(m,'gold');beep(880,0.06);beep(1180,0.1);fx('+',e.clientX,e.clientY);b.remove();calc();
  });
  document.body.appendChild(b);setTimeout(()=>b.remove(),9600);
}
function checkAch(){
  for(const a of ACH){if(S.ach[a[0]])continue;if(a[3]()){S.ach[a[0]]=1;S.rep+=10;toast('Başarım: '+a[1]+' (+%1 gelir)','gold');beep(740,0.1);beep(1100,0.15);}}
}
function offline(dt){
  if(dt<30)return null;dt=Math.min(dt,43200);
  const g=Math.max(0,S.lastNet)*dt*0.5,rp=S.lastRp*dt*0.5;
  S.cash+=g;S.rp+=rp;S.run+=g;S.total+=g;S.t+=dt;return {dt,g,rp};
}

function step(dt){
  S.t+=dt;
  for(let si=0;si<S.sites.length;si++){
    const sc=C.sites[si];if(!sc)continue;const r=sc.heatR||0;let tg=20+10*Math.min(r,1)+(r>1?40*(r-1):0);tg=Math.min(tg,80);
    const st=S.sites[si];if(si===S.cs)st.temp=S.temp;st.temp+=(tg-st.temp)*Math.min(1,dt*0.12);if(si===S.cs)S.temp=st.temp;
  }
  calc();
  S.cash=Math.max(0,S.cash+C.net*dt);
  if(C.net>0){S.run+=C.net*dt;S.total+=C.net*dt;}
  S.rp+=rpRate()*dt;
  const idx=C.idx;
  S.rep+=0.1*C.q*C.q*(1+0.35*S.cust.length)*(1+0.6*idx)*dt;
  if(C.q<0.7)S.rep=Math.max(0,S.rep-0.3*dt);
  for(let i=S.cust.length-1;i>=0;i--){
    const c=S.cust[i];
    const sv=C.svc[c.k];const qc=sv?sv.q*sv.served:0;
    if(qc>=c.sla)c.sat=Math.min(100,c.sat+dt*1.2);else c.sat-=dt*(2+(c.sla-qc)*30);
    if(c.sat<=0){S.cust.splice(i,1);S.rep=Math.max(0,S.rep-8);toast(c.name+' memnun kalmadı ve ayrıldı.','bad');}
  }
  S.offers=S.offers.filter(o=>o.exp>S.t);
  S.nextOffer-=dt;
  if(S.nextOffer<=0){
    const mx=3+Math.floor(nS('sales')/3)+(S.r.sales1?1:0);
    if(S.offers.length<mx)genOffer();
    S.nextOffer=28/(1+0.25*nS('sales'))/(S.r.sales1?1.25:1)/SEAS.offer*rnd(0.8,1.2);
  }
  for(const e of S.ev.slice()){if(S.t>=e.end){S.ev=S.ev.filter(x=>x!==e);endEv(e,true);}}
  S.nextEv-=dt;
  if(S.nextEv<=0){
    S.nextEv=rnd(70,150)*(1+0.12*nb('tier'));
    const ok=Object.keys(EVD).filter(k=>EVD[k].min<=idx&&!(EVD[k].bad&&S.t<240)&&!evA(k));
    const tot=ok.reduce((s,k)=>s+EVD[k].w,0);let x=Math.random()*tot,ch=ok[0];
    for(const k of ok){x-=EVD[k].w;if(x<=0){ch=k;break;}}
    if(ch)startEv(ch);
  }
  S.nextBubble-=dt;if(S.nextBubble<=0){S.nextBubble=rnd(55,110);bubble();}
  let failed=0;
  for(const st of S.sites){
    const pf=0.0005*dt*(1+Math.max(0,st.temp-36)*0.4)*Math.pow(0.93,nS('tech'))*(S.t<S.bf.maint?0.2:1)*(C.oc?3:1)*(1-0.15*nb('tier'));
    for(const r of st.racks){if(r&&!r.br&&Math.random()<pf){r.br=true;failed++;}}
  }
  if(failed){toast('Rack arızalandı. Dokunarak onar.','bad');}
  if(nS('tech')&&C.broken){S.techAcc+=dt*nS('tech')/6;while(S.techAcc>=1){S.techAcc-=1;let fixed=false;for(const st of S.sites){const b=st.racks.findIndex(r=>r&&r.br);if(b>=0){st.racks[b].br=false;S.stats.repairs++;fixed=true;break;}}if(!fixed){S.techAcc=0;break;}}}
  else S.techAcc=0;
  acc.m+=dt;acc.s+=dt;acc.a+=dt;acc.c+=dt;acc.h+=dt;
  if(acc.h>=2){acc.h=0;HIST.net.push(C.net);HIST.load.push(Math.max(...C.sites.map(s=>s.supply>0?s.load/s.supply:0)));HIST.temp.push(Math.max(...C.sites.map(s=>s.temp)));for(const k in HIST)if(HIST[k].length>90)HIST[k].shift();}
  if(acc.m>=5){acc.m=0;S.cp=clamp(S.cp*Math.exp(rnd(-0.12,0.12)+(1-S.cp)*0.05),0.3,4);}
  if(acc.s>=20){acc.s=0;S.ep=clamp(S.ep*Math.exp(rnd(-0.06,0.06)+(1-S.ep)*0.08),0.7,1.6);}
  if(acc.a>=1){
    acc.a=0;
    if(S.r.auto1&&S.auto.upg)autoUp();
    if(S.r.auto2&&S.auto.sign)autoSign();
    if(++acc.z>=30){acc.z=0;updSeason();}
    if(S.dq.day!==today())genQuests();
  }
  if(acc.c>=2){acc.c=0;checkAch();}
}
const acc={m:0,s:0,a:0,c:0,h:0,z:0};
function autoUp(){
  for(let si=0;si<S.sites.length;si++){
    const st=S.sites[si];
    for(let n=0;n<3;n++){
      const sc=C.sites[si];if(!sc||sc.pThr<1||sc.heatR>0.95||sc.nThr<1)break;
      let best=-1,bs=Infinity;
      for(let i=0;i<st.racks.length;i++){const r=st.racks[i];if(!r||r.br||r.l>=MAXLV)continue;
        const c=upCost(r.k,r.l),g=rOut(r.k,r.l+1)-rOut(r.k,r.l);const s2=c/g;if(s2<bs&&c<=S.cash*0.25&&c/(g*C.G*0.7)<=900){bs=s2;best=i;}}
      if(best<0)break;upgrade(best,1,st);calc();
    }
  }
}
function autoSign(){
  let best=null;
  for(const o of S.offers){if(offerLock(o).length||S.cash<o.fee*3)continue;if(!best||o.nd*o.mult>best.nd*best.mult)best=o;}
  if(best)signOffer(best.id);
}

/* ===================== CANVAS ===================== */
const cv=$('#cv'),cx=cv.getContext('2d');
let L={tw:80,th:40,ox:0,oy:0,W:300,H:200,dpr:1,cols:4,rows:2,rh:80};
let layoutDirty=true;
function layout(){
  const W=cv.parentElement.clientWidth;if(!W)return false;
  const [cols,rows]=HALLS[nb('hall')];
  const ts=Math.min(W>=720?112:84,Math.floor((W-12)/cols));
  const H=rows*ts+12;
  const dpr=Math.min(2,window.devicePixelRatio||1);
  if(cv.width!==Math.round(W*dpr)||cv.height!==Math.round(H*dpr)){cv.width=Math.round(W*dpr);cv.height=Math.round(H*dpr);cv.style.height=H+'px';}
  L={tw:ts,th:ts,rh:0,W,H,dpr,cols,rows,ox:(W-(cols-1)*ts)/2,oy:ts/2+6};layoutDirty=false;return true;
}
const pos=(c,r)=>[L.ox+c*L.tw,L.oy+r*L.th];
function hex(h){return [parseInt(h.slice(1,3),16),parseInt(h.slice(3,5),16),parseInt(h.slice(5,7),16)];}
function mixC(a,b,t){const A=hex(a),B=hex(b);return 'rgb('+A.map((v,i)=>Math.round(v+(B[i]-v)*t)).join(',')+')';}
const tcol={};
for(const k in TYPES){const c=TYPES[k].c;tcol[k]={top:mixC(c,'#2b3e55',0.55),left:mixC(c,'#18242f',0.78),right:mixC(c,'#101922',0.84)};}
function poly(pts,fill,stroke){cx.beginPath();cx.moveTo(pts[0][0],pts[0][1]);for(let i=1;i<pts.length;i++)cx.lineTo(pts[i][0],pts[i][1]);cx.closePath();if(fill){cx.fillStyle=fill;cx.fill();}if(stroke){cx.strokeStyle=stroke;cx.lineWidth=1;cx.stroke();}}
function rr(x,y,w,h,r){cx.beginPath();if(cx.roundRect)cx.roundRect(x,y,w,h,r);else cx.rect(x,y,w,h);}
function drawTile(c,r,heat,i,t){
  const [sx,sy]=pos(c,r);const s=L.tw-3;
  rr(sx-s/2,sy-s/2,s,s,5);cx.fillStyle=(c+r)%2?'#162333':'#182739';cx.fill();cx.strokeStyle='#243a52';cx.lineWidth=1;cx.stroke();
  if(heat>0){rr(sx-s/2,sy-s/2,s,s,5);cx.fillStyle='rgba(255,90,60,'+(heat*0.28).toFixed(3)+')';cx.fill();}
  if(!S.racks[i]){cx.fillStyle='rgba(120,150,180,'+(S.sel===i?0.9:0.28)+')';cx.font='600 '+Math.round(L.tw*0.4)+'px Chakra Petch,sans-serif';cx.textAlign='center';cx.textBaseline='middle';cx.fillText('+',sx,sy);}
}
function drawRack(c,r,rk,i,t,heat){
  const [sx,sy]=pos(c,r);const s=L.tw-3;const bw=s*0.8,bh=s*0.86;const x0=sx-bw/2,y0=sy-bh/2;const tc=TYPES[rk.k].c;const col=tcol[rk.k];
  rr(x0+2,y0+3,bw,bh,6);cx.fillStyle='rgba(0,0,0,.35)';cx.fill();
  rr(x0,y0,bw,bh,6);cx.fillStyle=col.top;cx.fill();cx.lineWidth=2;cx.strokeStyle=hexA(tc,0.85);cx.stroke();
  const n=4+(rk.l>=10)+(rk.l>=25)+(rk.l>=50)+(rk.l>=100);
  const top=y0+bh*0.08,span=bh*0.60;
  for(let j=0;j<n;j++){
    const yy=top+span*(j+0.5)/n,uh=span/n*0.62;
    rr(x0+bw*0.1,yy-uh/2,bw*0.8,uh,2);cx.fillStyle='rgba(8,14,22,.6)';cx.fill();
    const ph=i*1.7+j*2.3;let on;
    if(rk.br)on=Math.sin(t*9+ph)>0.2?1:0.1;else on=0.45+0.55*Math.sin(t*(2+(j%3))+ph);
    cx.fillStyle=rk.br?'rgba(255,90,80,'+on.toFixed(2)+')':hexA(tc,clamp(on,0.15,1));
    cx.beginPath();cx.arc(x0+bw*0.2,yy,Math.max(1.3,L.tw*0.025),0,6.283);cx.fill();
    cx.beginPath();cx.arc(x0+bw*0.31,yy,Math.max(1,L.tw*0.02),0,6.283);cx.fill();
  }
  const sh=S.temp>34?clamp((S.temp-34)/16,0,0.55):0;
  if(sh>0){rr(x0,y0,bw,bh,6);cx.fillStyle='rgba(255,70,40,'+sh.toFixed(2)+')';cx.fill();}
  if(C.oc){rr(x0,y0,bw,bh,6);cx.fillStyle='rgba(85,214,230,'+(0.2+0.12*Math.sin(t*8)).toFixed(2)+')';cx.fill();}
  const fs=Math.max(10,Math.round(L.tw*0.2));cx.font='700 '+fs+'px IBM Plex Mono,monospace';cx.textAlign='center';cx.textBaseline='middle';
  const txt=String(rk.l),pw=cx.measureText(txt).width+10,py=y0+bh*0.84,ph2=fs*1.25;
  const ms=MS.filter(m=>rk.l>=m).length;const bc=ms>=5?'#ffb84a':ms>=3?'#8fe3a8':ms>=1?'#6fc3ff':'#4a6078';
  rr(sx-pw/2,py-ph2/2,pw,ph2,4);cx.fillStyle='rgba(8,14,22,.92)';cx.fill();cx.lineWidth=1.5;cx.strokeStyle=bc;cx.stroke();
  cx.fillStyle=ms?bc:'#fff';cx.fillText(txt,sx,py+1);
  if(rk.fl){const a=1-(performance.now()-rk.fl)/900;if(a>0){rr(x0,y0,bw,bh,6);cx.fillStyle='rgba(255,255,255,'+(a*0.5).toFixed(2)+')';cx.fill();cx.fillStyle='rgba(255,210,100,'+a.toFixed(2)+')';cx.fillText('+'+rk.fd,sx,y0-4-(1-a)*fs*1.5);}else rk.fl=0;}
  if(rk.br){cx.fillStyle='#ff6a5e';cx.font='800 '+Math.round(L.tw*0.34)+'px Chakra Petch,sans-serif';cx.fillText('!',sx+bw*0.32,y0+bh*0.2);}
  const fe=S.ev.find(e=>e.k==='fire'&&e.ix===i&&e.sid===S.cs);
  if(fe){cx.fillStyle='rgba(255,'+Math.round(120+80*Math.sin(t*12))+',30,.85)';cx.beginPath();cx.arc(sx,sy,L.tw*0.2+Math.sin(t*14)*2,0,6.283);cx.fill();}
}
function hexA(h,a){const A=hex(h);return 'rgba('+A[0]+','+A[1]+','+A[2]+','+a.toFixed(2)+')';}
function draw(ts){
  requestAnimationFrame(draw);
  if(S.tab!=='floor'||document.hidden)return;
  if(ts-draw.last<33)return;draw.last=ts;
  if(layoutDirty||cv.parentElement.clientWidth!==L.W)if(!layout())return;
  const t=ts/1000;cx.setTransform(L.dpr,0,0,L.dpr,0,0);cx.clearRect(0,0,L.W,L.H);
  const heat=clamp((S.temp-27)/18,0,1);
  for(let r=0;r<L.rows;r++)for(let c=0;c<L.cols;c++){
    const i=r*MAXC+c;drawTile(c,r,heat,i,t);const rk=S.racks[i];if(rk)drawRack(c,r,rk,i,t,heat);
  }
  if(S.sel>=0){const c=S.sel%MAXC,r=Math.floor(S.sel/MAXC);if(c<L.cols&&r<L.rows){const [sx,sy]=pos(c,r);const s=L.tw-3;rr(sx-s/2,sy-s/2,s,s,5);cx.strokeStyle='#ffb84a';cx.lineWidth=2.5;cx.stroke();}}
}
draw.last=0;
function pip(x,y,p){let ins=false;for(let i=0,j=p.length-1;i<p.length;j=i++){if((p[i][1]>y)!==(p[j][1]>y)&&x<(p[j][0]-p[i][0])*(y-p[i][1])/(p[j][1]-p[i][1])+p[i][0])ins=!ins;}return ins;}
function tileAt(px,py){
  const c=Math.floor((px-L.ox)/L.tw+0.5),r=Math.floor((py-L.oy)/L.th+0.5);
  if(c>=0&&c<L.cols&&r>=0&&r<L.rows)return r*MAXC+c;
  return -1;
}
let SIDE='r';
cv.addEventListener('pointerdown',e=>{
  const rc=cv.getBoundingClientRect();const x=(e.clientX-rc.left)*(L.W/rc.width),y=(e.clientY-rc.top)*(L.H/rc.height);
  const i=tileAt(x,y);
  if(i>=0){SIDE=(i%MAXC)<L.cols/2?'r':'l';$('#noc').classList.remove('open');}
  if(i<0)S.sel=-1;else{const rk=S.racks[i];if(rk&&rk.br){repair(i);fx('Onarıldı',e.clientX-20,e.clientY-30,'#5fd69a');}S.sel=i;}
  renderSel();
});

/* ===================== ARAYÜZ ===================== */
const FILL={},TXT={};
function mkRow(r){const d=document.createElement('div');d.className=r.c||'row';d.dataset.k=r.k;d.innerHTML=r.h;d._h=r.h;return d;}
function applyLive(el){
  el.querySelectorAll('[data-fill]').forEach(e=>{e.style.width=(clamp(FILL[e.dataset.fill]||0,0,1)*100).toFixed(1)+'%';});
  el.querySelectorAll('[data-txt]').forEach(e=>{const t=TXT[e.dataset.txt];if(t!==undefined&&e.textContent!==t)e.textContent=t;});
}
let PRESS=false,_pt=0;
document.addEventListener('pointerdown',e=>{if(e.target.closest&&e.target.closest('button'))PRESS=true;clearTimeout(_pt);},true);
function relP(){clearTimeout(_pt);_pt=setTimeout(()=>{PRESS=false;},450);}
document.addEventListener('pointerup',relP,true);document.addEventListener('pointercancel',relP,true);
function patch(el,rows){
  const kids=el.children;
  const same=kids.length===rows.length&&rows.every((r,i)=>kids[i].dataset.k===r.k);
  if(!same){el.textContent='';for(const r of rows)el.appendChild(mkRow(r));}
  else if(!PRESS)rows.forEach((r,i)=>{if(kids[i]._h!==r.h||(kids[i].className!==(r.c||'row')))el.replaceChild(mkRow(r),kids[i]);});
  applyLive(el);
}
const fa=(k,v)=>{FILL[k]=v;return 'data-fill="'+k+'"';};
const ta=(k,v)=>{TXT[k]=v;return 'data-txt="'+k+'"';};
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
function setT(sel,t){const e=$(sel);if(e.textContent!==t)e.textContent=t;}
function setH(sel,t){const e=$(sel);if(e._h!==t){e.innerHTML=t;e._h=t;}}
function gauge(idp,ratio,txt){
  setT('#'+idp+'v',txt);const f=$('#'+idp+'f');f.style.width=(clamp(ratio,0,1)*100).toFixed(0)+'%';
  const c=ratio<=0.85?'ok':ratio<=1?'warn':'bad';if(f.className!==c)f.className=c;
}
function hud(){
  setT('#cash',$$(S.cash));
  const n=C.net;const ne=$('#net');setT('#net',(n>=0?'+':'-')+$$(Math.abs(n))+'/sn');const nc=n>=0?'pos':'neg';if(ne.className!==nc)ne.className=nc;
  setH('#cRp','Ar-Ge <b>'+fmt(S.rp)+'</b> +'+fmt(rpRate())+'/sn');
  setH('#cRk','<b>'+RANKS[C.idx]+'</b> '+fmt(S.rep));
  setH('#cSh','Hisse <b>'+S.shares+'</b>');
  setH('#cCp','Elektrik <b>x'+C.epE.toFixed(2)+'</b>'+(hasT('mine')?' Kripto <b>x'+C.cpE.toFixed(2)+'</b>':''));
  gauge('gP',C.supply>0?C.load/C.supply:0,fmt(C.load)+'/'+fmt(C.supply));
  gauge('gH',clamp((S.temp-22)/18,0,1.2),S.temp.toFixed(0)+' °C');
  gauge('gN',C.nc>0?C.nd/C.nc:0,fmt(C.nd)+'/'+fmt(C.nc));
  const u=$('#gUf');u.style.width=(C.util*100).toFixed(0)+'%';u.className=C.util>=0.9?'ok':C.util>=0.6?'warn':'bad';setT('#gUv','%'+(C.util*100).toFixed(0));
  const th=$('#hud').offsetHeight;
  const sb=$('#bSnd'),st='Ses: '+(S.snd?'açık':'kapalı');if(sb.textContent!==st)sb.textContent=st;
}
function advisor(){
  const th=Math.round(C.q*100);
  for(let si=0;si<C.sites.length;si++){
    const s=C.sites[si];const nm=C.sites.length>1?s.n+': ':'';
    if(s.pThr<0.98)return ['bad',nm+'Güç yetersiz: üretim %'+Math.round(s.pThr*100)+'. Altyapı sekmesinden güç ekle.','infra','pow',si];
    if(s.temp>33||s.heatR>1)return ['bad',nm+'Isı '+s.temp.toFixed(0)+' °C. Soğutma kapasitesi ekle yoksa üretim düşer.','infra','cool',si];
    if(s.nThr<0.98)return ['bad',nm+'Ağ dar boğazda: üretim %'+Math.round(s.nThr*100)+'. Bant genişliği ekle.','infra','net',si];
  }
  if(C.broken>0)return ['warn',C.broken+' rack arızalı. Kırmızı racklere dokun veya teknisyen tut.','floor'];
  if(C.cost>C.gross&&C.gross>0)return ['warn','Giderler gelirden yüksek. Elektrik ve maaşlara dikkat et.','floor'];
  for(const k of SVCS){const s=C.svc[k];if(s.cap>0&&s.load>1.05)return ['warn',TYPES[k].n+' talebi kapasiteyi aşıyor (%'+Math.round(s.load*100)+'). Bu tipte rack ekle veya yükselt.','floor'];}
  const sad=S.cust.find(c=>c.sat<35);if(sad)return ['warn',sad.name+' memnuniyetsiz. '+TYPES[sad.k].n+' kapasitesini ve altyapıyı kontrol et.','cust'];
  for(const k of SVCS){const s=C.svc[k];if(s.cap>0&&s.load<0.6&&S.offers.some(o=>o.k===k&&!offerLock(o).length))return ['warn',TYPES[k].n+' kapasitesi boşta (%'+Math.round(s.load*100)+'). Müşteri sekmesinden sözleşme imzala.','cust'];}
  const cheap=TORDER.filter(unlocked).reduce((m,k)=>Math.min(m,TYPES[k].cost*C.hw),Infinity);
  const [hc,hr]=HALLS[nb('hall')];let empty=0;for(let y=0;y<hr;y++)for(let x=0;x<hc;x++)if(!S.racks[y*MAXC+x])empty++;
  if(empty&&S.cash>=cheap)return ['ok','Boş '+empty+' kare var. Dokunup rack kur.','floor'];
  if(RES.some(r=>!S.r[r[0]]&&r[4].every(x=>S.r[x])&&S.rp>=r[3]))return ['ok','Ar-Ge puanın yeni bir teknoloji için yeterli.','res'];
  return ['ok','Sistem sağlıklı (kalite %'+th+'). Yükselt, genişlet, büyü.','floor'];
}
let advGo=['floor'];
function renderSites(){
  const multi=S.sites.length>1;
  const hh=multi?S.sites.map((st,i)=>{const sc=C.sites[i];const bad=sc&&(sc.pThr<0.98||sc.heatR>1||sc.nThr<0.98||sc.broken>0);return '<button data-a="site" data-i="'+i+'" class="'+(i===S.cs?'on':'')+'">'+esc(st.n)+(bad?' !':'')+'</button>';}).join(''):'';
  for(const id of ['#sb1','#sb2']){const e=$(id);if(e._h!==hh){e.innerHTML=hh;e._h=hh;}e.hidden=!multi;}
}
const DIS={};
function renderFloor(){
  const a=advisor();advGo=a.slice(2);const el=$('#adv');if(el.className!=='adv '+a[0])el.className='adv '+a[0];setT('#advt',a[1]);el.hidden=!!DIS['adv:'+a[0]+':'+a[1].replace(/[\d.,%$]+/g,'#')];el.dataset.dk='adv:'+a[0]+':'+a[1].replace(/[\d.,%$]+/g,'#');
  $('#tut').hidden=!S.tut;
  const sb=SEAS.list.length?'<b>Sezon:</b> '+SEAS.list.map(s=>s.n+' ('+seasonLeft(s)+')').join(', ')+'<br><span class="muted">'+SEAS.list.map(s=>s.d).join(' ')+'</span>':'';
  const se=$('#seas');if(se._h!==sb){$('#seast').innerHTML=sb;se._h=sb;}se.dataset.dk='seas:'+SEAS.list.map(s=>s.n).join();se.hidden=!sb||!!DIS[se.dataset.dk];
  renderSites();
  // olaylar
  Object.keys(FILL).forEach(k=>delete FILL[k]);Object.keys(TXT).forEach(k=>delete TXT[k]);
  const rows=S.ev.map(e=>{
    const d=EVD[e.k];let desc='',btn='';
    if(e.k==='outage'){desc='Güç kapasitesi %'+Math.round(e.sev*100)+' düştü.';btn='<button class="btn red" data-a="evact" data-k="outage">Operatörü ara</button>';}
    if(e.k==='heat'){const c=Math.max(50,C.gross*25);desc='Soğutma kapasitesi %25 düştü.';btn='<button class="btn red" data-a="evact" data-k="heat"'+(S.cash<c?' disabled':'')+'>Acil soğutma '+$$(c)+'</button>';}
    if(e.k==='ddos'){desc='Ağ talebi 3 kat arttı.';btn='<button class="btn red" data-a="evact" data-k="ddos">Trafiği filtrele</button>';}
    if(e.k==='ransom'){desc='Süre dolmadan yama uygulanmazsa nakit kaybedersin.';btn='<button class="btn red" data-a="evact" data-k="ransom">Yama uygula</button>';}
    if(e.k==='fire'){desc='Bir rack yanıyor. Müdahale etmezsen kaybolur.';btn='<button class="btn red" data-a="evact" data-k="fire">Söndür</button>';}
    if(e.k==='chip')desc='Donanım fiyatları %30 yüksek.';
    if(e.k==='priceup')desc='Elektrik fiyatı %80 yüksek.';
    if(e.k==='viral')desc='Gelir %60 arttı.';
    if(e.k==='crypto')desc='Kripto fiyatı 3 kat.';
    if(e.k==='pricedown')desc='Elektrik fiyatı yarıya düştü.';
    if(e.sid!==undefined&&S.sites.length>1&&S.sites[e.sid])desc=S.sites[e.sid].n+': '+desc;
    return {k:e.k,c:'ev '+(d.bad?'bad':'good'),h:'<div class="i"><h4>'+d.n+'</h4><p>'+desc+'</p></div><span class="tm" '+ta('ev'+e.k,dur(e.end-S.t))+'></span>'+btn};
  });
  patch($('#evs'),rows);
  // butonlar
  const tk=$('#bTk');const th='Destek talebi çöz<small>+'+$$(ticketVal())+'</small>';if(tk._h!==th){tk.innerHTML=th;tk._h=th;}
  const oc=$('#bOc');let oh,od=false;
  if(S.t<S.oc.until){oh='Overclock aktif<small>'+dur(S.oc.until-S.t)+'</small>';od=true;}
  else if(S.t<S.oc.cd){oh='Overclock soğuyor<small>'+dur(S.oc.cd-S.t)+'</small>';od=true;}
  else oh='Overclock<small>15 sn gelir x1.5</small>';
  if(oc._h!==oh){oc.innerHTML=oh;oc._h=oh;}oc.disabled=od;
  {const rb=$('#bRep');const rt=C.broken?'Hepsini onar '+$$(C.broken*Math.max(10,C.gross*2)):'';if(rb._h!==rt){rb.textContent=rt;rb._h=rt;}rb.hidden=!C.broken;}
  if($('#noc').classList.contains('open'))drawNoc();
  const mm=t=>Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0');
  patch($('#nlog'),LOG.slice(-8).reverse().map(e=>({k:'l'+e.id,c:'row',h:'<div class="i"><p style="color:'+(e.c==='bad'?'var(--rd)':e.c==='good'?'var(--gn)':e.c==='gold'?'var(--am)':'var(--mu)')+'">'+mm(e.t)+'  '+esc(e.m)+'</p></div>'})));
}
function drawNoc(){
  const c=$('#nc');if(!c)return;const W=c.parentElement.clientWidth-20;if(W<50)return;const H=96,dpr=Math.min(2,window.devicePixelRatio||1);
  if(c.width!==Math.round(W*dpr)){c.width=Math.round(W*dpr);c.height=H*dpr;c.style.width=W+'px';c.style.height=H+'px';}
  const g=c.getContext('2d');g.setTransform(dpr,0,0,dpr,0,0);g.clearRect(0,0,W,H);
  g.strokeStyle='#243448';g.lineWidth=1;for(let i=1;i<4;i++){g.beginPath();g.moveTo(0,H*i/4);g.lineTo(W,H*i/4);g.stroke();}
  const line=(a,col,lo,hi)=>{
    if(a.length<2)return;if(hi<=lo)hi=lo+1;g.strokeStyle=col;g.lineWidth=2;g.beginPath();let lx=0,ly=0;
    a.forEach((v,i)=>{const x=W-(a.length-1-i)/89*W,y=H-4-clamp((v-lo)/(hi-lo),0,1)*(H-8);i?g.lineTo(x,y):g.moveTo(x,y);lx=x;ly=y;});
    g.stroke();g.fillStyle=col;g.beginPath();g.arc(lx,ly,3,0,6.283);g.fill();};
  line(HIST.net,'#55d6e6',Math.min(0,...HIST.net),Math.max(1,...HIST.net));
  line(HIST.load,'#ffb84a',0,1.3);
  line(HIST.temp,'#ff6a5e',20,60);
}
const svcHint=rk=>{const T=TYPES[rk.k];if(T.crypto)return '<p class="muted" style="margin-top:6px">Kripto geliri müşteri talebinden bağımsızdır.</p>';const s=C.svc[rk.k];return '<p class="muted" style="margin-top:6px">'+T.n+' hizmeti doluluk %'+Math.round(s.load*100)+' · talep '+$$(s.D)+' / kapasite '+$$(s.eff)+'</p>';};
function renderSel(){
  const el=$('#sel');const i=S.sel;el.classList.toggle('pin',i>=0);document.body.classList.toggle('selOpen',i>=0);el.classList.toggle('r',i>=0&&SIDE==='r');el.classList.toggle('l',i>=0&&SIDE==='l');if(i>=0)el.style.top=($('#hud').offsetHeight+8)+'px';else el.style.top='';
  Object.keys(FILL).forEach(k=>delete FILL[k]);Object.keys(TXT).forEach(k=>delete TXT[k]);
  if(i<0){el.textContent='';return;}
  const rk=S.racks[i];
  if(!rk){
    const rows=[{k:'h',c:'sum',h:'<div class="selhd"><h4>Boş kare</h4><span class="muted">Rack seç</span><button class="btn ghost" data-a="desel" style="min-height:30px;padding:0 10px">✕</button></div>'}];
    const cu=C.sites[S.cs];
    for(const k of TORDER){
      const T=TYPES[k];const c=Math.ceil(T.cost*C.hw);const lk=!unlocked(k);
      let sub='',btn='';
      if(lk)sub='Ar-Ge: '+resName(T.req);
      else{
        const okP=cu.supply-cu.load>=T.kw*C.pue,okC=cu.cool-cu.kw>=T.kw,okN=cu.nc-cu.nd>=T.bw;
        const m=v=>v?'<b class="okc">✓</b>':'<b class="nok">✗</b>';
        sub='Üretim '+$$(T.out*C.G)+'/sn · '+T.kw+' kW · '+T.bw+' Gbps · verim '+$$(T.out*C.G/T.kw)+'/kW'+(T.crypto?' · talep gerekmez':'')+'<br>Güç '+m(okP)+' Soğutma '+m(okC)+' Ağ '+m(okN);
        let pb='';
        if(!(okP&&okC&&okN)){const pl=planPrep(k);if(pl.ok)pb='<button class="btn alt" data-a="prep" data-k="'+k+'"'+(S.cash<pl.cost?' disabled':'')+'>Hazırla<small>'+$$(pl.cost)+'</small></button>';}
        btn='<div class="col"><button class="btn" data-a="place" data-i="'+i+'" data-k="'+k+'"'+(S.cash<c?' disabled':'')+'>'+$$(c)+'</button>'+pb+'</div>';
      }
      rows.push({k:'b'+k,c:'row'+(lk?' lock':''),h:'<div class="i"><h4>'+T.n+'</h4><p>'+sub+'</p></div>'+btn});
    }
    patch(el,rows);return;
  }
  const T=TYPES[rk.k];const out=rOut(rk.k,rk.l)*C.G;
  const rows=[{k:'h',c:'sum',h:'<div class="selhd"><h4>'+T.n+'</h4><span class="tag">Seviye '+rk.l+(rk.br?' · ARIZALI':'')+'</span><button class="btn ghost" data-a="desel" style="min-height:30px;padding:0 10px">✕</button></div>'
    +'<div class="stats"><div><small>Üretim</small>'+$$(out)+'/sn</div><div><small>Güç</small>'+fmt(rKW(rk.k,rk.l))+' kW</div><div><small>Ağ</small>'+fmt(rBW(rk.k,rk.l))+' Gb</div></div>'+svcHint(rk)}];
  if(rk.br)rows.push({k:'r',c:'row',h:'<div class="i"><h4>Rack arızalı</h4><p>Onarılana kadar üretmez.</p></div><button class="btn red" data-a="rep" data-i="'+i+'">Onar</button>'});
  if(rk.l<MAXLV){
    const bt=['1','10','max'].map(n=>{const p=upPlan(rk,n);const g=(rOut(rk.k,p.l)-rOut(rk.k,rk.l))*C.G;
      return '<button class="btn" data-a="up" data-i="'+i+'" data-n="'+n+'"'+(S.cash<p.cost||!p.cnt?' disabled':'')+'>'+(n==='max'?'MAKS +'+p.cnt:'+'+n)+'<small>'+$$(p.cost)+' · +'+$$(g)+'/sn</small></button>';}).join('');
    rows.push({k:'u',c:'sum',h:'<div class="selhd"><h4>Yükselt</h4><span class="muted">Geri ödeme ~'+dur(upCost(rk.k,rk.l)/Math.max(1e-9,(rOut(rk.k,rk.l+1)-rOut(rk.k,rk.l))*C.G*0.7))+' · bonus seviye '+(MS.find(m=>m>rk.l)||'-')+'</span></div><div class="upr">'+bt+'</div>'});
  }
  {let tc=0;const it=TORDER.indexOf(rk.k);
    for(const k of TORDER){if(TORDER.indexOf(k)<=it||!unlocked(k)||tc>=3)continue;tc++;const p=tradePlan(rk,k);
      rows.push({k:'tr'+k,c:'row',h:'<div class="i"><h4>Takas: '+TYPES[k].n+'</h4><p>Yatırımının %80 i krediye döner. Yeni seviye '+p.l+'.</p></div><button class="btn vi" data-a="trade" data-i="'+i+'" data-k="'+k+'"'+(S.cash<p.pay?' disabled':'')+'>Takas<small>'+$$(p.pay)+'</small></button>'});}}
  rows.push({k:'s',c:'row',h:'<div class="i"><p>Sat: yatırımın yarısı geri döner.</p></div><button class="btn ghost" data-a="sell" data-i="'+i+'">Sat +'+$$(Math.floor(rk.inv*0.5))+'</button>'});
  patch(el,rows);
}
function renderInfra(){
  renderSites();
  Object.keys(FILL).forEach(k=>delete FILL[k]);Object.keys(TXT).forEach(k=>delete TXT[k]);
  const pl=$('#ipills');const ph=GROUPS.map(g=>'<button data-a="sub" data-id="'+g[0]+'" class="'+(S.sub===g[0]?'on':'')+'">'+g[1]+'</button>').join('');
  if(pl._h!==ph){pl.innerHTML=ph;pl._h=ph;}
  const sub=S.sub;let sm='';
  const kv=(a,b)=>'<div class="k"><span>'+a+'</span><span>'+b+'</span></div>';
  if(sub==='pow')sm=kv('Kapasite',fmt(C.supply)+' kW')+kv('Yük (PUE '+C.pue.toFixed(2)+')',fmt(C.load)+' kW')+kv('Üretim çarpanı','%'+Math.round(C.pThr*100))+kv('Elektrik faturası',$$(C.elec)+'/sn');
  if(sub==='cool')sm=kv('Soğutma kapasitesi',fmt(C.cool)+' kW')+kv('Isı yükü',fmt(C.kw)+' kW')+kv('Sıcaklık',S.temp.toFixed(1)+' °C')+kv('Üretim çarpanı','%'+Math.round(C.hThr*100));
  if(sub==='net')sm=kv('Bant genişliği',fmt(C.nc)+' Gbps')+kv('Talep',fmt(C.nd)+' Gbps')+kv('Üretim çarpanı','%'+Math.round(C.nThr*100));
  if(sub==='sec')sm=kv('Güvenlik seviyesi',secLv()+' / 6')+kv('Saldırı engelleme şansı','%'+Math.round(Math.min(0.9,0.12*nS('soc')+(secLv()>=4?0.25:0))*100));
  if(sub==='fac')sm=kv('Salon',HALLS[nb('hall')].join(' x ')+' kare')+kv('Tier',['Yok','I','II','III','IV'][nb('tier')])+kv('Salon sayısı',S.sites.length+' / 5')+kv('Müşteri kapasitesi',custMax());
  if(sub==='reg')sm=kv('Açık bölge',REGS.filter(r=>nb(r.id)).length+' / '+REGS.length)+kv('Gelir bonusu','+%'+Math.round(regSum('rev')*100))+kv('Müşteri slotu','+'+regSum('slots'));
  if(sub==='biz')sm=kv('Organik talep','%'+Math.round(C.orgF*100)+' kapasite')+kv('Satış temsilcisi',nS('sales'));
  if(S.sites.length>1&&(sub==='pow'||sub==='cool'||sub==='net'))sm=kv('Salon',esc(S.sites[S.cs].n))+sm;
  const su=$('#isum');const sh='<div class="sum">'+sm+'</div>';if(su._h!==sh){su.innerHTML=sh;su._h=sh;}
  const rows=BUY.filter(b=>b.g===sub).map(it=>{
    const n=nb(it.id);const maxed=n>=it.max;const lk=it.lock&&it.lock();const c=maxed?0:bcost(it);
    let d=it.d;if(it.id==='hall'&&!maxed)d='Sonraki boyut: '+HALLS[n+1].join(' x ')+' kare.';
    if(it.id==='site'&&!maxed)d='Ayrı güç, soğutma ve ağ altyapılı yeni salon açar: '+SITEN[n+1]+'.';
    if(it.id==='tier'&&!maxed)d+=' Sonraki: Tier '+['I','II','III','IV'][n]+'.';
    const bt=maxed?'<span class="tag">Tamam</span>':lk?'<span class="tag">'+esc(lk)+'</span>':'<button class="btn" data-a="buy" data-id="'+it.id+'"'+(S.cash<c?' disabled':'')+'>'+$$(c)+'</button>';
    return {k:it.id,c:'row'+(lk&&!maxed?' lock':'')+(maxed?' done':''),h:'<div class="i"><h4>'+it.n+(it.max>1?' <em>'+n+(it.max<100?'/'+it.max:'')+'</em>':'')+'</h4><p>'+d+'</p></div>'+bt};
  });
  patch($('#ilist'),rows);
}
function renderRes(){
  Object.keys(FILL).forEach(k=>delete FILL[k]);Object.keys(TXT).forEach(k=>delete TXT[k]);
  const done=Object.keys(S.r).length;
  const sh='<div class="sum"><div class="k"><span>Ar-Ge puanı</span><span>'+fmt(S.rp)+'</span></div><div class="k"><span>Üretim</span><span>+'+fmt(rpRate())+'/sn</span></div><div class="k"><span>Tamamlanan</span><span>'+done+' / '+RES.length+'</span></div><p class="muted" style="margin-top:6px;font-size:12px">GPU, süper bilgisayar ve kuantum rackleri Ar-Ge puanı üretir. Puanı yetmeyen teknolojiyi Hızlandır ile nakitle tamamlayabilirsin.</p></div>';
  const su=$('#rsum');if(su._h!==sh){su.innerHTML=sh;su._h=sh;}
  const av=[],lk=[],dn=[];
  for(const r of RES){
    const id=r[0],R=RESM[id];
    if(S.r[id]){dn.push({k:id,c:'row done',h:'<div class="i"><h4>'+R.n+'</h4><p>'+R.d+'</p></div><span class="tag">Tamam</span>'});continue;}
    const ok=R.req.every(x=>S.r[x]);
    if(ok){const short=Math.max(0,R.c-S.rp);const qc=short*cashPerRP();
      const btn=short<=0?'<button class="btn alt" data-a="res" data-id="'+id+'">'+fmt(R.c)+' RP</button>':'<button class="btn vi" data-a="res" data-id="'+id+'" data-q="1"'+(S.cash<qc?' disabled':'')+'>Hızlandır<small '+ta('rq'+id,$$(qc))+'></small><small>'+fmt(R.c)+' RP</small></button>';
      av.push({k:id,c:'row',h:'<div class="i"><h4>'+R.n+'</h4><p>'+R.d+'</p></div>'+btn});}
    else lk.push({k:id,c:'row lock',h:'<div class="i"><h4>'+R.n+'</h4><p>'+R.d+'</p></div><span class="tag">'+esc(R.req.filter(x=>!S.r[x]).map(resName).join(', '))+'</span>'});
  }
  patch($('#rlist'),av.concat(lk.slice(0,6),dn));
}
function renderCust(){
  Object.keys(FILL).forEach(k=>delete FILL[k]);Object.keys(TXT).forEach(k=>delete TXT[k]);
  const srows=[{k:'tot',c:'sum',h:'<div class="k"><span>Toplam kapasite</span><span '+ta('ct1',$$(C.cap)+'/sn')+'></span></div><div class="k"><span>Toplam talep</span><span '+ta('ct2',$$(C.D)+'/sn')+'></span></div><div class="k"><span>Hizmet kalitesi</span><span '+ta('ct3','%'+Math.round(C.q*100))+'></span></div><div class="k"><span>Müşteri</span><span '+ta('ct4',S.cust.length+' / '+custMax())+'></span></div>'
    +(S.r.auto2?'<div class="k tgl"><span>Otomatik sözleşme</span><button class="btn ghost" style="min-width:0;min-height:30px;padding:4px 10px" data-a="tgl" data-id="sign">'+(S.auto.sign?'Açık':'Kapalı')+'</button></div>':'')
    +'<p class="muted" style="margin-top:6px;font-size:12px">Her müşteri belirli bir hizmet ister. Çubuk, o hizmetin talebinin kapasiteye oranıdır. %100 üstü kapasite yetersizdir, %60 altı boştadır.</p>'}];
  for(const k of SVCS){const s=C.svc[k];if(!(s.cap>0||s.D>0))continue;
    const st=s.load>1.02?['bad','Kapasite yetersiz: rack ekle']:s.load<0.6?['warn','Boşta: müşteri bul']:['ok','Dengeli'];
    srows.push({k:'sv'+k,c:'row cust',h:'<div class="i"><h4>'+TYPES[k].n+' <em '+ta('sl'+k,'%'+Math.round(s.load*100))+'></em></h4><p><span '+ta('sd'+k,'Kapasite '+$$(s.eff)+' · talep '+$$(s.D)+'/sn')+'></span> · '+st[1]+'</p><div class="bar"><i class="'+st[0]+'" '+fa('sf'+k,s.load)+'></i></div></div>'});}
  patch($('#csum'),srows);
  const orows=S.offers.map(o=>{
    const s=SECTM[o.s];const lk=offerLock(o);const rev=o.nd*C.G*o.mult;
    return {k:o.id,c:'row'+(lk.length?' lock':''),h:'<div class="i"><h4>'+esc(o.name)+(o.vip?' <em>VIP</em>':'')+'</h4><p>'+s.n+' · '+TYPES[o.k].n+' · +'+$$(rev)+'/sn · SLA %'+Math.round(o.sla*100)+' · <span '+ta('ot'+o.id,dur(o.exp-S.t))+'></span></p>'+(lk.length?'<p class="tag">Gerekli: '+esc(lk.join(', '))+'</p>':'')+'</div><button class="btn" data-a="sign" data-id="'+o.id+'"'+(lk.length||S.cash<o.fee?' disabled':'')+'>İmzala<small>'+$$(o.fee)+'</small></button>'};
  });
  if(!orows.length)orows.push({k:'none',h:'<div class="i"><p>Şu an teklif yok. Yeni teklifler birkaç saniyede bir gelir. Satış temsilcisi ve CRM araştırması sıklığı artırır.</p></div>'});
  patch($('#olist'),orows);
  const crows=S.cust.map(c=>{
    const s=SECTM[c.s];const rev=c.nd*C.G*c.mult;
    return {k:c.id,c:'row cust',h:'<div class="i"><h4>'+esc(c.name)+'</h4><p>'+s.n+' · '+TYPES[c.k].n+' · +'+$$(rev)+'/sn · SLA %'+Math.round(c.sla*100)+'</p><div class="bar"><i '+fa('sat'+c.id,c.sat/100)+' class="'+(c.sat>50?'ok':c.sat>25?'warn':'bad')+'"></i></div></div>'};
  });
  if(!crows.length)crows.push({k:'none',h:'<div class="i"><p>Henüz müşterin yok. Bir teklifi imzala, talep ve gelir artar.</p></div>'});
  patch($('#clist'),crows);
}
function renderStaff(){
  Object.keys(FILL).forEach(k=>delete FILL[k]);Object.keys(TXT).forEach(k=>delete TXT[k]);
  const sh='<div class="sum"><div class="k"><span>Maaş gideri</span><span>'+$$(C.sal)+'/sn</span></div><div class="k"><span>Elektrik gideri</span><span>'+$$(C.elec)+'/sn</span></div></div>';
  const su=$('#ssum');if(su._h!==sh){su.innerHTML=sh;su._h=sh;}
  const rows=STAFF.map(s=>{
    const n=nS(s.id);const maxed=n>=s.max;const c=Math.ceil(s.base*Math.pow(s.gr,n));
    return {k:s.id,c:'row',h:'<div class="i"><h4>'+s.n+' <em>'+n+'</em></h4><p>'+s.d+' Maaş '+$$(s.sal)+'/sn</p></div>'+(maxed?'<span class="tag">Tamam</span>':'<button class="btn" data-a="stf" data-id="'+s.id+'"'+(S.cash<c?' disabled':'')+'>İşe al<small>'+$$(c)+'</small></button>')};
  });
  rows.push({k:'th',c:'sum',h:'<div class="selhd"><h4>Görevler</h4><span class="muted">Personel gerekir</span></div>'});
  for(const t of TASKS){
    const has=nS(t.st)>0;const cd=Math.max(0,(S.tk[t.id]||0)-S.t);const c=t.cost();
    const on=t.id==='maint'?S.t<S.bf.maint:t.id==='sprint'?S.t<S.bf.sprint:t.id==='pen'?S.t<S.bf.pen:false;
    rows.push({k:'t'+t.id,c:'row'+(has?'':' lock'),h:'<div class="i"><h4>'+t.n+'</h4><p>'+t.d+(has?'':' Gerekli: '+STAFF.find(s=>s.id===t.st).n+'.')+'</p></div>'+(has?'<button class="btn alt" data-a="task" data-id="'+t.id+'"'+(cd>0||S.cash<c?' disabled':'')+'>Başlat<small '+ta('tc'+t.id,$$(c))+'></small><small '+ta('tk'+t.id,cd>0?dur(cd):(on?'aktif':'hazır'))+'></small></button>':'')});
  }
  if(S.r.auto1)rows.push({k:'aup',c:'row',h:'<div class="i"><h4>Otomatik yükseltme</h4><p>Güç, ısı ve ağ güvendeyken en verimli racki yükseltir.</p></div><button class="btn ghost" data-a="tgl" data-id="upg">'+(S.auto.upg?'Açık':'Kapalı')+'</button>'});
  patch($('#slist'),rows);
}
function renderMenu(){
  Object.keys(FILL).forEach(k=>delete FILL[k]);Object.keys(TXT).forEach(k=>delete TXT[k]);
  const g=ipoGain();const rows=[];
  rows.push({k:'ipo',c:'sum',h:'<div class="selhd"><h4>Halka arz</h4><span class="tag">Hisse '+S.shares+'</span></div><p class="muted">Her hisse tüm gelire kalıcı +%10 ekler. Salon, rackler, Ar-Ge, müşteriler ve nakit sıfırlanır; başarımlar ve hisseler kalır.</p><div class="k" style="display:flex;justify-content:space-between;font:12px var(--fm);padding:6px 0"><span>Bu koşudan kazanç</span><span>'+$$(S.run)+'</span></div><button class="btn vi" style="width:100%" data-a="ipo"'+(g<1?' disabled':'')+'>'+(g<1?'İlk hisse için '+$$(5e6)+' kazan':'Halka arz yap: +'+g+' hisse')+'</button>'});
  rows.push({k:'sec',c:'sum',h:'<div class="selhd"><h4>Başarımlar</h4><span class="tag">'+achCount()+' / '+ACH.length+' · +%'+achCount()+' gelir</span></div>'});
  patch($('#mq'),questRows());
  patch($('#mi'),rows);
  const al=$('#achl');
  patch(al,ACH.map(a=>({k:a[0],c:'row'+(S.ach[a[0]]?' done':' lock'),h:'<div class="i"><h4>'+a[1]+'</h4><p>'+a[2]+'</p></div>'+(S.ach[a[0]]?'<span class="tag">+%1</span>':'')})));
  const st=$('#setl');
  patch(st,[{k:'set',c:'sum',h:'<div class="selhd"><h4>Ayarlar</h4></div><div class="upr" style="grid-template-columns:1fr 1fr"><button class="btn ghost" data-a="exp">Kaydı dışa aktar</button><button class="btn ghost" data-a="imp">Kaydı içe aktar</button><button class="btn ghost" data-a="snd">Ses: '+(S.snd?'açık':'kapalı')+'</button><button class="btn ghost" data-a="rst">Sıfırla</button></div><p class="muted" style="margin-top:8px">Oyun bu tarayıcıya otomatik kaydedilir. Başka cihaza taşımak için dışa aktar.</p>'},
    {k:'stat',c:'sum',h:'<div class="selhd"><h4>İstatistikler</h4></div>'+[['Toplam kazanç',$$(S.total)],['Çözülen talep',S.stats.clicks],['Toplanan baloncuk',S.stats.bubbles],['Onarım',S.stats.repairs],['Engellenen saldırı',S.stats.blocked],['İmzalanan sözleşme',S.stats.signed],['Halka arz',S.ipos]].map(x=>'<div class="k" style="display:flex;justify-content:space-between;font:12px var(--fm);padding:2px 0"><span class="muted">'+x[0]+'</span><span>'+x[1]+'</span></div>').join('')}]);
}
const RENDER={floor:renderFloor,infra:renderInfra,res:renderRes,cust:renderCust,staff:renderStaff,menu:renderMenu};
function render(force){
  RENDER[S.tab]();
  if(S.tab==='floor')renderSel();
  navDots();
}
function navDots(){
  const d=(id,on,good)=>{const e=$('#n-'+id);e.classList.toggle('dot',!!on);e.classList.toggle('good',!!good);};
  d('floor',C.broken>0);d('infra',C.sites.some(s=>s.pThr<0.98||s.heatR>1||s.nThr<0.98));d('menu',claimable(),true);
  d('res',RES.some(r=>!S.r[r[0]]&&r[4].every(x=>S.r[x])&&S.rp>=r[3]),true);
  d('cust',S.offers.some(o=>!offerLock(o).length&&S.cash>=o.fee),true);
}
function setTab(id){
  S.tab=id;document.querySelectorAll('.panel').forEach(p=>p.classList.toggle('on',p.id==='p-'+id));
  document.querySelectorAll('#nav button').forEach(b=>b.classList.toggle('on',b.dataset.id===id));
  $('#main').scrollTop=0;layoutDirty=true;render(true);
}
function ipoGain(){return Math.floor(Math.sqrt(S.run/5e6));}
function modal(h){$('#mbox').innerHTML=h;$('#modal').classList.add('on');}
function closeModal(){$('#modal').classList.remove('on');}
function doIPO(){
  const g=ipoGain();if(g<1)return;
  const f=fresh();f.shares=S.shares+g;f.ipos=S.ipos+1;f.ach=S.ach;f.stats=S.stats;f.total=S.total;f.snd=S.snd;f.daily=S.daily;f.dq=S.dq;f.tut=false;
  f.cash=200+500*f.shares;S=f;calc();layoutDirty=true;closeModal();setTab('floor');save();
  toast('Halka arz tamam. Yeni başlangıç, kalıcı gelir çarpanıyla.','gold');
}
function act(a,d,e){
  switch(a){
    case 'tab':setTab(d.id);break;
    case 'desel':S.sel=-1;renderSel();break;
    case 'noc':S.sel=-1;renderSel();$('#noc').style.top=($('#hud').offsetHeight+8)+'px';$('#noc').classList.add('open');drawNoc();break;
    case 'nocx':$('#noc').classList.remove('open');break;
    case 'dis':{const e=$('#'+d.w);DIS[e.dataset.dk]=1;e.hidden=true;break;}
    case 'sub':S.sub=d.id;render(true);break;
    case 'buy':buyItem(d.id);break;
    case 'stf':hire(d.id);break;
    case 'task':doTask(d.id);break;
    case 'res':doRes(d.id,d.q==='1');break;
    case 'place':placeRack(+d.i,d.k);break;
    case 'up':upgrade(+d.i,d.n);break;
    case 'sell':sellRack(+d.i);break;
    case 'rep':repair(+d.i);renderSel();break;
    case 'repall':repairAll();break;
    case 'evact':evAct(d.k);break;
    case 'sign':signOffer(d.id);break;
    case 'ticket':ticket(e);break;
    case 'oc':overclock();break;
    case 'tgl':S.auto[d.id]=!S.auto[d.id];render(true);break;
    case 'snd':S.snd=!S.snd;beep(600,0.08);render(true);break;
    case 'tutx':S.tut=false;render(true);break;
    case 'advgo':if(advGo[0]==='infra'&&advGo[1])S.sub=advGo[1];if(advGo[2]!==undefined&&advGo[2]!==S.cs)switchSite(advGo[2]);setTab(advGo[0]);break;
    case 'site':switchSite(+d.i);break;
    case 'prep':prepInfra(d.k);break;
    case 'trade':tradeIn(+d.i,d.k);break;
    case 'qclaim':qClaim(+d.i);break;
    case 'ipo':{const g=ipoGain();const m1=1+0.1*S.shares,m2=1+0.1*(S.shares+g);
      modal('<h2>Halka arz</h2><p>Şirketi borsaya açarsın. Yeni hisse:</p><div class="big">+'+g+'</div><p>Gelir çarpanı x'+m1.toFixed(1)+' → x'+m2.toFixed(1)+'. Bu koşu sıfırlanır.</p><div class="btns"><button class="btn ghost" data-a="mx">Vazgeç</button><button class="btn vi" data-a="ipogo">Halka arz yap</button></div>');break;}
    case 'ipogo':doIPO();break;
    case 'mx':closeModal();break;
    case 'exp':{const s=btoa(unescape(encodeURIComponent(ser())));
      modal('<h2>Kaydı dışa aktar</h2><p>Bu metni kopyala ve güvenli bir yere yapıştır.</p><textarea id="ta" readonly>'+s+'</textarea><div class="btns"><button class="btn ghost" data-a="mx">Kapat</button><button class="btn" data-a="cpy">Kopyala</button></div>');break;}
    case 'cpy':{const t=$('#ta');t.select();try{navigator.clipboard.writeText(t.value);toast('Kopyalandı.','good');}catch(x){toast('Metni elle seçip kopyala.');}break;}
    case 'imp':modal('<h2>Kaydı içe aktar</h2><p>Dışa aktardığın metni yapıştır. Mevcut ilerleme değişir.</p><textarea id="ta"></textarea><div class="btns"><button class="btn ghost" data-a="mx">Vazgeç</button><button class="btn" data-a="impgo">Yükle</button></div>');break;
    case 'impgo':{try{const s=parse(decodeURIComponent(escape(atob($('#ta').value.trim()))));if(!s)throw 0;S=s;calc();layoutDirty=true;closeModal();setTab('floor');save();toast('Kayıt yüklendi.','good');}catch(x){toast('Geçersiz kayıt metni.','bad');}break;}
    case 'rst':modal('<h2>Sıfırla</h2><p>Tüm ilerleme silinir, hisseler ve başarımlar dahil. Bu geri alınamaz.</p><div class="btns"><button class="btn ghost" data-a="mx">Vazgeç</button><button class="btn red" data-a="rstgo">Her şeyi sil</button></div>');break;
    case 'rstgo':S=fresh();calc();layoutDirty=true;closeModal();setTab('floor');save();break;
    case 'claim':{const g=+d.v;S.cash+=g;S.daily.day=d.day;closeModal();toast('Günlük ödül: +'+$$(g),'gold');beep(800,0.1);break;}
    case 'ok':closeModal();break;
  }
}
document.addEventListener('keydown',e=>{if(e.key==='Escape'){$('#noc').classList.remove('open');if(S.sel>=0){S.sel=-1;renderSel();}}});
document.addEventListener('click',e=>{
  const b=e.target.closest('[data-a]');if(!b||b.disabled)return;
  if(b.id==='modal')return;PRESS=false;act(b.dataset.a,b.dataset,e);hud();
});
$('#modal').addEventListener('click',e=>{if(e.target.id==='modal')closeModal();});

/* ===================== BAŞLAT ===================== */
let lastTick=performance.now(),started=false;
function today(){const d=new Date();return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate();}
function start(data){
  let s=null;
  if(data&&data.save)s=parse(data.save);
  let fromHot=!!s;
  if(!s){try{const raw=localStorage.getItem(KEY);if(raw)s=parse(raw);}catch(e){}}
  S=s||fresh();calc();updSeason();if(S.dq.day!==today())genQuests();
  let msg='';
  if(!fromHot&&s){
    const o=offline((Date.now()-S.last)/1000);
    if(o)msg+='<p>Yokluğunda <b>'+dur(o.dt)+'</b> geçti. Salon yarı verimle çalıştı:</p><div class="big">+'+$$(o.g)+'</div><p>+'+fmt(o.rp)+' Ar-Ge puanı</p>';
  }
  const day=today();
  if(s&&S.daily.day!==day){
    const y=new Date(Date.now()-864e5);const yk=y.getFullYear()+'-'+(y.getMonth()+1)+'-'+y.getDate();
    S.daily.streak=S.daily.day===yk?S.daily.streak+1:1;
    const g=Math.max(500,Math.max(0,S.lastNet)*120)*(1+0.1*Math.min(S.daily.streak,10));
    msg+='<p>Günlük ödül. Seri: <b>'+S.daily.streak+' gün</b></p><div class="big">+'+$$(g)+'</div><div class="btns"><button class="btn" data-a="claim" data-v="'+Math.floor(g)+'" data-day="'+day+'">Ödülü al</button></div>';
  }else if(msg)msg+='<div class="btns"><button class="btn" data-a="ok">Devam et</button></div>';
  if(msg)modal('<h2>Tekrar hoş geldin</h2>'+msg);
  if(!s)S.daily.day=day;
  document.querySelectorAll('.panel').forEach(p=>p.classList.toggle('on',p.id==='p-'+S.tab));
  document.querySelectorAll('#nav button').forEach(b=>b.classList.toggle('on',b.dataset.id===S.tab));
  lastTick=performance.now();started=true;
  render(true);hud();
  requestAnimationFrame(draw);
  setInterval(()=>{
    const now=performance.now();let dt=(now-lastTick)/1000;lastTick=now;
    if(dt>120){const g=Math.max(0,C.net)*(dt-120)*0.5;S.cash+=g;S.run+=g;S.total+=g;dt=120;}
    const n=Math.max(1,Math.ceil(dt/0.5));for(let i=0;i<n;i++)step(dt/n);
    hud();
  },100);
  setInterval(()=>{render(false);},300);
  setInterval(save,5000);
  addEventListener('beforeunload',save);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)save();});
  addEventListener('resize',()=>{layoutDirty=true;});
  window.claude?.hot?.snapshot?.(()=>{S.last=Date.now();S.lastNet=C.net||0;return {save:ser()};});
}
if(window.__RACK_TEST)window.__T={get S(){return S},get C(){return C},step,act,calc,genOffer,startEv,render,hud,buyItem,placeRack,upgrade,signOffer,doRes,hire,planPrep,prepInfra,tradePlan,tradeIn,switchSite,genQuests,qClaim,claimable,qProg,cashPerRP,updSeason,get SEAS(){return SEAS},ser,parse,SEASONS,doIPO,checkAch,BUY,renderSel,TYPES};
if(window.claude?.hot?.ready)window.claude.hot.ready(start);else start(window.claude?.hot?.data??{});
})();
