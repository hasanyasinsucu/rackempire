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
const MKU=5;
/* her hizmetin pazarı kendi itibar eşiğinde açılır: üst kademe hizmetler için gereken itibar */
const MKRK={host:120,vps:400,mine:800,store:1500,cdn:8000,gpu:35000,hpc:90000,qnt:200000};
const TORDER=['host','vps','mine','store','cdn','gpu','hpc','qnt'];
const SVCS=TORDER.filter(k=>!TYPES[k].crypto);
const MS=[10,25,50,75,100,150,200,250];
/* Donanım kademeleri: 3 bileşen (işlemci, bellek, depolama) x 10 kademe = 30 adım. Motor, adımı eski 1..250 seviye ölçeğine eşler. */
const OLDMAX=250,MAXLV=31,CMAX=10,PMAX=5;
const Lq=l=>Math.pow(OLDMAX,(Math.max(1,l)-1)/(MAXLV-1));
const LVF=[0,1];for(let l=2;l<=OLDMAX+1;l++){const i=l-1;LVF[l]=LVF[l-1]*(i<10?1.15:i<25?1.12:i<50?1.09:i<100?1.07:i<150?1.055:1.05);}
const msMult=l=>{let m=1;for(const x of MS)if(l>=x)m*=2;return m;};
const CUM=[0,0];for(let n=2;n<=OLDMAX+1;n++)CUM[n]=CUM[n-1]+LVF[n-1];
const CUMc=x=>{const f=Math.floor(x);return CUM[f]+(x-f)*LVF[f];};
const STEP=[0];for(let l=1;l<MAXLV;l++)STEP[l]=CUMc(Lq(l+1))-CUMc(Lq(l));
const mm=(k,m)=>{const M=CAT.models[k];return M.l[m===undefined?M.std:m]||M.l[M.std];};
const UREF=12;
const uw=u=>u===undefined?1:u/UREF;
const devU=(k,m)=>{const d=CAT.devs[mm(k,m).d];return Math.max(1,(d&&d.u)|0||1);};
const rOut=(k,l,m,u)=>{const L=Lq(l);return TYPES[k].out*mm(k,m).o*L*msMult(L)*uw(u);};
const rKW=(k,l,m,u,p)=>TYPES[k].kw*mm(k,m).p*(1+0.1*(Lq(l)-1))*uw(u)*(1-0.05*(p|0));
const rBW=(k,l,m,u)=>TYPES[k].bw*mm(k,m).b*(1+0.1*(Lq(l)-1))*uw(u);
const NT=MAXC*MAXR;
const CABS=[{u:12,c:12,r:0,n:'Mini kabin'},{u:24,c:900,r:1,n:'Standart kabin'},{u:42,c:45000,r:2,n:'Tam boy kabin'},{u:48,c:1.2e6,r:4,n:'Yüksek yoğunluk kabini'}];
const emptyCabs=()=>new Array(NT).fill(null);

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
['auto2','Otomatik sözleşme','Uygun teklifleri otomatik imzalar. O hizmetin doluluğu %90 üstündeyse imzalamaz.',1500,['sales1','auto1']],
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
const CITIES=window.CITIES||[];
const CITY=id=>CITIES.find(c=>c.id===id)||CITIES[0];
const REGS=CITIES.map(c=>({id:c.reg,city:c.id,n:c.n,cost:c.cost,rank:c.rank,rev:c.rev,slots:c.slots}));
const regDesc=r=>['Şehirde kendi salonun açılır','Tüm gelir +%'+Math.round(r.rev*100),r.slots?'müşteri slotu +'+r.slots:''].filter(Boolean).join(', ')+'.';
const REGSN=Object.fromEntries(REGS.map(r=>[r.id,r.n]));
const netF=(k,cm)=>(k==='transit'||k==='ixp')?cm.ixm:cm.sub;
const regSum=f=>REGS.reduce((s,r)=>s+(nb(r.id)?(r[f]||0):0),0);
const SWV={sw1:40,sw2:400,sw3:8000,sw4:100000};
const DEVKW={sw1:0.14,sw2:0.2,sw3:0.7,sw4:1.5,fw1:0.16,fw2:1.5,lb:0.25,pdu:0.02};
const BUY=[
{id:'trafo',g:'pow',n:'Trafo hattı',d:'+40 kW güç kapasitesi',c:gp(400,1.11),max:200},
{id:'solar',g:'pow',n:'Güneş santrali',d:'+30 kW güç, elektrik faturası -%1',c:gp(3000,1.12),max:30,lock:RQ('solar')},
{id:'tm',g:'pow',n:'Trafo merkezi',d:'+500 kW güç kapasitesi',c:gp(45000,1.13),max:100,lock:RQ('hv')},
{id:'yg',g:'pow',n:'Yüksek gerilim hattı',d:'+5 MW güç kapasitesi',c:gp(9e5,1.14),max:100,lock:RQ('hv2')},
{id:'smr',g:'pow',n:'SMR reaktör',d:'+60 MW güç kapasitesi',c:gp(8e7,1.16),max:50,lock:RQ('smr')},
{id:'pdu',g:'pow',n:'Akıllı PDU',d:'Priz başına ölçüm, boşa giden elektrik -%1.5',c:gp(1500,1.3),max:6},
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
{id:'sw1',g:'net',n:'Yaprak anahtar 48x10G',d:'+40 Gbps anahtarlama kapasitesi',c:gp(250,1.10),max:60},
{id:'sw2',g:'net',n:'ToR anahtar 48x25G',d:'+400 Gbps anahtarlama kapasitesi',c:gp(2.5e4,1.12),max:60,lock:RQ('peer')},
{id:'sw3',g:'net',n:'Omurga anahtar 32x400G',d:'+8 Tbps anahtarlama kapasitesi',c:gp(6e5,1.13),max:60,lock:RQ('fiber')},
{id:'sw4',g:'net',n:'Çekirdek anahtar 64x800G',d:'+100 Tbps anahtarlama kapasitesi',c:gp(2e7,1.14),max:60,lock:RQ('sub')},
{id:'fw1',g:'net',n:'Güvenlik duvarı 24 Gbps',d:'DDoS yükü 3 kat yerine 2.2 kat',c:gp(8000,1.35),max:1,lock:()=>rankIdx()>=1?null:'İtibar: '+RANKS[1]},
{id:'fw2',g:'net',n:'Çekirdek güvenlik duvarı 1.4 Tbps',d:'DDoS yükü 1.6 kat. Önce 24 Gbps model gerekir.',c:gp(4e5,1.4),max:1,lock:()=>!nb('fw1')?'Önce 24 Gbps model':rankIdx()>=3?null:'İtibar: '+RANKS[3]},
{id:'lb',g:'net',n:'Yük dengeleyici',d:'Ağ talebi -%4 (en çok %20)',c:gp(2e4,1.3),max:5,lock:RQ('peer')},
{id:'fsm',g:'fire',n:'Duman algılama (VESDA)',d:'Yangında müdahale süresi +10 sn.',c:()=>2e5,max:1,lock:()=>rankIdx()>=1?null:'İtibar: '+RANKS[1]},
{id:'fsp',g:'fire',n:'Sprinkler hattı',d:'Yangını %55 ihtimalle kendiliğinden söndürür. %30 su hasarı riski.',c:()=>2e6,max:1,lock:()=>!nb('fsm')?'Önce duman algılama':rankIdx()>=2?null:'İtibar: '+RANKS[2]},
{id:'fgas',g:'fire',n:'Gazlı söndürme',d:'Yangını %92 ihtimalle hasarsız söndürür.',c:()=>3e7,max:1,lock:()=>!nb('fsp')?'Önce sprinkler hattı':rankIdx()>=3?null:'İtibar: '+RANKS[3]},
...SECN.map((n,i)=>({id:'sec'+(i+1),g:'sec',n:(i+1)+'. '+n,d:SECD[i],c:()=>SECC[i],max:1,lock:i?()=>nb('sec'+i)?null:'Önce '+i+'. seviye':null})),
{id:'hall',g:'fac',n:'Salon genişletme',d:'Daha fazla rack yeri. Sonraki boyut hesaplanır.',c:n=>HALLC[n+1],max:HALLS.length-1},
{id:'tier',g:'fac',n:'Tier sertifikası',d:'Gelir çarpanı ve daha az arıza. Gelir x1.1 / 1.25 / 1.5 / 1.8',c:n=>TIERC[n],max:4,lock:()=>{
  const t=nb('tier')+1;if(t>4)return null;
  const R=[null,{s:1,g:0,u:0,r:0},{s:2,g:1,u:1,r:1},{s:3,g:3,u:3,r:3},{s:5,g:6,u:6,r:5}][t];const m=[];
  if(secLv()<R.s)m.push('Güvenlik '+R.s);if(nbA('gen')<R.g)m.push(R.g+' jeneratör');if(nbA('ups')<R.u)m.push(R.u+' UPS');if(rankIdx()<R.r)m.push(RANKS[R.r]);
  return m.length?'Gerekli: '+m.join(', '):null;}},
{id:'site',g:'fac',n:'Yeni salon',d:'',c:n=>SITEC[n],max:4},
{id:'spare',g:'fac',n:'Yedek parça deposu',d:'Onarım parçaları -%8 (en çok %40). Sahada stok tutulur.',c:gp(2000,1.6),max:5},
{id:'mkt',g:'biz',n:'Pazarlama kampanyası',d:'Kendiliğinden gelen talep +%5 (en çok %85).',c:gp(1500,1.55),max:7},
...REGS.map(r=>({id:r.id,g:'reg',n:r.n+' şehri',d:regDesc(r),c:()=>r.cost,max:1,lock:()=>S.city===r.city?'Ana şehrin':rankIdx()>=r.rank?null:'İtibar: '+RANKS[r.rank]}))
];
const GROUPS=[['pow','Güç'],['cool','Soğutma'],['net','Ağ'],['fire','Yangın'],['sec','Güvenlik'],['fac','Tesis'],['reg','Bölgeler'],['biz','İş']];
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
cut:{n:'Fiber kesintisi',bad:1,dur:45,min:1,w:2},
ransom:{n:'Fidye yazılımı',bad:1,dur:25,min:2,w:2},
fail:{n:'Donanım arızası',bad:1,dur:0,min:0,w:4},
quake:{n:'Deprem',bad:1,dur:0,min:1,w:1.5},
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
const hallFull=()=>{const [c,r]=HALLS[nb('hall')];for(let y=0;y<r;y++)for(let x=0;x<c;x++)if(!S.sites[S.cs].cab[y*MAXC+x])return false;return true;};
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
  const racks=[];const cab=emptyCabs();cab[0]={u:12,inv:12};
  for(let i=0;i<8;i++)racks.push({k:'host',l:1,c:[0,0,0,0],br:false,inv:devCost('host',undefined,1),t:0,u:1});
  return {v:3,cash:200,rp:0,rep:0,t:0,run:0,total:0,shares:0,ipos:0,racks,sites:[{n:'Salon 1',city:'ist',racks,cab,b:{},temp:22,lf:0}],city:'ist',cs:0,dq:{day:'',list:[]},b:{},r:{},st:{},offers:[],cust:[],ev:[],ach:{},
    stats:{clicks:0,bubbles:0,repairs:0,blocked:0,signed:0,sold:0,ups:0,res:0},oc:{until:0,cd:0},auto:{upg:true,sign:true,add:true,infra:true},tk:{},bf:{maint:0,sprint:0,pen:0},
    last:Date.now(),daily:{day:'',streak:0},snd:false,temp:22,cp:1,ep:1,nextEv:150,nextOffer:6,nextBubble:60,sel:-1,dsel:-1,goal:0,vw:{},tab:'floor',sub:'pow',tut:false,co:'',onb:0,lastNet:0,lastRp:0,techAcc:0};
}
function parse(raw){
  try{
    const o=JSON.parse(raw);const f=fresh();const s={...f,...o};if(o.onb===undefined){s.onb=99;s.co=o.co||'';}
    for(const k of ['b','r','st','ach','stats','oc','auto','daily','tk','bf','dq'])s[k]={...f[k],...(o[k]||{})};
    const oldTop=Array.isArray(o.racks)&&o.racks.length===NT?o.racks:null;
    for(const k of ['offers','cust','ev'])if(!Array.isArray(s[k]))s[k]=[];
    for(const list of [s.offers,s.cust])for(const x of list)if(!x.k||!TYPES[x.k])x.k=(SECTM[x.s]&&SECTM[x.s].svc[0])||'host';
    if(!Array.isArray(o.sites)||!o.sites.length){const b={};for(const id of PS){if(s.b[id]!==undefined){b[id]=s.b[id];delete s.b[id];}}s.sites=[{n:'Salon 1',racks:oldTop,b,temp:s.temp}];s.cs=0;}
    if(!CITIES.some(c=>c.id===s.city))s.city='ist';
    s.sites.forEach((st,i)=>{st.b=st.b||{};const rgc=st.rg&&REGS.find(r=>r.id===st.rg);st.city=rgc?rgc.city:(CITIES.some(c=>c.id===st.city)?st.city:s.city);
      if(!Array.isArray(st.cab)||st.cab.length!==NT){
        const old=Array.isArray(st.racks)&&st.racks.length===NT?st.racks:null;st.cab=emptyCabs();const Ls=[];
        if(old)old.forEach((r,j)=>{if(r){st.cab[j]={u:UREF,inv:0};Ls.push({...r,t:j,u:UREF});}});
        st.racks=Ls;
      }else st.racks=(Array.isArray(st.racks)?st.racks:[]).filter(r=>r&&st.cab[r.t]&&TYPES[r.k]);
      if(!(o.v>=3))for(const r of st.racks){if(!r.c){const sp=Math.min(MAXLV-1,Math.round((MAXLV-1)*Math.log(Math.max(1,r.l|0))/Math.log(OLDMAX)));r.l=1+sp;r.c=mkC(r.l);}}
      st.temp=st.temp||22;});
    s.v=3;
    for(const r of REGS)if(s.b[r.id]&&!s.sites.some(x=>x.rg===r.id))s.sites.push(newSite('Salon 1',r.id,r.city));
    {const cnt={};for(const st of s.sites){cnt[st.city]=(cnt[st.city]|0)+1;st.n='Salon '+cnt[st.city];}}
    s.cs=clamp(s.cs|0,0,s.sites.length-1);s.racks=s.sites[s.cs].racks;s.temp=s.sites[s.cs].temp;
    if(!Array.isArray(s.dq.list))s.dq.list=[];
    return s;
  }catch(e){return null;}
}
function ser(){return JSON.stringify({...S,racks:undefined,sites:S.sites.map(st=>({...st,racks:st.racks.filter(Boolean)}))});}
function save(){
  try{S.last=Date.now();S.lastNet=C.net||0;S.lastRp=rpRate();localStorage.setItem(KEY,ser());}catch(e){}
}
const PS=new Set(BUY.filter(b=>['pow','cool','net','fire'].includes(b.g)||b.id==='hall').map(b=>b.id));
const nb=id=>(PS.has(id)?S.sites[S.cs].b:S.b)[id]|0;
const nbA=id=>PS.has(id)?S.sites.reduce((s,t)=>s+(t.b[id]|0),0):(S.b[id]|0);
const bset=id=>{const d=PS.has(id)?S.sites[S.cs].b:S.b;d[id]=(d[id]|0)+1;};
const nS=id=>S.st[id]|0;
const secLv=()=>{let n=0;for(let i=1;i<=6;i++)if(nb('sec'+i))n=i;return n;};
const rankIdx=()=>{let i=0;for(let k=0;k<RTH.length;k++)if(S.rep>=RTH[k])i=k;return i;};
const nRacks=()=>Math.floor(S.sites.reduce((n,s)=>n+s.racks.reduce((a,r)=>a+(r?uw(r.u):0),0),0)+1e-9);
const newSite=(n,rg,city)=>({n,city,racks:[],cab:emptyCabs(),b:{},temp:22,lf:0,rg});
const siteT=st=>CITY(st.city).n+' · '+st.n;
/* gerçek veri merkezi adlandırması: sıra harfi + kolon numarası (A03), tam kod ŞEHİR+salon-A03 (IST1-A03) */
const cabName=i=>String.fromCharCode(65+Math.floor(i/MAXC))+String(i%MAXC+1).padStart(2,'0');
const cabLoc=(i,st)=>{st=st||S.sites[S.cs];const m=/(\d+)/.exec(st.n||'');return CITY(st.city).id.toUpperCase()+(m?m[1]:'1')+'-'+cabName(i);};
const hallsOf=cid=>S.sites.filter(x=>x.city===cid);
const cabUsed=(st,t)=>{let u=0;for(const r of st.racks)if(r&&r.t===t)u+=r.u;return u;};
const tDevs=(st,t)=>{const a=[];for(let i=0;i<st.racks.length;i++){const r=st.racks[i];if(r&&r.t===t)a.push(i);}return a;};
function addDev(st,d){const i=st.racks.indexOf(null);if(i<0){st.racks.push(d);return st.racks.length-1;}st.racks[i]=d;return i;}
function tileAggs(st){
  const a=new Array(NT).fill(null);
  for(let t=0;t<NT;t++)if(st.cab[t])a[t]={cab:st.cab[t],n:0,br:0,used:0,kw:0,bw:0,k:null,lv:0,d:[]};
  for(let i=0;i<st.racks.length;i++){const r=st.racks[i];if(!r)continue;const g=a[r.t];if(!g)continue;
    g.n++;g.used+=r.u;g.d.push(i);if(r.br)g.br++;else{g.kw+=rKW(r.k,r.l,r.m,r.u,r.c&&r.c[3]);g.bw+=rBW(r.k,r.l,r.m,r.u);}
    if(!g.k||TORDER.indexOf(r.k)>TORDER.indexOf(g.k))g.k=r.k;g.lv=Math.max(g.lv,r.l);}
  return a;
}
const achCount=()=>Object.keys(S.ach).length;
const evA=k=>S.ev.find(e=>e.k===k);
const custMax=()=>4+2*S.sites.reduce((s,t)=>s+(t.b.hall|0),0)+2*nb('tier')+regSum('slots');
const rpRate=()=>(0.1+0.25*nS('eng')+(C.rpRack||0))*(S.r.rp1?2:1)*(S.r.rp2?2.5:1)*(1+0.1*rankIdx())*(S.t<S.bf.sprint?3:1);
const ce=x=>x<100?Math.ceil(x*100-1e-9)/100:Math.ceil(x);
const upCost=(k,l,m,u)=>ce(TYPES[k].cost*mm(k,m).c*0.7*STEP[Math.min(l,MAXLV-1)]*C.hw*uw(u));
const devCost=(k,m,u)=>Math.max(0.01,ce(TYPES[k].cost*mm(k,m).c*C.hw*uw(u)));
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
  /* pazar büyüklüğü: itibar, salon sayısı ve pazarlama büyüdükçe artar; kapasite pazardan büyükse fazlası boşta kalır */
  const mkF=(1+0.6*(S.sites.length-1))*(1+0.12*nb('mkt'));const MKT={};for(const k of TORDER)MKT[k]=TYPES[k].out*G*MKU*mkF*Math.pow(1+S.rep/MKRK[k],0.85);
  const cpE=S.cp*(evA('crypto')?3:1);
  const epE=S.ep*(evA('priceup')?1.8:evA('pricedown')?0.5:1);
  const svc={};for(const k of SVCS)svc[k]={cap:0,eff:0,org:0,d:0,dr:0};
  const SC=[];let mineRaw=0,kwT=0,loadT=0,broken=0,elec=0,rpRack=0,wq=0,wcap=0;
  S.sites.forEach((st,si)=>{
    let skw=0,sbw=0,smine=0,sbr=0,scap=0;const sc={};const cm=CITY(st.city);const pueS=Math.max(1.05,pue+0.02*cm.tb);
    for(const r of st.racks){
      if(!r)continue;if(r.br){sbr++;continue;}
      const o=rOut(r.k,r.l,r.m,r.u);
      if(TYPES[r.k].crypto)smine+=o;else{sc[r.k]=(sc[r.k]||0)+o*G;scap+=o*G;}
      skw+=rKW(r.k,r.l,r.m,r.u,r.c&&r.c[3]);sbw+=rBW(r.k,r.l,r.m,r.u);
      const wu=uw(r.u);if(r.k==='gpu')rpRack+=0.02*Lq(r.l)*wu;else if(r.k==='hpc')rpRack+=0.08*Lq(r.l)*wu;else if(r.k==='qnt')rpRack+=0.3*Lq(r.l)*wu;
    }
    for(const k in DEVKW)skw+=DEVKW[k]*(st.b[k]|0);
    if(oc)skw*=1.4;
    let supply=10;for(const k in POWV)supply+=POWV[k]*(st.b[k]|0);
    const ou=S.ev.find(e=>e.k==='outage'&&e.sid===si);if(ou)supply*=1-ou.sev;
    const sload=skw*pueS;const pThr=sload>0?Math.min(1,supply/sload):1;
    let cool=8;for(const k in COOLV)cool+=COOLV[k]*(st.b[k]|0);
    if(S.ev.some(e=>e.k==='heat'&&e.sid===si))cool*=0.75;
    const heatR=cool>0?skw/cool:9;const t=st.temp;const hThr=t<=30?1:Math.max(0.25,1-(t-30)/20);
    let up=2;for(const k in NETV)up+=NETV[k]*netF(k,cm)*(st.b[k]|0);
    if(st.lf===undefined)st.lf=up;
    let fab=12+st.lf;for(const k in SWV)fab+=SWV[k]*(st.b[k]|0);
    if(S.ev.some(e=>e.k==='cut'&&e.sid===si))up*=0.5;
    const nc=Math.min(up,fab);
    const ddf=(st.b.fw2|0)?1.6:(st.b.fw1|0)?2.2:3;
    const nd=sbw*(1-0.04*Math.min(5,st.b.lb|0))*(S.ev.some(e=>e.k==='ddos'&&e.sid===si)?ddf:1);
    const nThr=nd>0?Math.min(1,nc/nd):1;
    const q=Math.min(pThr,hThr,nThr);
    for(const k in sc){svc[k].cap+=sc[k];svc[k].eff+=sc[k]*q;}
    mineRaw+=smine*G*cpE*q;
    elec+=skw*pueS*epE*cm.el*0.15*(1-Math.min(0.3,0.01*(st.b.solar|0)))*(1-0.015*Math.min(6,st.b.pdu|0))*(1-regSum('elec'));
    wq+=q*(scap+1e-9);wcap+=scap+1e-9;kwT+=skw;loadT+=sload;broken+=sbr;
    SC.push({n:siteT(st),pue:pueS,supply,load:sload,kw:skw,cool,heatR,temp:t,hThr,pThr,nc,up,fab,nd,nThr,q,broken:sbr});
  });
  const q=wcap>1e-6?wq/wcap:1;
  for(const c of S.cust){const s=svc[c.k];if(s){const d=c.nd*G;s.d+=d;s.dr+=d*c.mult;}}
  const mCap=MKT.mine*cpE*1.5;const mineRev=mCap>0?mCap*(1-Math.exp(-mineRaw/mCap)):0;
  let capG=0,D=0,used=0,usedO=0,effT=0,rev=0;
  for(const k of SVCS){const s=svc[k];s.org=Math.min(s.eff*orgF,MKT[k]);s.D=s.org+s.d;
    s.served=s.D>0?Math.min(1,s.eff/s.D):1;s.load=s.eff>0?s.D/s.eff:(s.D>0?9:0);s.q=s.cap>0?s.eff/s.cap:0;
    s.rev=(s.org+s.dr)*s.served*(SEAS.svc[k]||1)*SEAS.rev;capG+=s.cap;D+=s.D;{const u=Math.min(s.D,s.eff);used+=u;if(s.D>0){usedO+=u*s.org/s.D;}}effT+=s.eff;rev+=s.rev;}
  let sal=0;for(const s of STAFF)sal+=s.sal*nS(s.id);sal*=1+0.5*nb('tier');
  const gross=rev+mineRev;const cu=SC[S.cs];const ops=gross*Math.max(0.15,0.30-0.03*nb('tier'));
  C={G,pue:cu.pue,load:cu.load,loadT,kw:cu.kw,supply:cu.supply,pThr:cu.pThr,cool:cu.cool,heatR:cu.heatR,hThr:cu.hThr,nc:cu.nc,nd:cu.nd,nThr:cu.nThr,q,orgF,cap:capG,organic:effT*orgF,D,util:effT>0?used/effT:0,utilO:effT>0?usedO/effT:0,svc,sites:SC,rev,mine:mineRev,gross,elec,sal,ops,mkt:MKT,mkF,cost:elec+sal+ops,net:gross-elec-sal-ops,broken,hw:evA('chip')?1.3:1,oc,cpE,epE,idx,rpRack};
}

/* ===================== OYUN MANTIĞI ===================== */
const HIST={net:[],load:[],temp:[]},LOG=[];let logId=0;
function toast(m,cls){
  LOG.push({id:++logId,t:S?S.t:0,m,c:cls});if(LOG.length>60)LOG.shift();
  const t=document.createElement('div');t.className='toast '+(cls||'');t.textContent=m;
  const box=$('#toasts');box.appendChild(t);while(box.children.length>2)box.removeChild(box.firstChild);
  document.body.classList.add('hasT');setTimeout(()=>{t.remove();if(!box.children.length)document.body.classList.remove('hasT');},3200);
}
let AC=null,QUIET=false;
function beep(f,d,ty,v){
  if(!S.snd||QUIET)return;
  try{AC=AC||new(window.AudioContext||window.webkitAudioContext)();const o=AC.createOscillator(),g=AC.createGain();
    o.type=ty||'sine';o.frequency.value=f;g.gain.value=v||0.05;o.connect(g);g.connect(AC.destination);o.start();
    g.gain.exponentialRampToValueAtTime(0.0001,AC.currentTime+(d||0.08));o.stop(AC.currentTime+(d||0.08)+0.02);}catch(e){}
}
function fx(txt,x,y,col){
  const e=document.createElement('div');e.className='fx';e.textContent=txt;e.style.left=x+'px';e.style.top=y+'px';e.style.color=col||'#ffb84a';
  document.body.appendChild(e);setTimeout(()=>e.remove(),1000);
}
function bcost(it){return Math.ceil(it.c(nb(it.id))*((it.id==='hall'||it.id==='site')?CITY(S.sites[S.cs].city).land:1));}
function buyItem(id){
  const it=BUY.find(b=>b.id===id);if(!it)return;
  if(nb(id)>=it.max)return;if(it.lock&&it.lock())return;
  const c=bcost(it);if(S.cash<c)return;
  S.cash-=c;bset(id);beep(560,0.08);beep(840,0.1);
  if(id==='site'){const cid=S.sites[S.cs].city;const ns=newSite('Salon '+(hallsOf(cid).length+1),undefined,cid);S.sites.push(ns);toast(CITY(cid).n+' şehrinde yeni salon açıldı: '+ns.n+'. Üstteki sekmeden geçiş yap.','gold');}
  {const rg=REGS.find(r=>r.id===id);if(rg){S.sites.push(newSite('Salon 1',id,rg.city));toast(rg.n+' şehri açıldı. Üstteki şehir sekmesinden kendi salonunu, altyapısını ve kabinlerini yönet.','gold');}}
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
const CB=()=>S.sites[S.cs].cab;
function buyCab(t,si){
  const st=S.sites[S.cs];if(t<0||t>=NT||st.cab[t])return;const cd=CABS[si];if(!cd||cd.r>rankIdx())return;
  const c=Math.ceil(cd.c*C.hw);if(S.cash<c)return;
  S.cash-=c;st.cab[t]={u:cd.u,inv:c};beep(480,0.07);beep(720,0.09);calc();renderSel();
}
function cabUp(t){
  const st=S.sites[S.cs];const cb=st.cab[t];if(!cb)return;const ni=CABS.findIndex(x=>x.u>cb.u);if(ni<0)return;const cd=CABS[ni];if(cd.r>rankIdx())return;
  const c=Math.max(0,Math.ceil(cd.c*C.hw)-Math.floor(cb.inv*0.5));if(S.cash<c)return;
  S.cash-=c;cb.u=cd.u;cb.inv=Math.ceil(cd.c*C.hw);beep(520,0.07);beep(780,0.09);toast('Kabin '+cd.u+'U oldu.','good');calc();renderSel();
}
function sellCab(t){
  const st=S.sites[S.cs];const cb=st.cab[t];if(!cb)return;let g=cb.inv;
  for(const i of tDevs(st,t)){g+=st.racks[i].inv;st.racks[i]=null;S.stats.sold++;}
  S.cash+=Math.floor(g*0.5);st.cab[t]=null;S.sel=-1;S.dsel=-1;calc();renderSel();
}
function placeDev(t,k,m,qty,st){
  st=st||S.sites[S.cs];const cb=st.cab[t];if(!cb||!unlocked(k))return 0;const M=mm(k,m);if(M.r>rankIdx())return 0;
  const u=devU(k,m);let n=0;const want=qty==='fill'?999:Math.max(1,qty|0||1);
  while(n<want&&cb.u-cabUsed(st,t)>=u){const c=devCost(k,m,u);if(S.cash<c)break;
    S.cash-=c;const d={k,l:1,c:[0,0,0,0],br:false,inv:c,t,u};if(m!==undefined&&m!==CAT.models[k].std)d.m=m;addDev(st,d);n++;}
  if(n){beep(480,0.07);beep(720,0.09);if(st===S.sites[S.cs]){calc();if(!QUIET)renderSel();}}
  return n;
}
/* bileşenler: [işlemci, bellek, depolama, güç kaynağı] */
const mkC=l=>{const c=[0,0,0,0];let n=Math.max(0,Math.min(MAXLV,l)-1);while(n-->0){let b=0;for(let i=1;i<3;i++)if(c[i]<c[b])b=i;if(c[b]>=CMAX)break;c[b]++;}return c;};
const cOf=r=>{if(!r.c||r.c.length!==4)r.c=mkC(r.l);return r.c;};
function setL(r,nl){const c=cOf(r);let n=Math.min(MAXLV,nl)-r.l;while(n-->0){let b=0;for(let i=1;i<3;i++)if(c[i]<c[b])b=i;if(c[b]>=CMAX)break;c[b]++;}r.l=1+c[0]+c[1]+c[2];}
const CORES=[4,8,12,16,24,32,48,64,96,128,192],RAMG=[16,32,64,128,256,512,768,1024,1536,2048,4096],VRAM=[16,24,32,48,64,80,96,128,141,192,288];
const DSKL=['1 TB SATA SSD','2 TB SATA SSD','4 TB NVMe','8 TB NVMe','16 TB NVMe','32 TB NVMe','64 TB NVMe','96 TB NVMe','128 TB NVMe','192 TB NVMe','256 TB NVMe'];
const PSUL=['80+ Bronz','80+ Silver','80+ Gold','80+ Platinum','80+ Titanium','Titanium, yedekli'];
const COMPN={host:['İşlemci','Bellek (RAM)','Depolama','Güç kaynağı'],vps:['İşlemci','Bellek (RAM)','Depolama','Güç kaynağı'],cdn:['İşlemci','Bellek (RAM)','Depolama','Güç kaynağı'],store:['İşlemci','Bellek (RAM)','Depolama','Güç kaynağı'],hpc:['İşlemci','Bellek (RAM)','Depolama','Güç kaynağı'],
  gpu:['GPU çipi','VRAM (HBM)','NVMe önbellek','Güç kaynağı'],mine:['ASIC çipi','Hash kartı','Kontrol kartı','Güç kaynağı'],qnt:['Kübit işlemcisi','Hata düzeltme','Kriyo soğutma','Güç kaynağı']};
const fgb=g=>g>=1024?(g/1024)+' TB':g+' GB';
function compLabel(k,i,t){
  if(i===3)return PSUL[t];
  const core=k==='host'||k==='vps'||k==='cdn'||k==='store'||k==='hpc';
  if(core)return i===0?CORES[t]+' çekirdek':i===1?fgb(RAMG[t])+' RAM':DSKL[t];
  if(k==='gpu')return i===0?'Nesil '+(t+1):i===1?VRAM[t]+' GB HBM':DSKL[Math.min(10,t+2)];
  return 'Nesil '+(t+1);
}
const compCost=(r,i)=>{const c=cOf(r);if(i===3)return c[3]>=PMAX?0:ce(upCost(r.k,Math.min(r.l,MAXLV-1),r.m,r.u)*1.5*(1+c[3]));return (c[i]>=CMAX||r.l>=MAXLV)?0:upCost(r.k,r.l,r.m,r.u);};
function upComp(i,ci,st){
  st=st||S.sites[S.cs];const r=st.racks[i];if(!r)return;const c=cOf(r);const cost=compCost(r,ci);if(!cost||S.cash<cost)return;
  const before=r.l;S.cash-=cost;r.inv+=cost;S.stats.ups++;c[ci]++;if(ci<3)r.l=1+c[0]+c[1]+c[2];r.fl=performance.now();FLASHT=r.fl+950;r.fd=r.l-before;
  for(const m of MS)if(Lq(before)<m&&Lq(r.l)>=m)toast(TYPES[r.k].n+': verim eşiği aşıldı, üretim x2!','gold');
  beep(600,0.06);beep(900,0.08);calc();if(!QUIET)renderSel();
}
function upPlan(rk,n){
  let l=rk.l,cost=0,cnt=0;const lim=n==='max'?999:+n;
  while(cnt<lim&&l<MAXLV){const c=upCost(rk.k,l,rk.m,rk.u);if(n==='max'&&cost+c>S.cash)break;cost+=c;l++;cnt++;}
  if(n==='max'&&cnt===0&&rk.l<MAXLV){cost=upCost(rk.k,rk.l,rk.m,rk.u);cnt=1;l=rk.l+1;}
  return {cnt,cost,l};
}
function upgrade(i,n,st){
  const rk=(st||S.sites[S.cs]).racks[i];if(!rk)return;const p=upPlan(rk,n);if(!p.cnt||S.cash<p.cost)return;
  S.cash-=p.cost;rk.inv+=p.cost;S.stats.ups+=p.cnt;
  const before=rk.l;setL(rk,p.l);rk.fl=performance.now();FLASHT=rk.fl+950;rk.fd=rk.l-before;
  for(const m of MS)if(Lq(before)<m&&Lq(rk.l)>=m)toast(TYPES[rk.k].n+': verim eşiği aşıldı, üretim x2!','gold');
  beep(600,0.06);beep(900,0.08);calc();if(!QUIET)renderSel();
}
let MV=-1;
function moveRack(a,b){
  const st=S.sites[S.cs];const A=st.cab[a];if(!A||a===b)return;const B=st.cab[b];
  for(const r of st.racks){if(!r)continue;if(r.t===a)r.t=b;else if(r.t===b)r.t=a;}
  st.cab[a]=B||null;st.cab[b]=A;MV=-1;S.sel=b;S.dsel=-1;S.stats.moved=(S.stats.moved|0)+1;
  beep(520,0.05);beep(760,0.07);toast(B?'Kabinler yer değiştirdi.':'Kabin taşındı.','good');calc();renderSel();
}
function sellRack(i){const rk=S.racks[i];if(!rk)return;S.cash+=Math.floor(rk.inv*0.5);S.racks[i]=null;S.dsel=-1;S.stats.sold++;calc();renderSel();}
function upCab(t,n){
  const st=S.sites[S.cs];let ups=0;
  for(const i of tDevs(st,t)){const rk=st.racks[i];if(!rk||rk.br)continue;const p=upPlan(rk,n);if(!p.cnt||S.cash<p.cost)continue;
    S.cash-=p.cost;rk.inv+=p.cost;S.stats.ups+=p.cnt;setL(rk,p.l);ups+=p.cnt;}
  if(ups){beep(600,0.06);beep(900,0.08);calc();}renderSel();return ups;
}
const partOf=rk=>CAT.parts.find(p=>p.id===rk.fx)||CAT.partx[rk.fx]||CAT.partx.gen;
function partCost(rk){const p=partOf(rk);return Math.ceil(Math.max(2,rk.inv*p.f)*C.hw*(1-0.08*Math.min(5,S.b.spare|0))*Math.pow(0.97,nS('tech')));}
function pickPart(k,why){if(why==='water')return 'water';const L=CAT.parts.filter(p=>!p.t||p.t.includes(k));let s=Math.random()*L.reduce((a,p)=>a+p.w,0);for(const p of L){s-=p.w;if(s<=0)return p.id;}return L[0].id;}
function breakRack(rk,why){rk.br=true;rk.fx=pickPart(rk.k,why);}
function repair(i,st){const rk=(st||S.sites[S.cs]).racks[i];if(!rk||!rk.br)return false;const c=partCost(rk),p=partOf(rk);
  if(S.cash<c){toast('Parça için nakit yetmiyor: '+p.n+' '+$$(c),'bad');return false;}
  S.cash-=c;S.stats.partc=(S.stats.partc||0)+c;rk.br=false;rk.fx=undefined;S.stats.repairs++;beep(420,0.06);calc();return c;}
const repairTotal=()=>{let t=0;for(const st of S.sites)for(const r of st.racks)if(r&&r.br)t+=partCost(r);return t;};
function repairAll(){
  if(!C.broken)return;const L=[];S.sites.forEach(st=>st.racks.forEach((r,i)=>{if(r&&r.br)L.push([st,i,partCost(r)]);}));L.sort((a,b)=>a[2]-b[2]);
  let n=0,sp=0;for(const [st,i,c] of L){if(S.cash<c)break;if(repair(i,st)!==false)n++,sp+=c;}
  if(!n)toast('Parçalar için nakit yetmiyor.','bad');else if(n<L.length)toast(n+' rack onarıldı, kalanlar için nakit yetmedi.','gold');
  calc();renderSel();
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
  const ref=Math.min(Math.max(C.svc&&C.svc[k]?C.svc[k].cap:0,TYPES[k].out*(C.G||1)*2),Math.max(TYPES[k].out*(C.G||1)*2,(C.mkt&&C.mkt[k]||1e18)*0.6));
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
  const u=devU(k);const nc=devCost(k,undefined,u);let credit=rk.inv*0.8;const pay=Math.max(0,nc-credit);credit=Math.max(0,credit-nc);
  let l=1;while(l<MAXLV){const c=upCost(k,l,undefined,u);if(credit<c)break;credit-=c;l++;}
  return {pay,l,nc,u};
}
function tradeIn(i,k){
  const st=S.sites[S.cs];const rk=st.racks[i];if(!rk||!unlocked(k)||k===rk.k)return;const p=tradePlan(rk,k);if(S.cash<p.pay)return;
  const free=st.cab[rk.t].u-cabUsed(st,rk.t)+rk.u;if(p.u>free){toast('Kabinde yeterli yer yok ('+p.u+'U gerekli).','bad');return;}
  S.cash-=p.pay;st.racks[i]={k,l:p.l,c:mkC(p.l),br:false,inv:Math.ceil(rk.inv*0.8+p.pay),t:rk.t,u:p.u};toast('Takas tamam: '+TYPES[k].n+' seviye '+p.l,'good');beep(520,0.08);beep(780,0.1);calc();renderSel();
}
function planPrep(k,si){
  si=si===undefined?S.cs:si;const stp=S.sites[si];const nbx=id=>(PS.has(id)?stp.b:S.b)[id]|0;
  const T=TYPES[k];const cu=C.sites[si];const N=PREPN;
  const need={pow:Math.max(0,T.kw*cu.pue*N-(cu.supply-cu.load)),cool:Math.max(0,T.kw*N-(cu.cool-cu.kw)),net:Math.max(0,cu.nd+T.bw*N-cu.up),fab:Math.max(0,cu.nd+T.bw*N-cu.fab)};
  const cmP=CITY(stp.city);const V={pow:POWV,cool:COOLV,net:Object.fromEntries(Object.keys(NETV).map(k=>[k,NETV[k]*netF(k,cmP)])),fab:SWV};let cost=0;const buys=[];const added={};
  for(const g of ['pow','cool','net','fab']){
    const ig=g==='fab'?'net':g;let d=need[g];let guard=0;
    while(d>0&&guard++<300){
      let best=null,bs=Infinity;
      for(const it of BUY){if(it.g!==ig||!V[g][it.id])continue;const n=nbx(it.id)+(added[it.id]||0);if(n>=it.max||(it.lock&&it.lock()))continue;const sc=it.c(n)/V[g][it.id];if(sc<bs){bs=sc;best=it;}}
      if(!best)return {ok:false,cost,buys};
      const n=nbx(best.id)+(added[best.id]||0);cost+=Math.ceil(best.c(n));added[best.id]=(added[best.id]||0)+1;buys.push(best.id);d-=V[g][best.id];
    }
  }
  return {ok:true,cost,buys};
}
function prepInfra(k,si){
  si=si===undefined?S.cs:si;const pl=planPrep(k,si);if(!pl.ok||!pl.cost||S.cash<pl.cost)return 0;
  const stp=S.sites[si];S.cash-=pl.cost;for(const id of pl.buys){const d=PS.has(id)?stp.b:S.b;d[id]=(d[id]|0)+1;}
  toast((S.sites.length>1?siteT(stp)+': ':'')+'Altyapı hazırlandı: '+pl.buys.length+' parça eklendi.','good');beep(560,0.08);beep(840,0.1);calc();if(!QUIET)renderSel();return pl.cost;
}
function switchSite(i){
  if(i===S.cs||!S.sites[i])return;S.sites[S.cs].temp=S.temp;S.cs=i;S.racks=S.sites[i].racks;S.temp=S.sites[i].temp;S.sel=-1;S.dsel=-1;MV=-1;layoutDirty=true;calc();render(true);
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
/* şehre göre olay ağırlığı: deprem, şebeke kesintisi ve sıcak hava dalgası şehrin gerçek risklerine bağlı */
const siteHz=(st,k)=>{const c=CITY(st.city);return k==='quake'?c.quake:k==='outage'?c.gr:k==='heat'?clamp(1+0.1*c.tb,0.5,1.8):1;};
const evW=k=>(k==='quake'||k==='outage'||k==='heat')?S.sites.reduce((a,st)=>a+siteHz(st,k),0)/S.sites.length:1;
function pickSite(k){const w=S.sites.map(st=>siteHz(st,k));let x=Math.random()*w.reduce((a,b)=>a+b,0);for(let i=0;i<w.length;i++){x-=w[i];if(x<=0)return i;}return 0;}
function startEv(k){
  const d=EVD[k];const sec=secLv();const idx=rankIdx();
  if(k==='quake'){
    const si=pickSite('quake'),st=S.sites[si];const live=st.racks.filter(r=>r&&!r.br);if(!live.length)return;
    const p=(0.1+0.2*Math.random())*(1-0.15*nb('tier'));let n=0;for(const r of live)if(Math.random()<p){breakRack(r);n++;}
    S.rep=Math.max(0,S.rep-3);toast('Deprem: '+siteT(st)+' salonunda '+n+' cihaz arızalandı. Kabinlere dokunarak onar.','bad');beep(150,0.35,'square',0.05);return;
  }
  if(k==='fail'){
    const live=[];S.sites.forEach((st,si)=>st.racks.forEach((r,i)=>{if(r&&!r.br)live.push([si,i]);}));if(!live.length)return;
    const eq=S.sites.reduce((a,x)=>a+x.racks.reduce((b,r)=>b+(r?uw(r.u):0),0),0);const n=Math.min(live.length,1+Math.floor(Math.random()*Math.max(1,eq/8)));
    for(let j=0;j<n;j++){const p=live.splice(Math.floor(Math.random()*live.length),1)[0];breakRack(S.sites[p[0]].racks[p[1]]);}
    toast(n+' rack arızalandı. Parça listesi için Envanter sekmesine bak.','bad');beep(200,0.2,'square',0.04);return;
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
  if(k==='outage'||k==='heat')e.sid=pickSite(k);else if(k==='ddos'||k==='cut')e.sid=Math.floor(Math.random()*S.sites.length);
  if(k==='outage'){const st=S.sites[e.sid];e.sev=0.7*Math.pow(0.85,st.b.gen|0)*Math.pow(0.88,st.b.ups|0);}
  if(k==='fire'){const live=[];S.sites.forEach((st,si)=>st.cab.forEach((c,i)=>{if(c)live.push([si,i]);}));if(!live.length)return;
    const pp=pick(live);const fst=S.sites[pp[0]];
    if(sec>=5){S.stats.blocked++;addFx('gas',pp[0],pp[1]);toast('Yangın otomatik söndürüldü.','good');return;}
    if((fst.b.fgas|0)&&Math.random()<0.92){S.stats.blocked++;addFx('gas',pp[0],pp[1]);toast('Gazlı söndürme yangını hasarsız söndürdü.','good');return;}
    if((fst.b.fsp|0)&&Math.random()<0.55){S.stats.blocked++;addFx('water',pp[0],pp[1]);const di=tDevs(fst,pp[1]);if(di.length&&Math.random()<0.3){for(const q of di)if(Math.random()<0.5)breakRack(fst.racks[q],'water');toast('Sprinkler yangını söndürdü ama su hasarı verdi: kabindeki cihazlar arızalandı.','bad');}else toast('Sprinkler yangını söndürdü.','good');return;}
    e.sid=pp[0];e.ix=pp[1];if(fst.b.fsm|0)e.end+=10;}
  S.ev.push(e);toast(d.n+'!',d.bad?'bad':'good');if(d.bad)beep(220,0.25,'square',0.04);
}
function endEv(e,expired){
  if(e.k==='ransom'&&expired){const l=S.cash*0.08*Math.pow(0.85,secLv());S.cash-=l;S.rep=Math.max(0,S.rep-10);toast('Fidye yazılımı veri kaybettirdi: -'+$$(l),'bad');}
  if(e.k==='fire'&&expired){const fs=S.sites[e.sid]||S.sites[0];if(fs.cab[e.ix]){for(const q of tDevs(fs,e.ix))fs.racks[q]=null;fs.cab[e.ix]=null;if(S.sel===e.ix&&fs===S.sites[S.cs]){S.sel=-1;S.dsel=-1;}toast('Yangında bir kabin yandı.','bad');S.rep=Math.max(0,S.rep-8);}}
  if(e.k==='outage'&&expired)toast('Şebeke geri geldi.','good');
}
function evAct(k){
  const e=evA(k);if(!e)return;
  if(k==='outage'){e.end=S.t+(e.end-S.t)*0.4;toast('Operatör arandı: kesinti kısalıyor.','good');}
  else if(k==='heat'){const c=Math.max(50,C.gross*25);if(S.cash<c)return;S.cash-=c;S.ev=S.ev.filter(x=>x!==e);toast('Acil soğutma kamyonu geldi.','good');}
  else if(k==='cut'){const c=Math.max(60,C.gross*15);if(S.cash<c)return;S.cash-=c;S.ev=S.ev.filter(x=>x!==e);toast('Fiber onarım ekibi hattı onardı.','good');}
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
/* yol haritası: sırayla ilerleyen hedefler; her biri nakit ve Ar-Ge ödülü verir */
const devN=()=>S.sites.reduce((n,st)=>n+st.racks.filter(Boolean).length,0);
const svcN=()=>SVCS.filter(k=>C.svc&&C.svc[k]&&C.svc[k].cap>0).length;
const GOALS=[
{n:'İlk sözleşme',d:'Müşteriler sekmesinden bir müşteri ile anlaş.',p:()=>[S.cust.length,1]},
{n:'Büyüyen salon',d:'20 cihaza ulaş.',p:()=>[devN(),20]},
{n:'Kârlı işletme',d:'Net geliri saniyede 100 dolara çıkar.',p:()=>[Math.max(0,C.net),100]},
{n:'Müşteri portföyü',d:'Aynı anda 6 müşteriyi memnun tut.',p:()=>[S.cust.length,6]},
{n:'Çeşitlen',d:'Üç farklı hizmet türü sun (Ar-Ge ile yenilerini aç).',p:()=>[svcN(),3]},
{n:'İkinci salon',d:'Yeni bir salon veya şehir aç.',p:()=>[S.sites.length,2]},
{n:'Bölgesel oyuncu',d:'İtibarını "Bölgesel oyuncu" seviyesine çıkar.',p:()=>[C.idx,2]},
{n:'Tier 2 sertifika',d:'Tier 2 veri merkezi sertifikasını al.',p:()=>[nb('tier'),2]},
{n:'Yapay zeka çağı',d:'GPU ve yapay zeka rackleri çalıştır.',p:()=>[C.svc&&C.svc.gpu&&C.svc.gpu.cap>0?1:0,1]},
{n:'Üç şehir',d:'Üç farklı salonda faaliyet göster.',p:()=>[S.sites.length,3]},
{n:'Tam kapasite',d:'Müşteri kapasiteni doldur ve tut.',p:()=>[S.cust.length,custMax()]},
{n:'Süper bilgisayarlar',d:'Süper bilgisayar hizmeti ver.',p:()=>[C.svc&&C.svc.hpc&&C.svc.hpc.cap>0?1:0,1]},
{n:'Kuantum çağı',d:'Bir kuantum düğümü çalıştır.',p:()=>[C.svc&&C.svc.qnt&&C.svc.qnt.cap>0?1:0,1]},
{n:'Bulut imparatoru',d:'İtibarını en üst seviyeye çıkar.',p:()=>[C.idx,6]}
];
function goalReward(){return {c:Math.ceil(500+C.gross*240),rp:Math.max(3,Math.ceil(rpRate()*90))};}
function goalCheck(){
  const g=GOALS[S.goal|0];if(!g)return;const p=g.p();
  if(p[0]>=p[1]){const w=goalReward();S.cash+=w.c;S.rp+=w.rp;S.goal=(S.goal|0)+1;
    toast('Hedef tamam: '+g.n+' · +'+$$(w.c)+' ve +'+fmt(w.rp)+' Ar-Ge'+(GOALS[S.goal]?'. Sıradaki: '+GOALS[S.goal].n:'. Tüm hedefler tamam!'),'gold');beep(740,0.1);beep(1100,0.15);}
}
function goalHtml(){
  const i=S.goal|0,g=GOALS[i];
  if(!g)return '<b>🏆 Tüm hedefler tamam</b> <span class="muted">İstersen halka arz ile yeniden başla.</span>';
  const p=g.p(),f=clamp(p[0]/p[1],0,1),w=goalReward();
  const cur=p[1]>=1000?fmt(p[0])+' / '+fmt(p[1]):Math.min(Math.floor(p[0]),p[1])+' / '+p[1];
  return '<div class="gt"><span class="gn">Hedef '+(i+1)+'/'+GOALS.length+' · <b>'+esc(g.n)+'</b></span><span class="gp">'+cur+'</span></div><div class="gd">'+esc(g.d)+'</div><div class="gb"><i style="width:'+Math.round(f*100)+'%"></i></div><div class="gr">Ödül +'+$$(w.c)+' · +'+fmt(w.rp)+' Ar-Ge</div>';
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
    const sc=C.sites[si];if(!sc)continue;const r=sc.heatR||0;let tg=20+CITY(S.sites[si].city).tb+10*Math.min(r,1)+(r>1?40*(r-1):0);tg=Math.min(tg,80);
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
    const ok=Object.keys(EVD).filter(k=>EVD[k].min<=idx&&!(EVD[k].bad&&S.t<240)&&!evA(k)&&evW(k)>0);
    const tot=ok.reduce((s,k)=>s+EVD[k].w*evW(k),0);let x=Math.random()*tot,ch=ok[0];
    for(const k of ok){x-=EVD[k].w*evW(k);if(x<=0){ch=k;break;}}
    if(ch)startEv(ch);
  }
  S.nextBubble-=dt;if(S.nextBubble<=0){S.nextBubble=rnd(55,110);bubble();}
  let failed=0,lastB=null;
  for(const st of S.sites){
    const pf=0.0005*dt*(1+Math.max(0,st.temp-36)*0.4)*Math.pow(0.93,nS('tech'))*(S.t<S.bf.maint?0.2:1)*(C.oc?3:1)*(1-0.15*nb('tier'));
    for(const r of st.racks){if(r&&!r.br&&Math.random()<pf*mm(r.k,r.m).f*uw(r.u)){breakRack(r);failed++;lastB=r;}}
  }
  if(failed){toast(failed>1?failed+' rack arızalandı. Dokunarak onar.':'Rack arızalandı: '+partOf(lastB).n+' ('+$$(partCost(lastB))+'). Dokunarak onar.','bad');}
  if(nS('tech')&&C.broken){S.techAcc+=dt*nS('tech')/6;while(S.techAcc>=1){S.techAcc-=1;let fixed=false;for(const st of S.sites){const b=st.racks.findIndex(r=>r&&r.br);if(b>=0){if(repair(b,st)!==false)fixed=true;break;}}if(!fixed){S.techAcc=0;break;}}}
  else S.techAcc=0;
  acc.m+=dt;acc.s+=dt;acc.a+=dt;acc.c+=dt;acc.h+=dt;
  if(acc.h>=2){acc.h=0;HIST.net.push(C.net);HIST.load.push(Math.max(...C.sites.map(s=>s.supply>0?s.load/s.supply:0)));HIST.temp.push(Math.max(...C.sites.map(s=>s.temp)));for(const k in HIST)if(HIST[k].length>90)HIST[k].shift();}
  if(acc.m>=5){acc.m=0;S.cp=clamp(S.cp*Math.exp(rnd(-0.12,0.12)+(1-S.cp)*0.05),0.3,4);}
  if(acc.s>=20){acc.s=0;S.ep=clamp(S.ep*Math.exp(rnd(-0.06,0.06)+(1-S.ep)*0.08),0.7,1.6);}
  if(acc.a>=1){
    acc.a=0;
    if(S.r.auto1&&(S.auto.upg||S.auto.add))autoUp();
    if(S.r.auto2&&S.auto.sign)autoSign();
    if(++acc.z>=30){acc.z=0;updSeason();}
    if(S.dq.day!==today())genQuests();
  }
  if(acc.c>=2){acc.c=0;checkAch();goalCheck();}
}
const acc={m:0,s:0,a:0,c:0,h:0,z:0};
function headOK(cu,dk,db){return cu&&cu.supply-cu.load>=dk*cu.pue&&(cu.kw+dk)/Math.max(1e-9,cu.cool)<=0.95&&cu.nc-cu.nd>=db;}
/* bir hizmet türü için en ucuz kapasite artışını (yükseltme / cihaz ekleme) bulur ve uygular; harcananı döndürür */
function growType(k,budget,n){
  n=Math.max(1,n|0);const T=TYPES[k];let best=null;const blocked=[];
  for(let si=0;si<S.sites.length;si++){
    const st=S.sites[si],cu=C.sites[si];if(!cu)continue;
    if(cu.q<0.97&&cu.nd>0){if(!blocked.includes(si))blocked.push(si);continue;}
    if(S.auto.upg)for(let i=0;i<st.racks.length;i++){const r=st.racks[i];if(!r||r.k!==k||r.br||r.l>=MAXLV)continue;
      const p=upPlan(r,String(n));if(!p.cnt||p.cost>budget)continue;
      const g=rOut(r.k,p.l,r.m,r.u)-rOut(r.k,r.l,r.m,r.u);if(g<=0)continue;
      const dk=rKW(r.k,p.l,r.m,r.u)-rKW(r.k,r.l,r.m,r.u,r.c&&r.c[3]),db=rBW(r.k,p.l,r.m,r.u)-rBW(r.k,r.l,r.m,r.u);
      if(!headOK(cu,dk,db)){if(!blocked.includes(si))blocked.push(si);continue;}
      const ratio=p.cost/g;if(!best||ratio<best.ratio)best={ratio,a:'up',si,i,c:p.cost,n:p.cnt};}
    if(S.auto.add&&unlocked(k)&&mm(k).r<=rankIdx()){
      const u=devU(k),c0=devCost(k,undefined,u),g0=rOut(k,1,undefined,u);
      if(g0>0&&!headOK(cu,rKW(k,1,undefined,u),rBW(k,1,undefined,u))){if(!blocked.includes(si))blocked.push(si);}
      else if(g0>0){
        let tile=-1,ex=0,how='',cap=0;
        for(let t=0;t<NT&&tile<0;t++)if(st.cab[t]){const f=st.cab[t].u-cabUsed(st,t);if(f>=u){tile=t;cap=Math.floor(f/u);}}
        if(tile<0){
          let bc=Infinity;
          for(let t=0;t<NT;t++){const cb=st.cab[t];if(!cb)continue;const nx=CABS.find(x=>x.u>cb.u&&x.r<=rankIdx());if(!nx||nx.u-cabUsed(st,t)<u)continue;
            const uc=Math.max(0,Math.ceil(nx.c*C.hw)-Math.floor(cb.inv*0.5));const sc=uc+(st.racks.some(r=>r&&r.t===t&&r.k===k)?0:1e-6*uc+1e-9);
            if(sc<bc){bc=sc;tile=t;ex=uc;how='grow';cap=Math.floor((nx.u-cabUsed(st,t))/u);}}
        }
        if(tile<0){
          const [hc,hr]=HALLS[(PS.has('hall')?st.b:S.b).hall|0];const cd=CABS.filter(x=>x.r<=rankIdx()&&x.u>=u).sort((a,b)=>a.u-b.u)[0];
          if(cd){let ix=-1;for(let y=0;y<hr&&ix<0;y++)for(let x=0;x<hc;x++){if(!st.cab[y*MAXC+x]){ix=y*MAXC+x;break;}}
            if(ix>=0){tile=ix;ex=Math.ceil(cd.c*C.hw);how='new';cap=Math.floor(cd.u/u);}}
        }
        if(tile>=0){
          let q=Math.min(n,cap);q=Math.min(q,Math.floor((budget-ex)/c0));
          while(q>1&&!headOK(cu,rKW(k,1,undefined,u)*q,rBW(k,1,undefined,u)*q))q--;
          if(q>=1){const ratio=(c0*q+ex)/(g0*q);if(!best||ratio<best.ratio)best={ratio,a:'add',si,tile,how,c:c0*q+ex,q,ex};}
        }
      }
    }
  }
  if(!best){
    if(n>1)return growType(k,budget,1);
    if(S.auto.infra!==false)for(const si of blocked){const pl=planPrep(k,si);if(pl.ok&&pl.cost>0&&pl.cost<=budget){const sp=prepInfra(k,si);if(sp)return sp;}}
    return 0;
  }
  const st=S.sites[best.si];const before=S.cash;
  if(best.a==='up'){const b4=st.racks[best.i].l;upgrade(best.i,best.n,st);if(st.racks[best.i].l<=b4)return 0;}
  else{
    if(best.how==='grow'){const cb=st.cab[best.tile];const nx=CABS.find(x=>x.u>cb.u&&x.r<=rankIdx());S.cash-=best.ex;cb.u=nx.u;cb.inv=Math.ceil(nx.c*C.hw);toast('Kabin otomatik büyüdü: '+nx.u+'U','good');}
    else if(best.how==='new'){const cd=CABS.filter(x=>x.r<=rankIdx()&&x.u>=devU(k)).sort((a,b)=>a.u-b.u)[0];const cc=Math.ceil(cd.c*C.hw);S.cash-=cc;st.cab[best.tile]={u:cd.u,inv:cc};toast('Otomatik kabin kuruldu: '+cd.u+'U','good');}
    const got=placeDev(best.tile,k,undefined,best.q,st);if(!got)return before-S.cash;
    if(got>0&&best.q>0)toast('Otomatik '+got+' cihaz eklendi: '+TYPES[k].n,'good');
  }
  calc();return Math.max(0,before-S.cash);
}
/* otomasyon rahatlık getirir ama bedeli vardır: otomatik harcamalara %15 yönetim ücreti biner */
const AUTOFEE=0.15;let AFEEACC=0,AFEET=0;
function autoUp(){
  if(!S.auto.upg&&!S.auto.add)return;
  QUIET=true;const c0=S.cash;
  try{autoUp0();}finally{QUIET=false;}
  if(S.cash<c0){const fee=Math.min(S.cash,(c0-S.cash)*AUTOFEE);S.cash-=fee;S.stats.autofee=(S.stats.autofee||0)+fee;AFEEACC+=fee;
    beep(600,0.06);beep(900,0.08);renderSel();}
  if(AFEEACC>0&&S.t-AFEET>90){toast('Otomasyon yönetim ücreti: -'+$$(AFEEACC)+' (elle yönetince ödemezsin)','warn');AFEEACC=0;AFEET=S.t;}
}
function autoUp0(){
  let budget=S.cash*0.4;const thr=Math.max(0.9,(C.orgF||0.5)+0.06);const act=new Set();
  for(let it=0;it<40&&budget>0;it++){
    let did=false;
    const ks=SVCS.filter(k=>{const sv=C.svc[k];if(!sv||!(sv.D>0))return false;return sv.load>thr||(act.has(k)&&sv.load>thr-0.03);})
      .sort((a,b)=>C.svc[b].load-C.svc[a].load);
    for(const k of ks){const ld=C.svc[k].load;const nn=ld>2?25:ld>1.5?12:ld>1.2?5:ld>1.05?2:1;const sp=growType(k,budget,nn);if(sp>=0&&C.svc[k]){act.add(k);if(sp>0){budget-=sp;did=true;}}}
    if(!did)break;
  }
  if(S.auto.upg&&budget>0&&!act.size){ // talep karşılanıyorsa kripto madencileri ucuzca büyüt
    for(let n=0;n<3;n++){let bi=-1,bs=Infinity,bsi=0;
      S.sites.forEach((st,si)=>{const cu=C.sites[si];st.racks.forEach((r,i)=>{if(!r||!TYPES[r.k].crypto||r.br||r.l>=MAXLV)return;const c=upCost(r.k,r.l,r.m,r.u);if(c>budget)return;
        const g=rOut(r.k,r.l+1,r.m,r.u)-rOut(r.k,r.l,r.m,r.u);if(g<=0||c/(g*C.G*0.7)>1800)return;
        if(!headOK(cu,rKW(r.k,r.l+1,r.m,r.u)-rKW(r.k,r.l,r.m,r.u,r.c&&r.c[3]),rBW(r.k,r.l+1,r.m,r.u)-rBW(r.k,r.l,r.m,r.u)))return;
        if(c/g<bs){bs=c/g;bi=i;bsi=si;}});});
      if(bi<0)break;const st=S.sites[bsi];const c=upCost(st.racks[bi].k,st.racks[bi].l,st.racks[bi].m,st.racks[bi].u);upgrade(bi,1,st);calc();budget-=c;}
  }
}
function autoSign(){
  let best=null;
  for(const o of S.offers){if(offerLock(o).length||S.cash<o.fee*3)continue;const sv=C.svc[o.k];if(sv&&sv.load>0.9)continue;if(!best||o.nd*o.mult>best.nd*best.mult)best=o;}
  if(best){const c0=S.cash;signOffer(best.id);const fee=Math.min(S.cash,(c0-S.cash)*AUTOFEE);S.cash-=fee;S.stats.autofee=(S.stats.autofee||0)+fee;AFEEACC+=fee;}
}

/* ===================== CANVAS ===================== */
const cv=$('#cv'),cx=cv.getContext('2d');
let L={tw:80,th:40,ox:0,oy:0,W:300,H:200,dpr:1,cols:4,rows:2,rh:80};
let layoutDirty=true;let TA=[];
const ISK=0.75,ZMUL=[1,1.7,3,4.6],SB=40;
const CAM={z:1,fx:0,fy:0,tz:1,tfx:0,tfy:0,lv:0,init:false,ang:0,tang:0,m:[ISK,-ISK,0.5*ISK,0.5*ISK]};
let BOXES=[],SELB=null;
/* gerçek oranlar: 48U kabin yaklaşık 2.2 m, genişlik 0.6 m; yükseklik U ile doğru orantılı (taban ve çatı payı dahil) */
const cabHz=u=>0.35+u*0.0707;
function cabCorners(c,r){const [fx0,fy0]=pos(c,r),hx=(L.tw-3)*0.4,hy=(L.tw-3)*0.3;return [P(fx0-hx,fy0-hy),P(fx0+hx,fy0-hy),P(fx0+hx,fy0+hy),P(fx0-hx,fy0+hy)];}
function cabBB(c,r,u){const q=cabCorners(c,r);const h=2*(L.tw-3)*0.4*ISK*CAM.z*cabHz(u);let a=1e9,b=-1e9,y0=1e9,y1=-1e9;for(const p of q){a=Math.min(a,p[0]);b=Math.max(b,p[0]);y0=Math.min(y0,p[1]);y1=Math.max(y1,p[1]);}return {minx:a,maxx:b,miny:y0-h,maxy:y1,dep:(q[0][1]+q[1][1]+q[2][1]+q[3][1])/4};}
function layout(){
  const W=cv.parentElement.clientWidth;if(!W)return false;
  const [cols,rows]=HALLS[nb('hall')];
  const ts=100,band=LAYER==='rack'?0:50;
  const Hv=W>=720?Math.max(440,Math.min(780,innerHeight-290)):Math.max(420,Math.min(560,Math.round(innerHeight*0.58)));
  const dpr=Math.min(2,window.devicePixelRatio||1);
  if(cv.width!==Math.round(W*dpr)||cv.height!==Math.round(Hv*dpr)){cv.width=Math.round(W*dpr);cv.height=Math.round(Hv*dpr);cv.style.height=Hv+'px';}
  const ox=ts*1.2,oy=band+ts*1.15+6,fw=ox+(cols-1)*ts+ts/2+ts*0.3,fh=oy+(rows-1)*ts+ts/2+6;
  const hz=2*(ts-3)*0.4*ISK*5.2;
  const z0=Math.min((W-24)/(ISK*(fw+fh)),(Hv-SB-24)/(0.5*ISK*(fw+fh)+hz*0.75));
  L={tw:ts,th:ts,rh:0,W,H:Hv,dpr,cols,rows,band,ox,oy,fw,fh,z0};layoutDirty=false;
  if(!CAM.init){CAM.init=true;CAM.z=z0;CAM.fx=fw/2;CAM.fy=fh/2;}
  camTarget(true);return true;
}
function camFocus(){
  const st=S.sites[S.cs];
  if(S.sel>=0&&st.cab[S.sel]){const c=S.sel%MAXC,r=Math.floor(S.sel/MAXC);return pos(c,r);}
  let n=0,sx=0,sy=0;for(let r=0;r<L.rows;r++)for(let c=0;c<L.cols;c++)if(st.cab[r*MAXC+c]){n++;const p=pos(c,r);sx+=p[0];sy+=p[1];}
  return n?[sx/n,sy/n]:[L.fw/2,L.fh/2];
}
function camTarget(keep){
  if(CAM.lv===0){CAM.tz=L.z0;CAM.tfx=L.fw/2;CAM.tfy=L.fh/2;}
  else{CAM.tz=L.z0*ZMUL[CAM.lv];if(!keep){const f=camFocus();CAM.tfx=f[0];CAM.tfy=f[1];}}
  if(!CAM.init)return;
}
function rotate(d){CAM.tang+=d*Math.PI/2;}
function setZoom(n,pan){
  n=clamp(n|0,0,3);CAM.lv=n;SPR.clear();camTarget(false);
  cv.style.touchAction=n>0?'none':'pan-y';
  const e=$('#zl');if(e)e.textContent=n?n+'/3':'Genel';
}
const camCY=z=>SB+(L.H-SB)/2+z*40;
function updMat(){const z=CAM.z,k=ISK,co=Math.cos(CAM.ang),si=Math.sin(CAM.ang);CAM.m=[z*k*(co-si),z*k*(-si-co),z*0.5*k*(co+si),z*0.5*k*(co-si)];}
const P=(x,y)=>{const m=CAM.m,dx=x-CAM.fx,dy=y-CAM.fy;return [L.W/2+m[0]*dx+m[1]*dy,camCY(CAM.z)+m[2]*dx+m[3]*dy];};
const invM=m=>{const d=m[0]*m[3]-m[1]*m[2]||1e-9;return [m[3]/d,-m[1]/d,-m[2]/d,m[0]/d];};
function unP(sx,sy){const q=invM(CAM.m),a=sx-L.W/2,b=sy-camCY(CAM.z);return [CAM.fx+q[0]*a+q[1]*b,CAM.fy+q[2]*a+q[3]*b];}
function setIso(){const m=CAM.m,d=L.dpr;cx.setTransform(d*m[0],d*m[2],d*m[1],d*m[3],d*(L.W/2-m[0]*CAM.fx-m[1]*CAM.fy),d*(camCY(CAM.z)-m[2]*CAM.fx-m[3]*CAM.fy));}
const setScr=()=>cx.setTransform(L.dpr,0,0,L.dpr,0,0);
function scrText(txt,x,y,font,col){const p=P(x,y);cx.save();setScr();cx.font=font;cx.textAlign='center';cx.textBaseline='middle';cx.fillStyle=col;cx.fillText(txt,p[0],p[1]);cx.restore();}
const pos=(c,r)=>[L.ox+c*L.tw,L.oy+r*L.th];
function hex(h){return [parseInt(h.slice(1,3),16),parseInt(h.slice(3,5),16),parseInt(h.slice(5,7),16)];}
function mixC(a,b,t){const A=hex(a),B=hex(b);return 'rgb('+A.map((v,i)=>Math.round(v+(B[i]-v)*t)).join(',')+')';}
const tcol={};
for(const k in TYPES){const c=TYPES[k].c;tcol[k]={top:mixC(c,'#2b3e55',0.55),left:mixC(c,'#18242f',0.78),right:mixC(c,'#101922',0.84)};}
function poly(pts,fill,stroke){cx.beginPath();cx.moveTo(pts[0][0],pts[0][1]);for(let i=1;i<pts.length;i++)cx.lineTo(pts[i][0],pts[i][1]);cx.closePath();if(fill){cx.fillStyle=fill;cx.fill();}if(stroke){cx.strokeStyle=stroke;cx.lineWidth=1;cx.stroke();}}
function rr(x,y,w,h,r){cx.beginPath();if(cx.roundRect)cx.roundRect(x,y,w,h,r);else cx.rect(x,y,w,h);}
function drawTile(c,r,heat,i,t){
  const [sx,sy]=pos(c,r);const s=L.tw-3;
  rr(sx-s/2,sy-s/2,s,s,5);cx.fillStyle=(c+r)%2?'#162333':'#1a2a3d';cx.fill();cx.strokeStyle='#26405c';cx.lineWidth=1/CAM.z*2;cx.stroke();
  if(heat>0){rr(sx-s/2,sy-s/2,s,s,5);cx.fillStyle='rgba(255,90,60,'+(heat*0.28).toFixed(3)+')';cx.fill();}
  if(!S.sites[S.cs].cab[i]){scrText(cabName(i),sx,sy+L.tw*0.3,'600 '+Math.max(9,Math.round(11*Math.sqrt(CAM.z/L.z0)))+'px IBM Plex Mono,monospace','rgba(140,170,200,.45)');scrText('+',sx,sy,'600 '+Math.max(14,Math.round(26*Math.sqrt(CAM.z/L.z0)))+'px Chakra Petch,sans-serif','rgba(120,150,180,'+(S.sel===i?0.95:0.4)+')');}
}
function slab(){
  const a=P(0,0),b=P(L.fw,0),c2=P(L.fw,L.fh),d2=P(0,L.fh),th=9*CAM.z/L.z0*0.9+4;
  cx.save();setScr();
  const q=(pts,f)=>{cx.beginPath();cx.moveTo(pts[0][0],pts[0][1]);for(let i=1;i<pts.length;i++)cx.lineTo(pts[i][0],pts[i][1]);cx.closePath();cx.fillStyle=f;cx.fill();};
  q([d2,c2,[c2[0],c2[1]+th],[d2[0],d2[1]+th]],'#0b1420');q([c2,b,[b[0],b[1]+th],[c2[0],c2[1]+th]],'#070d15');
  q([a,b,c2,d2],'#0e1a29');cx.restore();
}
/* cihaz türüne göre çizim: g=2D bağlam, kutu x,y,w,h, tür k, o={t,br,seed} */
function drawFan(g,x,y,r,ang,col){
  g.strokeStyle=col;g.lineWidth=Math.max(1,r*0.12);g.beginPath();g.arc(x,y,r,0,6.283);g.stroke();
  g.lineWidth=Math.max(1,r*0.22);for(let b=0;b<3;b++){const a=ang+b*2.094;g.beginPath();g.moveTo(x,y);g.lineTo(x+Math.cos(a)*r*0.82,y+Math.sin(a)*r*0.82);g.stroke();}
}
const ARTI=new Map();let ARTV=0;
function artImg(id){
  if(window.__NOIMG||!id)return null;let im=ARTI.get(id);
  if(!im){im=new Image();im.onload=()=>{im.ok=1;ARTV++;};im.onerror=()=>{im.bad=1;};im.src='assets/dev/'+id+'.svg';ARTI.set(id,im);}
  return im.ok?im:null;
}
function drawDev(g,x,y,w,h,k,o){
  const tc=TYPES[k].c,t=o.t||0,sd=o.seed||0,br=!!o.br;
  if(o.d&&h>=3){const im=artImg(o.d);if(im){
    g.drawImage(im,x,y,w,h);
    if(br){g.fillStyle='rgba(120,20,20,.45)';g.fillRect(x,y,w,h);g.strokeStyle='rgba(255,106,94,.7)';g.lineWidth=1;g.strokeRect(x+.5,y+.5,w-1,h-1);}
    else{g.strokeStyle=hexA(tc,0.5);g.lineWidth=1;g.strokeRect(x+.5,y+.5,w-1,h-1);}
    return;}}
  const box=(a,b,c2,d,r)=>{g.beginPath();if(g.roundRect)g.roundRect(a,b,c2,d,r);else g.rect(a,b,c2,d);};
  box(x,y,w,h,Math.min(3,h/3));g.fillStyle=br?'#3a1f22':'#1c2836';g.fill();
  g.lineWidth=1;g.strokeStyle=br?'rgba(255,106,94,.55)':hexA(tc,0.75);g.stroke();
  const on=(j)=>br?(Math.sin(t*9+sd+j)>0.2?1:0.15):0.45+0.55*Math.sin(t*(2+(j%3))+sd+j*1.7);
  const led=(a,b,r,j)=>{g.fillStyle=br?'rgba(255,90,80,'+on(j).toFixed(2)+')':hexA(tc,clamp(on(j),0.15,1));g.beginPath();g.arc(a,b,r,0,6.283);g.fill();};
  if(h<6){led(x+w*0.1,y+h/2,Math.max(0.9,h*0.28),0);if(w>20)led(x+w*0.2,y+h/2,Math.max(0.8,h*0.24),1);return;}
  const dark='rgba(6,12,20,.75)',spin=t*(br?0:3)+sd;
  switch(k){
    case 'host':{const n=4,bw=w*0.13,gp=w*0.03;for(let b=0;b<n;b++){box(x+w*0.07+b*(bw+gp),y+h*0.2,bw,h*0.6,1);g.fillStyle=dark;g.fill();}
      led(x+w*0.86,y+h*0.32,Math.max(1,h*0.1),0);led(x+w*0.86,y+h*0.68,Math.max(1,h*0.1),1);
      g.strokeStyle=hexA(tc,0.35);g.lineWidth=1;g.beginPath();g.moveTo(x+w*0.62,y+h*0.5);g.lineTo(x+w*0.78,y+h*0.5);g.stroke();break;}
    case 'vps':{g.strokeStyle=hexA(tc,0.55);g.lineWidth=Math.max(1,h*0.07);for(let v=0;v<5;v++){const yy=y+h*(0.2+v*0.15);g.beginPath();g.moveTo(x+w*0.08,yy);g.lineTo(x+w*0.66,yy);g.stroke();}
      for(let v=0;v<3;v++)led(x+w*(0.76+v*0.07),y+h*0.5,Math.max(1,h*0.09),v);
      g.fillStyle=hexA(tc,0.25);g.beginPath();g.arc(x+w*0.78,y+h*0.5,h*0.0,0,6.283);g.fill();break;}
    case 'mine':{const r=Math.min(h*0.38,w*0.18);drawFan(g,x+w*0.24,y+h/2,r,spin,hexA(tc,0.9));drawFan(g,x+w*0.5,y+h/2,r,-spin*1.1,hexA(tc,0.9));
      g.strokeStyle=hexA(tc,0.4);g.lineWidth=1;for(let v=0;v<4;v++){const xx=x+w*(0.72+v*0.06);g.beginPath();g.moveTo(xx,y+h*0.18);g.lineTo(xx,y+h*0.82);g.stroke();}break;}
    case 'store':{const cols=8,rows=h>=16?2:1,cw=(w*0.84)/cols,ch=(h*0.7)/rows;
      for(let rr2=0;rr2<rows;rr2++)for(let c2=0;c2<cols;c2++){box(x+w*0.08+c2*cw+1,y+h*0.15+rr2*ch+1,cw-2,ch-2,1);g.fillStyle=dark;g.fill();
        if(!br&&Math.sin(t*3+sd+c2*1.3+rr2*2.1)>0.35){g.fillStyle=hexA(tc,0.9);g.fillRect(x+w*0.08+c2*cw+cw*0.35,y+h*0.15+rr2*ch+ch*0.3,Math.max(1,cw*0.3),Math.max(1,ch*0.25));}}break;}
    case 'cdn':{g.strokeStyle=hexA(tc,0.85);g.lineWidth=Math.max(1,h*0.07);const r=Math.min(h*0.3,w*0.1);g.beginPath();g.arc(x+w*0.16,y+h*0.5,r,0,6.283);g.stroke();
      g.beginPath();g.ellipse(x+w*0.16,y+h*0.5,r*0.45,r,0,0,6.283);g.stroke();g.beginPath();g.moveTo(x+w*0.16-r,y+h*0.5);g.lineTo(x+w*0.16+r,y+h*0.5);g.stroke();
      for(let v=0;v<8;v++){box(x+w*0.36+v*w*0.075,y+h*0.38,w*0.05,h*0.24,1);g.fillStyle=dark;g.fill();if(!br&&on(v)>0.6){g.fillStyle=hexA(tc,0.9);g.fillRect(x+w*0.36+v*w*0.075+w*0.012,y+h*0.62,w*0.026,Math.max(1,h*0.08));}}break;}
    case 'gpu':{const r=Math.min(h*0.34,w*0.11);for(let v=0;v<3;v++)drawFan(g,x+w*(0.2+v*0.24),y+h/2,r,spin*(1+v*0.15),hexA(tc,0.9));
      g.fillStyle=br?'rgba(255,90,80,.5)':hexA(tc,0.3+0.2*Math.sin(t*2+sd));g.fillRect(x+w*0.88,y+h*0.15,Math.max(2,w*0.05),h*0.7);break;}
    case 'hpc':{const n=12,bw=(w*0.86)/n;for(let b=0;b<n;b++){box(x+w*0.07+b*bw+0.5,y+h*0.14,bw-1.2,h*0.72,1);g.fillStyle=b%2?'rgba(10,18,28,.85)':'rgba(24,36,52,.85)';g.fill();
      led(x+w*0.07+b*bw+bw/2,y+h*0.26,Math.max(0.8,bw*0.2),b);}break;}
    case 'qnt':{g.strokeStyle='rgba(255,214,120,.9)';g.lineWidth=Math.max(1,h*0.06);const cxq=x+w*0.5;
      for(let v=0;v<4;v++){const rw=w*(0.34-v*0.06),yy=y+h*(0.2+v*0.2);g.beginPath();g.ellipse(cxq,yy,rw,Math.max(1,h*0.07),0,0,6.283);g.stroke();}
      g.beginPath();g.moveTo(cxq,y+h*0.12);g.lineTo(cxq,y+h*0.85);g.stroke();
      g.fillStyle='rgba(180,220,255,'+(0.4+0.4*Math.sin(t*2+sd)).toFixed(2)+')';g.beginPath();g.arc(cxq,y+h*0.86,Math.max(1.2,h*0.07),0,6.283);g.fill();break;}
  }
}
const FWU=200;
function cabSprite(i,ag,st,sf,hz){
  const cab=ag.cab,FHU=Math.round(FWU*hz);const devs=ag.d.slice().sort((a,b)=>a-b);
  let hs=cab.u*7919|0;for(const di of devs){const rk=st.racks[di];hs=(Math.imul(hs,31)+di*7+TORDER.indexOf(rk.k)*13+rk.u*131+(rk.br?9973:0)+(rk.m|0)*17)|0;}
  const sig=hs+'|'+ARTV+'|'+sf+'|'+FHU;let sp=SPR.get(i);
  if(sp&&sp.sig===sig)return sp;
  if(!sp){sp={cv:document.createElement('canvas')};SPR.set(i,sp);}
  sp.sig=sig;sp.FHU=FHU;const c2=sp.cv;c2.width=Math.ceil(FWU*sf);c2.height=Math.ceil(FHU*sf);const g=c2.getContext('2d');g.setTransform(sf,0,0,sf,0,0);
  const grd=g.createLinearGradient(0,0,FWU,0);grd.addColorStop(0,'#252d37');grd.addColorStop(.5,'#323b47');grd.addColorStop(1,'#222a33');
  g.fillStyle=grd;g.fillRect(0,0,FWU,FHU);g.strokeStyle='#0a0e13';g.lineWidth=2;g.strokeRect(1,1,FWU-2,FHU-2);
  const ix=18,iw=FWU-36,iy=12,ih=FHU-34,pxU=ih/cab.u;
  g.fillStyle='#04070b';g.fillRect(ix,iy,iw,ih);
  g.fillStyle='#46515e';g.fillRect(8,iy,10,ih);g.fillRect(FWU-18,iy,10,ih);
  if(pxU>=5){g.fillStyle='#0b1015';for(let u=0;u<cab.u;u++){const yy=iy+ih-(u+0.5)*pxU;g.fillRect(11,yy-1.2,4,2.4);g.fillRect(FWU-15,yy-1.2,4,2.4);}}
  if(pxU>=7){g.strokeStyle='rgba(120,150,180,.10)';g.lineWidth=0.6;for(let u=1;u<cab.u;u++){const yy=iy+ih-u*pxU;g.beginPath();g.moveTo(ix,yy);g.lineTo(ix+iw,yy);g.stroke();}}
  g.fillStyle='#0f151c';g.fillRect(0,FHU-20,FWU,20);g.fillStyle='#1b232d';for(let v=0;v<14;v++)g.fillRect(14+v*12,FHU-14,8,3);
  g.fillStyle=ag.k?hexA(TYPES[ag.k].c,0.8):'#3a4d63';g.fillRect(0,0,FWU,3);g.fillStyle='#cfe0f1';g.font='700 9px IBM Plex Mono,monospace';g.textAlign='center';g.textBaseline='middle';g.fillText(cabName(i),FWU/2,7.5);
  let upx=0;for(const di of devs){const rk=st.racks[di];const dh=Math.max(1.4,rk.u*pxU-0.8);const yy=iy+ih-(upx+rk.u)*pxU+0.4;upx+=rk.u;
    drawDev(g,ix,yy,iw,dh,rk.k,{t:0.7,br:rk.br,seed:di*1.7,d:mm(rk.k,rk.m).d});}
  sp.ix=ix;sp.iw=iw;sp.iy=iy;sp.ih=ih;sp.pxU=pxU;sp.devs=devs;
  return sp;
}
function drawCab(c,r,i,ag,t,heat){
  const st=S.sites[S.cs];const cab=ag.cab;const allBr=ag.n>0&&ag.br===ag.n;const hs=(L.tw-3)*0.4;
  const q=cabCorners(c,r); // 0 KB,1 KD,2 GD,3 GB (fiziksel; ön yüz = 2-3 kenarı)
  let ti=0,bi=0,li=0,ri=0;for(let j=1;j<4;j++){if(q[j][1]<q[ti][1])ti=j;if(q[j][1]>q[bi][1])bi=j;if(q[j][0]<q[li][0])li=j;if(q[j][0]>q[ri][0])ri=j;}
  const Np=q[ti],Sp=q[bi],Wp=q[li],Ep=q[ri];
  const fwS=2*hs*ISK*CAM.z;const hz=cabHz(cab.u);const h=fwS*hz;
  const bb=cabBB(c,r,cab.u);
  if(bb.maxx<-20||bb.minx>L.W+20||bb.maxy+20<0||bb.miny>L.H)return;
  const up=p=>[p[0],p[1]-h];
  const poly2=(pts,f,sk,lw)=>{cx.beginPath();cx.moveTo(pts[0][0],pts[0][1]);for(let k=1;k<pts.length;k++)cx.lineTo(pts[k][0],pts[k][1]);cx.closePath();if(f){cx.fillStyle=f;cx.fill();}if(sk){cx.lineWidth=lw||1;cx.strokeStyle=sk;cx.stroke();}};
  const pairIs=(x,y,a,b)=>(x===a&&y===b)||(x===b&&y===a);
  const faceKind=(x,y)=>pairIs(x,y,2,3)?'f':pairIs(x,y,0,1)?'b':'s';
  const kL=faceKind(li,bi),kR=faceKind(bi,ri);
  cx.save();setScr();
  poly2([Wp,Sp,[Ep[0]+fwS*0.12,Ep[1]+fwS*0.08],[Np[0]+fwS*0.12,Np[1]+fwS*0.08]],'rgba(0,0,0,.35)');
  const tcol2=ag.k?TYPES[ag.k].c:'#4a6078';
  const plain=(A,B,kind)=>{poly2([A,B,up(B),up(A)],kind==='b'?'#0d131a':'#10171f','#0a0e13',1);
    cx.strokeStyle=kind==='b'?'rgba(120,150,180,.16)':'rgba(120,150,180,.12)';cx.lineWidth=1;
    if(kind==='b'){const nv=10;for(let v=1;v<nv;v++){const f=v/nv;cx.beginPath();cx.moveTo(A[0]+(B[0]-A[0])*f,A[1]+(B[1]-A[1])*f-h*0.04);cx.lineTo(A[0]+(B[0]-A[0])*f,A[1]+(B[1]-A[1])*f-h*0.96);cx.stroke();}
      cx.fillStyle='#1d2630';const mx=A[0]+(B[0]-A[0])*0.5,my=A[1]+(B[1]-A[1])*0.5;cx.fillRect(mx-fwS*0.05,my-h*0.9,fwS*0.1,h*0.8);}
    else{const nv=Math.max(3,Math.round(cab.u/3));for(let v=1;v<nv;v++){const f=v/nv;cx.beginPath();cx.moveTo(A[0]+(B[0]-A[0])*0.12,A[1]+(B[1]-A[1])*0.12-h*f);cx.lineTo(A[0]+(B[0]-A[0])*0.88,A[1]+(B[1]-A[1])*0.88-h*f);cx.stroke();}}};
  const front=(A,B)=>{
    if(window.__NOIMG){poly2([A,B,up(B),up(A)],'#222b35','#0a0e13',1);return;}
    const tzS=CAM.tz*ISK*2*hs/FWU*L.dpr;const sf=Math.max(0.5,Math.min(Math.round(tzS*4)/4,1500/(FWU*hz),8));
    const sp=cabSprite(i,ag,st,sf,hz);const FHU=sp.FHU;
    cx.save();cx.setTransform(L.dpr*(B[0]-A[0])/FWU,L.dpr*(B[1]-A[1])/FWU,0,L.dpr*h/FHU,L.dpr*A[0],L.dpr*(A[1]-h));
    cx.drawImage(sp.cv,0,0,FWU,FHU);const now=performance.now();
    if(CAM.lv>=1&&fwS>90&&window.ART&&!allBr){let upx=0;for(const di of sp.devs){const rk=st.racks[di];const Aa=window.ART[mm(rk.k,rk.m).d];const dh=rk.u*sp.pxU;const yTop=sp.iy+sp.ih-(upx+rk.u)*sp.pxU;upx+=rk.u;if(!Aa||rk.br||dh<8)continue;
      for(let j=0;j<Aa.leds.length;j++){const e=Aa.leds[j];if(Math.sin(t*(2+(j%4))+di*1.3+j*2.1)<-0.25)continue;cx.fillStyle=e[2];cx.globalAlpha=0.9;cx.beginPath();cx.arc(sp.ix+e[0]*sp.iw,yTop+e[1]*dh,Math.max(1,Math.min(2.6,dh*0.045)),0,6.283);cx.fill();}}cx.globalAlpha=1;}
    if(FLASHT>now){let upx=0;for(const di of sp.devs){const rk=st.racks[di];const yTop=sp.iy+sp.ih-(upx+rk.u)*sp.pxU;upx+=rk.u;if(rk.fl){const e=1-(now-rk.fl)/900;if(e>0){cx.fillStyle='rgba(255,255,255,'+(e*0.5).toFixed(2)+')';cx.fillRect(sp.ix,yTop,sp.iw,rk.u*sp.pxU);}}}}
    const sh=S.temp>34?clamp((S.temp-34)/16,0,0.5):0;if(sh>0){cx.fillStyle='rgba(255,70,40,'+sh.toFixed(2)+')';cx.fillRect(0,0,FWU,FHU);}
    if(C.oc){cx.fillStyle='rgba(85,214,230,'+(0.14+0.08*Math.sin(t*8)).toFixed(2)+')';cx.fillRect(0,0,FWU,FHU);}
    cx.restore();
    if(FLASHT>now){let upx=0;for(const di of sp.devs){const rk=st.racks[di];upx+=rk.u;if(rk.fl&&rk.fd){const e=1-(now-rk.fl)/900;if(e>0){const f=(sp.iy+sp.ih-(upx-rk.u/2)*sp.pxU)/FHU;cx.fillStyle='rgba(255,210,100,'+e.toFixed(2)+')';cx.font='800 '+Math.max(11,fwS*0.13)+'px Chakra Petch,sans-serif';cx.textAlign='center';cx.textBaseline='middle';cx.fillText('+'+rk.fd,(A[0]+B[0])/2,(A[1]+B[1])/2-h*(1-f)-(1-e)*fwS*0.3);}}}}
    poly2([A,B,up(B),up(A)],null,'#0a0e13',1.2);
  };
  if(kL==='f')front(Wp,Sp);else plain(Wp,Sp,kL);
  if(kR==='f')front(Sp,Ep);else plain(Sp,Ep,kR);
  poly2([up(Np),up(Ep),up(Sp),up(Wp)],mixC('#2a3a4c',tcol2,0.18),'#0a0e13',1);
  cx.strokeStyle=hexA(tcol2,0.5);cx.lineWidth=2;cx.beginPath();cx.moveTo(up(Wp)[0],up(Wp)[1]);cx.lineTo(up(Sp)[0],up(Sp)[1]);cx.lineTo(up(Ep)[0],up(Ep)[1]);cx.stroke();
  if(S.sel===i){poly2([Wp,Sp,Ep,up(Ep),up(Np),up(Wp)],null,'#ffb84a',Math.max(2,CAM.z/L.z0*1.6));poly2([Wp,Sp,Ep,Np],null,'#ffb84a',2);}
  BOXES.push({i,p:[Wp,Sp,Ep,up(Ep),up(Np),up(Wp)]});
  const fs=Math.max(9,Math.min(15,Math.round(fwS*0.2)));cx.font='700 '+fs+'px IBM Plex Mono,monospace';cx.textAlign='center';cx.textBaseline='middle';
  const txt=ag.used+'/'+cab.u+'U',pw=cx.measureText(txt).width+8,px=Sp[0],py=Sp[1]+fs*1.3,ph2=fs*1.35;
  const full=ag.used>=cab.u;rr(px-pw/2,py-ph2/2,pw,ph2,4);cx.fillStyle='rgba(8,14,22,.92)';cx.fill();cx.lineWidth=1.3;cx.strokeStyle=full?'#ffb84a':ag.n?'#4a90d9':'#4a6078';cx.stroke();
  cx.fillStyle=full?'#ffb84a':'#dce7f3';cx.fillText(txt,px,py+1);
  if(ag.br){cx.fillStyle='#ff6a5e';cx.font='800 '+Math.max(14,Math.round(fwS*0.4))+'px Chakra Petch,sans-serif';cx.fillText(allBr?'!':'!'+ag.br,(Np[0]+Sp[0])/2,up(Np)[1]-fwS*0.15);}
  const fe=S.ev.find(e=>e.k==='fire'&&e.ix===i&&e.sid===S.cs);
  if(fe){const fcx=(Np[0]+Sp[0])/2,fcy=(Np[1]+Sp[1])/2-h*0.5;cx.fillStyle='rgba(255,'+Math.round(120+80*Math.sin(t*12))+',30,.85)';cx.beginPath();cx.arc(fcx,fcy,fwS*0.45+Math.sin(t*14)*2,0,6.283);cx.fill();}
  cx.restore();
}
const SPR=new Map();let FLASHT=0;
const DIMG={};
function devImg(k){
  if(DIMG[k]!==undefined)return DIMG[k];
  let u='';
  try{
    if(!window.__NOIMG){const c2=document.createElement('canvas');c2.width=240;c2.height=84;const g=c2.getContext('2d');g.scale(2,2);
      g.fillStyle='#0f1824';g.fillRect(0,0,120,42);drawDev(g,4,5,112,32,k,{t:0.7,seed:1});u=c2.toDataURL('image/png');}
  }catch(e){u='';}
  return DIMG[k]=u;
}
const HXA=new Map();
function hexA(h,a){const key=h+Math.round(a*50);let v=HXA.get(key);if(v===undefined){const A=hex(h);v='rgba('+A[0]+','+A[1]+','+A[2]+','+(Math.round(a*50)/50).toFixed(2)+')';HXA.set(key,v);}return v;}
/* ===================== SALON ÖĞELERİ: duvar, koridor, sensör, yangın, ekipman, kablo ===================== */
const VW=[['wall','Duvar'],['aisle','Koridor'],['sens','Sensör'],['fire','Yangın'],['eq','Ekipman'],['cable','Kablo']];
const vwOn=k=>!S.vw||S.vw[k]!==0;
const FU=()=>CAM.z*ISK*(L.tw-3)*0.8; // kabin ön yüz genişliğinin ekrandaki piksel karşılığı = 1 birim yükseklik
const lerp2=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];
function fcorners(){return [P(0,0),P(L.fw,0),P(L.fw,L.fh),P(0,L.fh)];}
function backWalls(){
  const q=fcorners();let ti=0;for(let j=1;j<4;j++)if(q[j][1]<q[ti][1])ti=j;
  return [[q[ti],q[(ti+1)%4]],[q[ti],q[(ti+3)%4]]];
}
function wallPoly(A,B,h,fill){cx.beginPath();cx.moveTo(A[0],A[1]);cx.lineTo(B[0],B[1]);cx.lineTo(B[0],B[1]-h);cx.lineTo(A[0],A[1]-h);cx.closePath();cx.fillStyle=fill;cx.fill();}
function drawWalls(t){
  const u=FU(),H=4.3*u;const w=backWalls();
  cx.save();setScr();
  w.forEach(([A,B],wi)=>{
    wallPoly(A,B,H,'rgba(38,56,78,.62)');
    // pencereler
    const len=Math.hypot(B[0]-A[0],B[1]-A[1]);const n=Math.max(2,Math.round(len/(u*2.6)));
    for(let k=0;k<n;k++){const t0=(k+0.18)/n,t1=(k+0.82)/n;const a=lerp2(A,B,t0),b=lerp2(A,B,t1);
      cx.beginPath();cx.moveTo(a[0],a[1]-H*0.58);cx.lineTo(b[0],b[1]-H*0.58);cx.lineTo(b[0],b[1]-H*0.84);cx.lineTo(a[0],a[1]-H*0.84);cx.closePath();cx.fillStyle='rgba(120,170,220,.16)';cx.fill();cx.strokeStyle='rgba(150,190,230,.35)';cx.lineWidth=1;cx.stroke();}
    // kapı: ilk duvarda
    if(wi===0){const a=lerp2(A,B,0.62),b=lerp2(A,B,0.62+Math.min(0.2,u*1.3/len));
      cx.beginPath();cx.moveTo(a[0],a[1]);cx.lineTo(b[0],b[1]);cx.lineTo(b[0],b[1]-u*2.3);cx.lineTo(a[0],a[1]-u*2.3);cx.closePath();cx.fillStyle='#0b1219';cx.fill();cx.strokeStyle='#5fd69a';cx.lineWidth=1.5;cx.stroke();
      const m=lerp2(a,b,0.5);cx.fillStyle='#5fd69a';cx.font='700 '+Math.max(8,Math.round(u*0.34))+'px IBM Plex Mono,monospace';cx.textAlign='center';cx.textBaseline='middle';cx.fillText('ÇIKIŞ',m[0],m[1]-u*2.55);
      if(S.r&&secLvSafe()>=1){cx.fillStyle='#ffb84a';cx.beginPath();cx.arc(b[0]-u*0.12,b[1]-u*1.1,Math.max(2,u*0.07),0,6.283);cx.fill();}}
    else{const m=lerp2(A,B,0.5);cx.fillStyle='rgba(190,215,240,.75)';cx.font='800 '+Math.max(10,Math.round(u*0.36))+'px Chakra Petch,sans-serif';cx.textAlign='center';cx.textBaseline='middle';
      const st=S.sites[S.cs];cx.fillText(cabLoc(0,st).split('-')[0]+' · '+(st.n||''),m[0],m[1]-H*0.2);}
    cx.strokeStyle='rgba(160,190,225,.55)';cx.lineWidth=Math.max(1.5,u*0.05);cx.beginPath();cx.moveTo(A[0],A[1]-H);cx.lineTo(B[0],B[1]-H);cx.stroke();
    // yangın söndürücü kutuları
    if(vwOn('fire')){for(const f of [0.2,0.88]){const p=lerp2(A,B,f);cx.fillStyle='#d94a3e';cx.fillRect(p[0]-u*0.12,p[1]-u*1.0,u*0.24,u*0.5);cx.fillStyle='#fff';cx.fillRect(p[0]-u*0.04,p[1]-u*0.95,u*0.08,u*0.12);}}
  });
  cx.restore();
}
const secLvSafe=()=>{try{return secLv();}catch(e){return 0;}};
// zemin üstü koridor boyaması (floor uzayında)
function drawAisles(t){
  const ts=L.tw,hy=(ts-3)*0.3;
  cx.save();
  for(let r=0;r<L.rows;r++){
    const cy=L.oy+r*ts,y0=cy+hy,y1=r<L.rows-1?cy+ts-hy:cy+ts*0.5;const mid=(y0+y1)/2;
    const x0=L.ox-ts*0.5,x1=L.ox+(L.cols-0.5)*ts;
    cx.fillStyle='rgba(80,170,255,.13)';cx.fillRect(x0,y0,x1-x0,(mid-y0));
    if(r<L.rows-1){cx.fillStyle='rgba(255,140,70,.12)';cx.fillRect(x0,mid,x1-x0,y1-mid);}
    cx.strokeStyle='rgba(120,190,255,.35)';cx.lineWidth=1.4/CAM.z*2;cx.setLineDash([10,8]);cx.beginPath();cx.moveTo(x0,y0+3);cx.lineTo(x1,y0+3);cx.stroke();
    if(r<L.rows-1){cx.strokeStyle='rgba(255,150,80,.35)';cx.beginPath();cx.moveTo(x0,y1-3);cx.lineTo(x1,y1-3);cx.stroke();}
    cx.setLineDash([]);
  }
  cx.restore();
  const lab=Math.max(9,Math.round(11*Math.sqrt(CAM.z/L.z0)));
  for(let r=0;r<L.rows;r++){const cy=L.oy+r*ts;scrText('SOĞUK KORİDOR',L.ox+(L.cols-1)*ts*0.5,cy+hy+(ts-2*hy)*0.25,'700 '+lab+'px IBM Plex Mono,monospace','rgba(140,200,255,.75)');
    if(r<L.rows-1)scrText('SICAK KORİDOR',L.ox+(L.cols-1)*ts*0.5,cy+hy+(ts-2*hy)*0.75,'700 '+lab+'px IBM Plex Mono,monospace','rgba(255,170,110,.7)');}
}
// 3B kutu: floor dikdörtgeni (merkez, w, d) ve yükseklik (FU biriminde)
function box3(cxf,cyf,w,d,hu,cols,label,spin){
  const hx=w/2,hy=d/2;const q=[P(cxf-hx,cyf-hy),P(cxf+hx,cyf-hy),P(cxf+hx,cyf+hy),P(cxf-hx,cyf+hy)];
  let ti=0,bi=0,li=0,ri=0;for(let j=1;j<4;j++){if(q[j][1]<q[ti][1])ti=j;if(q[j][1]>q[bi][1])bi=j;if(q[j][0]<q[li][0])li=j;if(q[j][0]>q[ri][0])ri=j;}
  const h=hu*FU(),up=p=>[p[0],p[1]-h];const N=q[ti],S_=q[bi],W_=q[li],E_=q[ri];
  const bb={minx:W_[0],maxx:E_[0],miny:N[1]-h,maxy:S_[1]};if(bb.maxx<-20||bb.minx>L.W+20||bb.maxy<0||bb.miny>L.H)return;
  const pl=(pts,f,sk)=>{cx.beginPath();cx.moveTo(pts[0][0],pts[0][1]);for(let k=1;k<pts.length;k++)cx.lineTo(pts[k][0],pts[k][1]);cx.closePath();cx.fillStyle=f;cx.fill();if(sk){cx.strokeStyle=sk;cx.lineWidth=1;cx.stroke();}};
  pl([W_,S_,up(S_),up(W_)],cols[0],'#0a0e13');pl([S_,E_,up(E_),up(S_)],cols[1],'#0a0e13');pl([up(N),up(E_),up(S_),up(W_)],cols[2],'#0a0e13');
  if(spin){const c=[(W_[0]+E_[0])/2,(N[1]+S_[1])/2-h];const r=Math.max(3,Math.min((E_[0]-W_[0])*0.22,u0()*0.45));cx.fillStyle='#05080b';cx.beginPath();cx.ellipse(c[0],c[1],r*1.5,r*0.75,0,0,6.283);cx.fill();
    cx.strokeStyle=cols[3]||'#4aa3ff';cx.lineWidth=1.2;cx.beginPath();cx.ellipse(c[0],c[1],r*1.5,r*0.75,0,0,6.283);cx.stroke();
    const a=(performance.now()/180)%6.283;for(let k=0;k<3;k++){const an=a+k*2.094;cx.beginPath();cx.moveTo(c[0],c[1]);cx.lineTo(c[0]+Math.cos(an)*r*1.4,c[1]+Math.sin(an)*r*0.7);cx.stroke();}}
  if(label&&FU()>34){const m=lerp2(W_,S_,0.5);cx.fillStyle='rgba(230,240,250,.85)';cx.font='700 '+Math.max(8,Math.round(FU()*0.3))+'px IBM Plex Mono,monospace';cx.textAlign='center';cx.textBaseline='middle';cx.fillText(label,m[0],m[1]-h*0.5);}
}
const u0=FU;
const EQK=[ // [bina anahtarı, etiket, yükseklik, renkler(sol,sağ,üst,fan), fan]
 ['trafo','TRAFO',1.5,['#6b5a1c','#4a3d12','#8a7428'],0],['tm','TM',2.0,['#6b5a1c','#4a3d12','#8a7428'],0],['yg','YG',2.4,['#7a6420','#54440f','#9a8030'],0],['smr','SMR',3.2,['#5a6a7a','#3a4856','#7a8a9a'],0],
 ['ups','UPS',2.2,['#2f5a45','#1f3f30','#3f7a5c'],0],['gen','JEN',1.7,['#8a4a1e','#5e3010','#aa6a34'],0],
 ['crac','CRAC',2.0,['#244a73','#183450','#386aa0','#4aa3ff'],1],['inrow','IN-ROW',2.5,['#244a73','#183450','#386aa0','#4aa3ff'],1],['chill','CHILLER',2.6,['#2a5a8a','#1a3c5e','#4482b8','#6cc8ff'],1],['liq','CDU',2.2,['#2a6a7a','#1a4a56','#46909f','#6cd8e8'],1],['imm','TANK',1.6,['#1a4a66','#102f44','#2a6a90'],0]
];
function equipUnits(st){
  const out=[];for(const e of EQK){const n=(PS.has(e[0])?st.b:S.b)[e[0]]|0;if(!n)continue;const k=Math.min(4,1+Math.floor(Math.log2(n)));for(let i=0;i<k;i++)out.push(e);}
  return out;
}
function equipItems(st){
  const ts=L.tw,list=equipUnits(st),items=[];const w=ts*0.46,d=ts*0.5;let k=0;
  const slotsL=Math.max(1,Math.floor((L.fh-ts*0.55)/(ts*0.58)));
  for(const e of list){
    let x,y;if(k<slotsL){x=ts*0.36;y=ts*0.5+k*ts*0.58+L.band*0.0;}else{const j=k-slotsL;x=ts*1.1+j*ts*0.58;y=ts*0.32;}
    if(x>L.fw||y>L.fh){k++;continue;}
    items.push({dep:CAM.m[2]*(x-CAM.fx)+CAM.m[3]*(y-CAM.fy),fn:()=>{cx.save();setScr();box3(x,y,w,d,e[2],e[3],e[1],e[4]);cx.restore();}});k++;
  }
  return items;
}
// kabin üstü sensörleri (kabin çizildikten sonra çağrılır)
function sensorDot(c,r,ag){
  const q=cabCorners(c,r);let bi=0,li=0,ri=0;for(let j=1;j<4;j++){if(q[j][1]>q[bi][1])bi=j;if(q[j][0]<q[li][0])li=j;if(q[j][0]>q[ri][0])ri=j;}
  const h=2*(L.tw-3)*0.4*ISK*CAM.z*cabHz(ag.cab.u);const W_=q[li],S_=q[bi];const p=lerp2(W_,S_,0.85);const tt=S.temp+Math.min(16,ag.kw/Math.max(1,ag.cab.u*0.4)*5);
  const col=tt>45?'#ff5a4a':tt>35?'#ffb84a':tt>28?'#e6d35a':'#5fd69a';
  cx.save();setScr();const rr0=Math.min(9,Math.max(2.5,FU()*0.05));cx.fillStyle=col;cx.globalAlpha=0.95;cx.beginPath();cx.arc(p[0],p[1]-h+rr0*2.2,rr0,0,6.283);cx.fill();
  cx.globalAlpha=0.35;cx.beginPath();cx.arc(p[0],p[1]-h+rr0*2.2,rr0*1.9,0,6.283);cx.fill();cx.globalAlpha=1;
  if(CAM.lv>=1&&FU()>40){cx.font='700 '+Math.min(15,Math.max(9,Math.round(FU()*0.1)))+'px IBM Plex Mono,monospace';cx.textAlign='left';cx.textBaseline='middle';cx.fillStyle='#e8f1fa';cx.fillText(tt.toFixed(1)+'°C',p[0]+rr0*2.2,p[1]-h+rr0*2.2);}
  cx.restore();
}
// tavan seviyesi: kablo tavaları, sprinkler/gaz, duman dedektörleri, koridor kapatma
function drawOverhead(t){
  const st=S.sites[S.cs],ts=L.tw,u=FU();const hCable=3.95*u,hPipe=4.35*u;
  const X0=L.ox-ts*0.5,X1=L.ox+(L.cols-0.5)*ts;
  const pt=(x,y,hh)=>{const p=P(x,y);return [p[0],p[1]-hh];};
  cx.save();setScr();
  if(vwOn('cable')){
    for(let r=0;r<L.rows;r++){const y=L.oy+r*ts;const a=pt(X0,y,hCable),b=pt(X1,y,hCable);const wv=u*0.45;
      cx.strokeStyle='rgba(20,28,38,.95)';cx.lineWidth=wv;cx.lineCap='butt';cx.beginPath();cx.moveTo(a[0],a[1]);cx.lineTo(b[0],b[1]);cx.stroke();
      cx.strokeStyle='rgba(120,140,160,.8)';cx.lineWidth=Math.max(1,u*0.04);cx.beginPath();cx.moveTo(a[0],a[1]-wv/2);cx.lineTo(b[0],b[1]-wv/2);cx.moveTo(a[0],a[1]+wv/2);cx.lineTo(b[0],b[1]+wv/2);cx.stroke();
      const n=Math.max(4,Math.round(L.cols*1.6));for(let k=0;k<n;k++){const f=((t*0.25+k/n)%1);const p=lerp2(a,b,f);cx.fillStyle=k%3===0?'#4de0c8':k%3===1?'#ffd23f':'#7aa2ff';cx.fillRect(p[0]-1.2,p[1]-1.2,2.6,2.6);}}
    // ana kablo yolu: sol şeritten arka duvara
    const a=pt(X0,L.oy,hCable),b=pt(X0,L.oy+(L.rows-1)*ts,hCable);cx.strokeStyle='rgba(20,28,38,.95)';cx.lineWidth=u*0.45;cx.beginPath();cx.moveTo(a[0],a[1]);cx.lineTo(b[0],b[1]);cx.stroke();
  }
  if(vwOn('fire')){
    const fsp=(PS.has('fsp')?st.b:S.b).fsp|0,fgas=(PS.has('fgas')?st.b:S.b).fgas|0,fsm=(PS.has('fsm')?st.b:S.b).fsm|0;
    if(fsp){cx.lineCap='round';
      const ma=pt(X0,L.oy-ts*0.38,hPipe),mb=pt(X1,L.oy-ts*0.38,hPipe);cx.strokeStyle='#c4443a';cx.lineWidth=Math.max(2,u*0.09);cx.beginPath();cx.moveTo(ma[0],ma[1]);cx.lineTo(mb[0],mb[1]);cx.stroke();
      for(let r=0;r<L.rows;r++){const y=L.oy+r*ts+ts*0.5;const a=pt(X0+ts*0.2,y,hPipe),b=pt(X1,y,hPipe);const m0=pt(X0+ts*0.2,L.oy-ts*0.38,hPipe);cx.beginPath();cx.moveTo(m0[0],m0[1]);cx.lineTo(a[0],a[1]);cx.stroke();cx.beginPath();cx.moveTo(a[0],a[1]);cx.lineTo(b[0],b[1]);cx.stroke();
        for(let c=0;c<=L.cols;c++){const p=pt(X0+ts*0.2+c*ts,y,hPipe);if(p[0]>b[0]+2&&c>0)continue;cx.fillStyle='#6fc3ff';cx.beginPath();cx.arc(p[0],p[1]+u*0.1,Math.max(1.8,u*0.06),0,6.283);cx.fill();cx.strokeStyle='#6fc3ff';cx.lineWidth=1;cx.beginPath();cx.moveTo(p[0],p[1]);cx.lineTo(p[0],p[1]+u*0.1);cx.stroke();cx.strokeStyle='#c4443a';cx.lineWidth=Math.max(2,u*0.09);}}}
    if(fgas){for(let r=0;r<L.rows;r++){const y=L.oy+r*ts+ts*0.5;for(let c=0;c<L.cols;c+=2){const p=pt(L.ox+c*ts,y,hPipe-u*0.15);const a=0.5+0.5*Math.sin(t*3+c+r);cx.fillStyle='rgba(85,214,230,'+(0.6+0.3*a).toFixed(2)+')';cx.beginPath();cx.moveTo(p[0],p[1]-u*0.1);cx.lineTo(p[0]+u*0.09,p[1]);cx.lineTo(p[0],p[1]+u*0.1);cx.lineTo(p[0]-u*0.09,p[1]);cx.closePath();cx.fill();}}}
    if(fsm){for(let r=0;r<L.rows;r++)for(let c=0;c<L.cols;c++){const p=pt(L.ox+c*ts,L.oy+r*ts,hPipe+u*0.15);cx.fillStyle='#d8dee6';cx.beginPath();cx.ellipse(p[0],p[1],u*0.12,u*0.06,0,0,6.283);cx.fill();if(Math.sin(t*4+c*2+r)>0){cx.fillStyle='#5fd69a';cx.beginPath();cx.arc(p[0],p[1],Math.max(1.2,u*0.025),0,6.283);cx.fill();}}}
  }
  if(vwOn('aisle')&&S.r&&S.r.aisle){ // koridor kapatma: cam tavan ve kapılar
    for(let r=0;r<L.rows-1;r++){const y0=L.oy+r*ts+(ts-3)*0.3,y1=L.oy+(r+1)*ts-(ts-3)*0.3;const hh=3.9*u;
      const A=pt(X0,y0,hh),B=pt(X1,y0,hh),C=pt(X1,y1,hh),D=pt(X0,y1,hh);cx.beginPath();cx.moveTo(A[0],A[1]);cx.lineTo(B[0],B[1]);cx.lineTo(C[0],C[1]);cx.lineTo(D[0],D[1]);cx.closePath();cx.fillStyle='rgba(120,190,240,.10)';cx.fill();cx.strokeStyle='rgba(150,205,245,.45)';cx.lineWidth=1.2;cx.stroke();
      for(const x of [X0,X1]){const a=pt(x,y0,0),b=pt(x,y1,0),c2=pt(x,y1,hh),d2=pt(x,y0,hh);cx.beginPath();cx.moveTo(a[0],a[1]);cx.lineTo(b[0],b[1]);cx.lineTo(c2[0],c2[1]);cx.lineTo(d2[0],d2[1]);cx.closePath();cx.fillStyle='rgba(120,190,240,.08)';cx.fill();cx.stroke();}}
  }
  cx.restore();
}
function hallToggles(){
  const h=VW.map(v=>'<button class="'+(vwOn(v[0])?'on':'')+'" data-a="vw" data-k="'+v[0]+'">'+v[1]+'</button>').join('');
  const e=$('#vw');if(e&&e._h!==h){e.innerHTML=h;e._h=h;}
}
function draw(ts){
  requestAnimationFrame(draw);
  if(S.tab!=='floor'||document.hidden)return;
  const nd=S.racks.length;if(ts-draw.last<(nd>600?66:33))return;draw.last=ts;
  if(layoutDirty||cv.parentElement.clientWidth!==L.W)if(!layout())return;
  const t=ts/1000;
  {const k=0.25;CAM.z+=(CAM.tz-CAM.z)*k;CAM.fx+=(CAM.tfx-CAM.fx)*k;CAM.fy+=(CAM.tfy-CAM.fy)*k;if(Math.abs(CAM.tz-CAM.z)<0.002*CAM.tz)CAM.z=CAM.tz;if(Math.abs(CAM.tfx-CAM.fx)<0.05)CAM.fx=CAM.tfx;if(Math.abs(CAM.tfy-CAM.fy)<0.05)CAM.fy=CAM.tfy;}
  CAM.ang+=(CAM.tang-CAM.ang)*0.22;if(Math.abs(CAM.tang-CAM.ang)<0.002)CAM.ang=CAM.tang;updMat();
  setScr();cx.clearRect(0,0,L.W,L.H);BOXES=[];
  const heat=clamp((S.temp-27)/18,0,1);TA=tileAggs(S.sites[S.cs]);
  slab();
  setIso();
  for(let r=0;r<L.rows;r++)for(let c=0;c<L.cols;c++)drawTile(c,r,heat,r*MAXC+c,t);
  {const fs='700 '+Math.max(10,Math.round(13*Math.sqrt(CAM.z/L.z0)))+'px IBM Plex Mono,monospace';
   for(let c=0;c<L.cols;c++)scrText(String(c+1).padStart(2,'0'),L.ox+c*L.tw,L.oy-L.th*0.62,fs,'rgba(160,190,220,.7)');
   for(let r=0;r<L.rows;r++)scrText(String.fromCharCode(65+r),L.ox-L.tw*0.68,L.oy+r*L.th,fs,'rgba(160,190,220,.7)');}
  if(vwOn('aisle'))drawAisles(t);
  setScr();
  if(vwOn('wall'))drawWalls(t);
  SELB=null;if(S.sel>=0&&TA[S.sel]){SELB=cabBB(S.sel%MAXC,Math.floor(S.sel/MAXC),TA[S.sel].cab.u);}
  const ord=[];for(let r=0;r<L.rows;r++)for(let c=0;c<L.cols;c++){const i=r*MAXC+c;if(TA[i]){const p=pos(c,r);ord.push([CAM.m[2]*(p[0]-CAM.fx)+CAM.m[3]*(p[1]-CAM.fy),c,r,i]);}}
  const items=ord.map(o=>({dep:o[0],c:o[1],r:o[2],i:o[3]}));
  if(vwOn('eq'))for(const e of equipItems(S.sites[S.cs]))items.push(e);
  items.sort((a,b)=>a.dep-b.dep);
  for(const it of items){
    if(it.fn){cx.globalAlpha=LAYER!=='rack'?0.45:1;it.fn();cx.globalAlpha=1;continue;}
    const {c,r,i}=it;const ag=TA[i];let al=LAYER!=='rack'?0.3:1;
    if(SELB&&i!==S.sel){const bb=cabBB(c,r,ag.cab.u);if(bb.dep>SELB.dep&&bb.minx<SELB.maxx&&bb.maxx>SELB.minx&&bb.miny<SELB.maxy&&bb.maxy>SELB.miny)al=Math.min(al,0.16);}
    cx.globalAlpha=al;drawCab(c,r,i,ag,t,heat);if(vwOn('sens'))sensorDot(c,r,ag);cx.globalAlpha=1;}
  cx.globalAlpha=1;drawOverhead(t);
  setIso();
  if(LAYER==='net')ovNet(t);else if(LAYER==='pow')ovPow(t);else if(LAYER==='cool')ovCool(t);else if(LAYER==='fire')ovFire(t);
  drawFx(t);
  if(MV>=0){cx.save();cx.setLineDash([5,4]);cx.lineWidth=2;for(let r=0;r<L.rows;r++)for(let c=0;c<L.cols;c++){const j=r*MAXC+c;if(j===MV)continue;const [sx,sy]=pos(c,r);const s=L.tw-8;rr(sx-s/2,sy-s/2,s,s,4);cx.strokeStyle=S.sites[S.cs].cab[j]?'rgba(255,184,74,.55)':'rgba(95,214,154,'+(0.55+0.3*Math.sin(t*6)).toFixed(2)+')';cx.stroke();}cx.restore();}
  if(S.sel>=0&&!S.sites[S.cs].cab[S.sel]){const c=S.sel%MAXC,r=Math.floor(S.sel/MAXC);if(c<L.cols&&r<L.rows){const [sx,sy]=pos(c,r);const s=L.tw-3;rr(sx-s/2,sy-s/2,s,s,5);cx.strokeStyle='#ffb84a';cx.lineWidth=3;cx.stroke();}}
  setScr();
  if(document.getElementById('fac').classList.contains('open'))drawFac(t);
}
draw.last=0;
function pip(x,y,p){let ins=false;for(let i=0,j=p.length-1;i<p.length;j=i++){if((p[i][1]>y)!==(p[j][1]>y)&&x<(p[j][0]-p[i][0])*(y-p[i][1])/(p[j][1]-p[i][1])+p[i][0])ins=!ins;}return ins;}
function tileAt(px,py){
  for(let j=BOXES.length-1;j>=0;j--)if(pip(px,py,BOXES[j].p))return BOXES[j].i;
  const [x,y]=unP(px,py);const c=Math.floor((x-L.ox)/L.tw+0.5),r=Math.floor((y-L.oy)/L.th+0.5);
  if(c>=0&&c<L.cols&&r>=0&&r<L.rows)return r*MAXC+c;
  return -1;
}
let SIDE='r';
function tap(e){
  const rc=cv.getBoundingClientRect();const x=(e.clientX-rc.left)*(L.W/rc.width),y=(e.clientY-rc.top)*(L.H/rc.height);
  const i=tileAt(x,y);
  if(MV>=0){if(i>=0&&i!==MV){moveRack(MV,i);return;}MV=-1;if(i>=0){renderSel();return;}}
  if(i>=0){SIDE=(i%MAXC)<L.cols/2?'r':'l';$('#noc').classList.remove('open');$('#fac').classList.remove('open');}
  if(i<0){S.sel=-1;S.dsel=-1;}else{if(S.sel!==i)S.dsel=-1;const st0=S.sites[S.cs];let tot=0,fixed=0;for(const di of tDevs(st0,i)){const rk=st0.racks[di];if(rk&&rk.br){const pc=repair(di);if(pc!==false){tot+=pc;fixed++;}}}if(fixed)fx('Onarıldı -'+$$(tot),e.clientX-20,e.clientY-30,'#5fd69a');S.sel=i;if(CAM.lv>0&&S.sites[S.cs].cab[i]){const p=pos(i%MAXC,Math.floor(i/MAXC));CAM.tfx=p[0];CAM.tfy=p[1];}}
  renderSel();
}
let PTR=null;
cv.addEventListener('pointerdown',e=>{PTR={id:e.pointerId,x:e.clientX,y:e.clientY,fx:CAM.tfx,fy:CAM.tfy,a0:CAM.tang,moved:false};try{cv.setPointerCapture(e.pointerId);}catch(_){}});
cv.addEventListener('pointermove',e=>{
  if(!PTR||e.pointerId!==PTR.id)return;const dx=e.clientX-PTR.x,dy=e.clientY-PTR.y;
  if(!PTR.moved&&Math.hypot(dx,dy)<8)return;
  const rc=cv.getBoundingClientRect(),sc=L.W/rc.width;
  if(CAM.lv===0){if(!PTR.moved&&Math.abs(dx)<Math.abs(dy))return;PTR.moved=true;CAM.tang=PTR.a0+dx*sc*0.012;CAM.ang=CAM.tang;return;}
  PTR.moved=true;const q=invM(CAM.m),ax=dx*sc,ay=dy*sc;
  CAM.tfx=clamp(PTR.fx-(q[0]*ax+q[1]*ay),0,L.fw);CAM.tfy=clamp(PTR.fy-(q[2]*ax+q[3]*ay),0,L.fh);CAM.fx=CAM.tfx;CAM.fy=CAM.tfy;
});
cv.addEventListener('pointerup',e=>{if(!PTR||e.pointerId!==PTR.id)return;const p=PTR;PTR=null;if(!p.moved)tap(e);else if(CAM.lv===0)CAM.tang=Math.round(CAM.tang/(Math.PI/2))*Math.PI/2;});
cv.addEventListener('pointercancel',()=>{PTR=null;});
cv.addEventListener('wheel',e=>{if(CAM.lv>0||e.ctrlKey||e.metaKey){e.preventDefault();if(draw.wl&&performance.now()-draw.wl<220)return;draw.wl=performance.now();setZoom(CAM.lv+(e.deltaY<0?1:-1));}},{passive:false});


/* ===================== KATMANLAR (güç, soğutma, ağ, yangın) ===================== */
let LAYER='rack';
const LAYERS=[['rack','Rack'],['pow','Güç'],['cool','Soğutma'],['net','Ağ'],['fire','Yangın']];
const FXL=[];
function addFx(kind,sid,ix){FXL.push({kind,sid,ix,t0:performance.now()});}
const fmtU=(v,u)=>{const a=Math.abs(v);if(u==='kW')return a>=1000?(v/1000).toFixed(a>=1e4?0:1)+' MW':(a>=100?v.toFixed(0):v.toFixed(1))+' kW';return a>=1000?(v/1000).toFixed(a>=1e4?0:1)+' Tbps':(a>=100?v.toFixed(0):a>=1?v.toFixed(1):v.toFixed(2))+' Gbps';};
const PAL={net:['#4de0c8','#e6d35a','#ffb84a','#ff6a5e'],pow:['#ffd35a','#ffb03c','#ff8a3c','#ff5a4a'],cool:['#6fc3ff','#8fe3a8','#ffb84a','#ff6a5e']};
const ucol=(k,u)=>{const p=PAL[k]||PAL.net;return u>1?p[3]:u>0.85?p[2]:u>0.6?p[1]:p[0];};
function siteInfo(){
  const cu=C.sites[S.cs]||{nc:1,nd:0,supply:1,load:0,kw:0,cool:1,heatR:0,temp:22};const st=S.sites[S.cs];
  const rows=[];TA=tileAggs(st);for(let r=0;r<L.rows;r++){let kw=0,bw=0,n=0;for(let c=0;c<L.cols;c++){const ag=TA[r*MAXC+c];if(ag){n++;kw+=ag.kw;bw+=ag.bw;}}rows.push({kw,bw,n});}
  return {cu,st,rows,act:Math.max(1,rows.filter(r=>r.n).length)};
}
function fireProt(st){const g=st.b.fgas|0,s=st.b.fsp|0,m=st.b.fsm|0;return {m,s,g,p:secLv()>=5?1:g?0.92:s?0.55:0};}
function drawBand(title,right,u,col,sub){
  cx.save();setScr();
  const x=6,y=4,w=L.W-12,h=SB-8;
  rr(x,y,w,h,8);cx.fillStyle='rgba(10,18,28,.94)';cx.fill();cx.lineWidth=1.5;cx.strokeStyle=col;cx.stroke();
  const fs=Math.max(10,Math.min(13,Math.round(L.tw*0.15)));
  cx.textBaseline='middle';cx.textAlign='left';cx.font='700 '+fs+'px Chakra Petch,sans-serif';cx.fillStyle=col;cx.fillText(title,x+10,y+h*0.36);
  if(sub){cx.font='500 '+(fs-1)+'px IBM Plex Sans,sans-serif';cx.fillStyle='#8095ab';cx.fillText(sub,x+10,y+h*0.74);}
  cx.textAlign='right';cx.font='600 '+fs+'px IBM Plex Mono,monospace';cx.fillStyle='#dce7f3';cx.fillText(right,x+w-10,y+h*0.36);
  const bw=Math.min(w*0.34,140),bx=x+w-10-bw,by=y+h*0.7;rr(bx,by,bw,5,2.5);cx.fillStyle='#1b2a3b';cx.fill();rr(bx,by,Math.max(3,bw*clamp(u,0,1)),5,2.5);cx.fillStyle=col;cx.fill();
  cx.restore();
}
function line(x1,y1,x2,y2,w,col,dash){cx.save();cx.lineWidth=w;cx.strokeStyle=col;cx.lineCap='round';if(dash)cx.setLineDash(dash);cx.beginPath();cx.moveTo(x1,y1);cx.lineTo(x2,y2);cx.stroke();cx.restore();}
function flow(x1,y1,x2,y2,n,spd,col,rad,t,ph){cx.fillStyle=col;for(let i=0;i<n;i++){const p=(t*spd+i/n+(ph||0))%1;cx.beginPath();cx.arc(x1+(x2-x1)*p,y1+(y2-y1)*p,rad,0,6.283);cx.fill();}}
function pill(txt,x,y,col){const p=P(x,y);cx.save();setScr();const fs=Math.max(9,Math.min(14,Math.round(10*Math.sqrt(CAM.z/L.z0))));cx.font='600 '+fs+'px IBM Plex Mono,monospace';cx.textAlign='center';cx.textBaseline='middle';const w=cx.measureText(txt).width+8,h=fs+5;rr(p[0]-w/2,p[1]-h/2,w,h,4);cx.fillStyle='rgba(8,14,22,.88)';cx.fill();cx.fillStyle=col;cx.fillText(txt,p[0],p[1]+0.5);cx.restore();}
// güç ve ağ için ortak besleme ağacı: giriş panosundan gövde hattı, sıra hatları ve rack bağlantıları
function drawFeed(kind,t,u,rowU,lab,opt){
  opt=opt||{};const tx=Math.max(6,(L.ox-L.tw/2)/2),top=L.band-4;
  const rowY=r=>L.oy+r*L.th-L.th/2,xEnd=pos(L.cols-1,0)[0]+L.tw/2-3;const col=opt.col||ucol(kind,u);
  const lastY=rowY(L.rows-1),mid=(top+lastY)/2;
  const tw=2+clamp(u,0,1.3)*3;
  if(opt.cut){line(tx,top,tx,mid,tw,col);line(tx,mid,tx,lastY,tw,'#3a4656',[4,4]);scrText('✕',tx+1,mid,'700 16px sans-serif','#ff6a5e');
    flow(tx,top,tx,mid-6,2,0.5,col,2.2,t);}
  else{line(tx,top,tx,lastY,tw,col);flow(tx,top,tx,lastY,Math.ceil(clamp(u,0,1.2)*5)+1,0.4+0.5*clamp(u,0,1),opt.pk||'#fff',2.2,t);}
  for(let r=0;r<L.rows;r++){
    const y=rowY(r),ru=rowU[r]||0,has=lab.rows[r].n>0;const rc=has?ucol(kind,ru):'#33475c';
    line(tx,y,xEnd,y,has?1.5+clamp(ru,0,1.3)*2.2:1,rc,has?null:[3,4]);
    if(has&&!(opt.cut&&y>mid))flow(tx,y,xEnd,y,Math.ceil(clamp(ru,0,1.2)*3)+1,0.35+0.4*clamp(ru,0,1),opt.pk||'#fff',1.8,t,r*0.17);
    for(let c=0;c<L.cols;c++){
      const rk=TA[r*MAXC+c];if(!rk)continue;const [sx]=pos(c,r),sy=pos(c,r)[1];const rbr=rk.n>0&&rk.br===rk.n;
      const dead=rbr||(opt.cut&&y>mid);
      line(sx,y,sx,y+L.th*0.16,dead?1.2:1.8,dead?'#55606e':rc,dead?[2,3]:null);
      cx.fillStyle=dead?'#55606e':rc;cx.beginPath();cx.arc(sx,y+L.th*0.16,2.6,0,6.283);cx.fill();
      pill(rbr?'ARIZA':lab.f(rk),sx,sy+L.th*0.22,rbr?'#ff6a5e':'#dce7f3');
    }
  }
}
function ovNet(t){
  const {cu,st,rows,act}=siteInfo();const u=cu.nc>0?cu.nd/cu.nc:0;
  const ddos=S.ev.some(e=>e.k==='ddos'&&e.sid===S.cs),cut=S.ev.some(e=>e.k==='cut'&&e.sid===S.cs);
  const col=ddos?'#ff6a5e':cut?'#ff9a5e':ucol('net',u);
  const parts=[['transit','Transit'],['ixp','IXP'],['fiber','Fiber'],['cable','Kablo']].filter(p=>st.b[p[0]]).map(p=>p[1]+' ×'+st.b[p[0]]);
  drawBand('GİRİŞ ODASI'+(ddos?' · DDoS!':cut?' · FİBER KESİK':''),fmtU(cu.nd,'G')+' / '+fmtU(cu.nc,'G'),u,col,parts.length?parts.join(' · '):'Hat yok');
  const rowU=rows.map(r=>r.bw/Math.max(1e-9,cu.nc/act));
  drawFeed('net',t,u,rowU,{rows,f:g=>g.bw.toFixed(g.bw<10?2:1)+'G'},{cut,pk:ddos?'#ff6a5e':'#e8fffb',col});
}
function ovPow(t){
  const {cu,st,rows,act}=siteInfo();const u=cu.supply>0?cu.load/cu.supply:0;
  const out=S.ev.some(e=>e.k==='outage'&&e.sid===S.cs);const col=out?'#ff6a5e':ucol('pow',u);
  const parts=[['trafo','Trafo'],['tm','Merkez'],['yg','YG'],['smr','SMR'],['solar','Güneş'],['gen','Jen.'],['ups','UPS']].filter(p=>st.b[p[0]]).map(p=>p[1]+' ×'+st.b[p[0]]);
  drawBand('ELEKTRİK PANOSU'+(out?' · KESİNTİ':''),fmtU(cu.load,'kW')+' / '+fmtU(cu.supply,'kW'),u,col,parts.join(' · '));
  const pue=cu.kw>0?cu.load/cu.kw:1;const rowU=rows.map(r=>r.kw*pue/Math.max(1e-9,cu.supply/act));
  cx.save();if(out)cx.globalAlpha=0.35+0.5*Math.abs(Math.sin(t*9));
  drawFeed('pow',t,u,rowU,{rows,f:g=>fmtU(g.kw,'kW').replace(' kW','kW')},{pk:'#fff6c8',col});cx.restore();
}
function ovCool(t){
  const {cu,st,rows}=siteInfo();const u=cu.cool>0?cu.kw/cu.cool:0;
  const hot=S.ev.some(e=>e.k==='heat'&&e.sid===S.cs);const col=hot?'#ff6a5e':ucol('cool',u);
  const parts=[['crac','CRAC'],['inrow','In-row'],['chill','Chiller'],['liq','Sıvı'],['imm','Daldırma']].filter(p=>st.b[p[0]]).map(p=>p[1]+' ×'+st.b[p[0]]);
  drawBand('SOĞUTMA SANTRALİ'+(hot?' · SICAK HAVA':''),fmtU(cu.kw,'kW')+' / '+fmtU(cu.cool,'kW'),u,col,(parts.join(' · ')||'Soğutma yok')+'  ·  '+cu.temp.toFixed(0)+'°C');
  // pervane
  const fx=L.W-26,fy=4+(L.band-8)*0.36,ang=t*(2+clamp(u,0,1.5)*8);
  cx.save();setScr();cx.translate(fx-110,fy);cx.rotate(ang);cx.fillStyle=col;for(let i=0;i<3;i++){cx.rotate(2.094);cx.beginPath();cx.ellipse(0,-5,2.4,5,0,0,6.283);cx.fill();}cx.restore();
  let mx=1e-9;for(const r of rows)mx=Math.max(mx,r.kw);
  const maxK=(()=>{let m=1e-9;for(const g of TA)if(g)m=Math.max(m,g.kw);return m;})();
  for(let r=0;r<L.rows;r++)for(let c=0;c<L.cols;c++){
    const rk=TA[r*MAXC+c];const [sx,sy]=pos(c,r),s=L.tw-3;rr(sx-s/2,sy-s/2,s,s,5);
    if(!rk){cx.fillStyle='rgba(80,170,255,.10)';cx.fill();continue;}
    const hn=rk.kw<=0?0.05:rk.kw/maxK;const a=0.12+0.55*hn*(0.45+0.55*clamp(u,0,1.2));
    cx.fillStyle='rgba(255,'+Math.round(150-90*hn)+',60,'+a.toFixed(2)+')';cx.fill();
    if(rk.kw>0)pill(rk.kw.toFixed(rk.kw<10?1:0)+'kW',sx,sy+L.th*0.22,'#ffd9b0');
  }
  const xs=pos(0,0)[0]-L.tw/2+3,xe=pos(L.cols-1,0)[0]+L.tw/2-3;
  for(let r=0;r<L.rows;r++){const y0=L.oy+r*L.th-L.th/2;
    cx.save();cx.lineWidth=2;cx.lineCap='round';cx.setLineDash([8,10]);
    cx.lineDashOffset=-t*26;cx.strokeStyle='rgba(111,195,255,.85)';cx.beginPath();cx.moveTo(xs,y0+5);cx.lineTo(xe,y0+5);cx.stroke();
    cx.lineDashOffset=t*26;cx.strokeStyle='rgba(255,140,70,.85)';cx.beginPath();cx.moveTo(xs,y0+L.th-6);cx.lineTo(xe,y0+L.th-6);cx.stroke();cx.restore();}
}
function ovFire(t){
  const {cu,st,rows}=siteInfo();const fp=fireProt(st);const col=fp.p>=0.9?'#5fd69a':fp.p>0?'#6fc3ff':'#ff6a5e';
  const burning=S.ev.find(e=>e.k==='fire'&&e.sid===S.cs);
  drawBand('YANGIN PANELİ'+(burning?' · YANGIN!':''),fp.p?'Koruma %'+Math.round(fp.p*100):'KORUMA YOK',fp.p,burning?'#ff6a5e':col,
    (fp.m?'Duman ✓':'Duman —')+' · '+(fp.s?'Sprinkler ✓':'Sprinkler —')+' · '+(fp.g?'Gaz ✓':'Gaz —')+(secLv()>=5?' · Güvenlik 5 otomatik':''));
  const s=L.tw-3;
  for(let r=0;r<L.rows;r++)for(let c=0;c<L.cols;c++){
    const [sx,sy]=pos(c,r);
    if(fp.g||fp.s){rr(sx-s/2,sy-s/2,s,s,5);cx.fillStyle=fp.g?'rgba(85,214,230,.07)':'rgba(111,195,255,.06)';cx.fill();}
    const dx=sx-L.tw*0.3,dy=sy-L.tw*0.3;
    if(fp.m){cx.strokeStyle='rgba(95,214,154,'+(0.35+0.35*Math.sin(t*3+c+r)).toFixed(2)+')';cx.lineWidth=1.5;cx.beginPath();cx.arc(dx,dy,5+1.5*Math.sin(t*3+c),0,6.283);cx.stroke();cx.fillStyle='#5fd69a';cx.beginPath();cx.arc(dx,dy,2.6,0,6.283);cx.fill();}
    else{cx.strokeStyle='#44566a';cx.lineWidth=1;cx.beginPath();cx.arc(dx,dy,3.4,0,6.283);cx.stroke();}
    const px=sx+L.tw*0.3,py=sy-L.tw*0.3;
    if(fp.s){line(px-L.tw*0.6,py-4,px,py-4,1.4,'#4a90d9');cx.fillStyle='#6fc3ff';cx.beginPath();cx.arc(px,py-4,3.6,0,6.283);cx.fill();line(px,py-1,px,py+3,1.2,'#6fc3ff');}
    else{cx.strokeStyle='#44566a';cx.lineWidth=1;cx.beginPath();cx.arc(px,py-4,3.2,0,6.283);cx.stroke();}
    const gx=sx,gy=sy+L.tw*0.33;
    if(fp.g){cx.fillStyle='#55d6e6';cx.beginPath();cx.moveTo(gx,gy-5);cx.lineTo(gx+5,gy);cx.lineTo(gx,gy+5);cx.lineTo(gx-5,gy);cx.closePath();cx.fill();}
    else{cx.strokeStyle='#44566a';cx.lineWidth=1;cx.beginPath();cx.moveTo(gx,gy-4);cx.lineTo(gx+4,gy);cx.lineTo(gx,gy+4);cx.lineTo(gx-4,gy);cx.closePath();cx.stroke();}
  }
  if(fp.g){for(let r=0;r<L.rows;r++){const y=L.oy+r*L.th+L.tw*0.33;line(pos(0,0)[0]-L.tw*0.4,y,pos(L.cols-1,0)[0]+L.tw*0.4,y,1.2,'rgba(85,214,230,.45)',[5,4]);}}
}
// dış efektler: söndürme animasyonu ve yanan rack (her katmanda)
function drawFx(t){
  const now=performance.now();
  for(let i=FXL.length-1;i>=0;i--){
    const f=FXL[i],a=(now-f.t0)/2400;if(a>=1){FXL.splice(i,1);continue;}
    if(f.sid!==S.cs)continue;const c=f.ix%MAXC,r=Math.floor(f.ix/MAXC);if(c>=L.cols||r>=L.rows)continue;const [sx,sy]=pos(c,r);
    if(f.kind==='gas'){const R=L.tw*(0.3+0.9*a);const g=cx.createRadialGradient(sx,sy,2,sx,sy,R);g.addColorStop(0,'rgba(120,235,245,'+(0.55*(1-a)).toFixed(2)+')');g.addColorStop(1,'rgba(120,235,245,0)');cx.fillStyle=g;cx.beginPath();cx.arc(sx,sy,R,0,6.283);cx.fill();}
    else{cx.fillStyle='rgba(111,195,255,'+(0.85*(1-a)).toFixed(2)+')';for(let k=0;k<12;k++){const dx=((k*37)%100/100-0.5)*L.tw*0.9,dy=((a*2+k*0.13)%1)*L.tw*0.9-L.tw*0.45;cx.beginPath();cx.arc(sx+dx,sy+dy,2.2,0,6.283);cx.fill();}}
  }
}
const LAYER_INFO={
  rack:()=>'',
  net:()=>{const {cu,st}=siteInfo();const u=cu.nc>0?cu.nd/cu.nc:0;return '<b>Ağ</b> '+fmtU(cu.nd,'G')+' / '+fmtU(cu.nc,'G')+' (%'+Math.round(u*100)+')'+(u>1?' · <span class="bad">darboğaz: hizmet kalitesi düşüyor, hat ekle</span>':u>0.85?' · <span class="warn">dolmak üzere</span>':' · rahat')+'<span class="muted"> · Çizgi rengi doluluk: yeşil rahat, sarı yüksek, kırmızı darboğaz.</span>';},
  pow:()=>{const {cu}=siteInfo();const u=cu.supply>0?cu.load/cu.supply:0;return '<b>Güç</b> '+fmtU(cu.load,'kW')+' / '+fmtU(cu.supply,'kW')+' (%'+Math.round(u*100)+')'+(u>1?' · <span class="bad">aşırı yük: cihazlar kısılıyor</span>':u>0.85?' · <span class="warn">kapasite doluyor</span>':' · rahat')+'<span class="muted"> · Yükü PUE ile hesaplanır.</span>';},
  cool:()=>{const {cu}=siteInfo();const u=cu.cool>0?cu.kw/cu.cool:0;return '<b>Soğutma</b> '+fmtU(cu.kw,'kW')+' ısı / '+fmtU(cu.cool,'kW')+' (%'+Math.round(u*100)+') · '+cu.temp.toFixed(0)+'°C'+(u>1?' · <span class="bad">ısınıyor, klima ekle</span>':u>0.85?' · <span class="warn">sınıra yakın</span>':' · serin')+'<span class="muted"> · Mavi: soğuk hava, turuncu: sıcak dönüş.</span>';},
  fire:()=>{const {st}=siteInfo();const fp=fireProt(st);return '<b>Yangın</b> '+(fp.p?'koruma %'+Math.round(fp.p*100):'<span class="bad">koruma yok</span>')+' · Duman '+(fp.m?'✓':'—')+' · Sprinkler '+(fp.s?'✓':'—')+' · Gaz '+(fp.g?'✓':'—')+'<span class="muted"> · Altyapı sekmesi → Yangın.</span>';}
};

function renderLayers(){
  document.querySelectorAll('#layers button').forEach(b=>b.classList.toggle('on',b.dataset.l===LAYER));
  const h=(LAYER_INFO[LAYER]||(()=>''))();const e=$('#layerinfo');if(e._h!==h){e.innerHTML=h;e._h=h;}e.hidden=!h;
}
/* ===================== TESİS KESİTİ ===================== */
const fcv=$('#fc');
function rrg(g,x,y,w,h,r){g.beginPath();if(g.roundRect)g.roundRect(x,y,w,h,r);else g.rect(x,y,w,h);}
function drawFac(t){
  if(!fcv)return;const wrap=fcv.parentElement;const full=document.getElementById('fac').classList.contains('full');let W=Math.max(260,Math.floor(wrap.clientWidth-4));if(full)W=Math.max(260,Math.min(W,Math.floor((innerHeight-130)/0.66)));const H=Math.round(W*0.66);
  const dpr=Math.min(2,window.devicePixelRatio||1);
  if(fcv.width!==Math.round(W*dpr)||fcv.height!==Math.round(H*dpr)){fcv.width=Math.round(W*dpr);fcv.height=Math.round(H*dpr);fcv.style.width=W+'px';fcv.style.height=H+'px';}
  const g=fcv.getContext('2d');g.setTransform(dpr,0,0,dpr,0,0);g.clearRect(0,0,W,H);
  const st=S.sites[S.cs],b=id=>st.b[id]|0,cu=C.sites[S.cs]||{};
  const evs=k=>S.ev.some(e=>e.k===k&&(e.sid===undefined||e.sid===S.cs));
  const out=evs('outage'),ddos=evs('ddos'),cut=evs('cut'),hot=evs('heat'),burn=evs('fire');
  const gY=Math.round(H*0.64),fs=Math.max(8,Math.round(W*0.02));
  const lab=(txt,x,y,col,al)=>{g.font='600 '+fs+'px IBM Plex Sans,sans-serif';g.textAlign=al||'center';g.textBaseline='middle';g.fillStyle=col||'#8fa4bb';g.fillText(txt,x,y);};
  const box=(x,y,w,h,f,s,r)=>{rrg(g,x,y,w,h,r||2);g.fillStyle=f;g.fill();if(s){g.lineWidth=1;g.strokeStyle=s;g.stroke();}};
  const ln=(x1,y1,x2,y2,w,c,d)=>{g.save();g.lineWidth=w;g.strokeStyle=c;g.lineCap='round';if(d)g.setLineDash(d);g.beginPath();g.moveTo(x1,y1);g.lineTo(x2,y2);g.stroke();g.restore();};
  const dot=(x,y,r,c)=>{g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,6.283);g.fill();};
  // gökyüzü, zemin, bodrum
  let gr=g.createLinearGradient(0,0,0,gY);gr.addColorStop(0,'#0a1424');gr.addColorStop(1,'#16293f');g.fillStyle=gr;g.fillRect(0,0,W,gY);
  g.fillStyle='#10201a';g.fillRect(0,gY,W,5);g.fillStyle='#0a121a';g.fillRect(0,gY+5,W,H-gY-5);ln(0,gY+5,W,gY+5,1,'#1e3046');
  // bina
  const bx=W*0.31,bw=W*0.38,bh=H*0.3,by=gY-bh;
  box(bx,by,bw,bh,'#12202f','#2b4259',3);box(bx-3,by-5,bw+6,6,'#1a2c40','#2b4259',2);
  lab('VERİ SALONU',bx+bw/2,by+bh*0.22,'#5b7590');
  // çatı: klima ve chiller
  const nF=Math.min(6,b('crac')),nC=Math.min(3,b('chill')+b('liq')+b('imm')+b('inrow'));
  for(let i=0;i<nF;i++){const x=bx+10+i*((bw-20)/6),y=by-14;box(x,y,bw/8,8,'#1e3550','#3b5a7d',2);g.save();g.translate(x+bw/16,y+4);g.rotate(t*(hot?1:5));g.fillStyle='#6fc3ff';g.fillRect(-bw/20,-0.8,bw/10,1.6);g.fillRect(-0.8,-bw/20,1.6,bw/10);g.restore();}
  for(let i=0;i<nC;i++){const x=bx+bw-14-(i+1)*bw*0.17,y=by-22;box(x,y,bw*0.15,16,'#223a57','#4a78a6',2);lab('❄',x+bw*0.075,y+8,'#9fd4ff');}
  if(nF||nC)lab('Soğutma: CRAC ×'+b('crac')+(b('chill')?' · Chiller ×'+b('chill'):'')+(b('liq')?' · Sıvı ×'+b('liq'):''),bx+bw/2,by-34,'#6fc3ff');
  // içerideki rackler
  const cabL=tileAggs(st).filter(Boolean),rn=cabL.length,show=Math.min(16,rn);const cols=8;
  for(let i=0;i<show;i++){const rx=bx+10+(i%cols)*((bw-20)/cols),ry=by+bh*0.42+Math.floor(i/cols)*bh*0.3;const rk=cabL[i];const rbr=rk&&rk.n>0&&rk.br===rk.n;
    box(rx,ry,(bw-20)/cols-4,bh*0.26,rbr?'#3a1a1a':'#1a2d44','#2f4a68',2);
    for(let j=0;j<3;j++)dot(rx+4,ry+4+j*(bh*0.07),1.3,rbr?'#ff6a5e':(Math.sin(t*3+i+j)>0?'#55d6e6':'#2c4a60'));}
  lab(rn+' kabin',bx+bw/2,by+bh*0.34,'#8fa4bb');
  // yangın tesisatı
  if(b('fsm')){for(let i=0;i<5;i++)dot(bx+14+i*(bw-28)/4,by+6,2,'#5fd69a');}
  if(b('fsp')){ln(bx+6,by+11,bx+bw-6,by+11,1.5,'#4a90d9');for(let i=0;i<6;i++){const x=bx+14+i*(bw-28)/5;dot(x,by+13,2.2,'#6fc3ff');}}
  if(b('fgas')){for(const x of [bx+4,bx+bw-12]){box(x,by+bh*0.5,8,bh*0.4,'#1d5964','#55d6e6',3);}}
  if(b('fsm')||b('fsp')||b('fgas'))lab('Yangın: '+(b('fsm')?'duman ':'')+(b('fsp')?'· sprinkler ':'')+(b('fgas')?'· gaz':''),bx+bw/2,gY+fs*1.3,'#7fb8d6');
  if(burn){for(let i=0;i<7;i++){const x=bx+bw*0.2+i*bw*0.1;const h=14+8*Math.sin(t*10+i*2);g.fillStyle='rgba(255,'+(110+i*15)+',40,.85)';g.beginPath();g.moveTo(x-6,by+bh*0.55);g.quadraticCurveTo(x,by+bh*0.55-h,x+6,by+bh*0.55);g.fill();}}
  // sol yan bina: jeneratör ve UPS
  const ax=W*0.03,aw=W*0.22,ah=H*0.2;
  box(ax,gY-ah,aw,ah,'#13202e','#2b4259',3);lab('JENERATÖR / UPS',ax+aw/2,gY-ah-8,'#ffb84a');
  const ng=Math.min(4,b('gen'));for(let i=0;i<ng;i++){const x=ax+6+i*(aw-12)/4;box(x,gY-ah*0.62,(aw-12)/4-3,ah*0.5,'#1f3a2a','#5fd69a',2);ln(x+4,gY-ah*0.62,x+4,gY-ah*0.62-7,1.2,'#8fa4bb');if(out&&Math.sin(t*6+i)>0)dot(x+4,gY-ah*0.62-9,2.2,'#ffd35a');}
  if(b('gen'))lab('Jen. ×'+b('gen'),ax+aw/2,gY-ah*0.18,'#9fdcb4');
  const nu=Math.min(6,b('ups'));for(let i=0;i<nu;i++){box(ax+6+i*(aw-12)/6,gY-ah*0.98,(aw-12)/6-2,ah*0.22,'#2a2a14','#ffd35a',1);}
  if(b('ups'))lab('UPS ×'+b('ups'),ax+aw/2,gY-ah*0.7,'#ffd35a');
  // sağ yard: trafo, merkez, YG hattı, SMR, güneş
  const yx=W*0.74;
  const nt=Math.min(4,b('trafo'));for(let i=0;i<nt;i++){const x=yx+i*W*0.055,y=gY-H*0.09;box(x,y,W*0.045,H*0.09,'#25303c','#7a8ea3',2);for(let j=0;j<3;j++)ln(x+W*0.007+j*W*0.015,y,x+W*0.007+j*W*0.015,y-6,1.5,'#d0d8e0');}
  if(b('trafo'))lab('Trafo ×'+b('trafo'),yx+W*0.1,gY+fs*1.1,'#ffd35a');
  if(b('tm')){const x=yx+W*0.02,y=gY-H*0.19,w=W*0.12;box(x,y,w,H*0.1,'#2a2f3a','#ffb03c',2);lab('Merkez ×'+b('tm'),x+w/2,y+H*0.05,'#ffb03c');}
  if(b('yg')||b('tm')){const px=W*0.955;ln(px-14,gY,px,gY-H*0.32,1.6,'#9aa7b6');ln(px+14,gY,px,gY-H*0.32,1.6,'#9aa7b6');ln(px-9,gY-H*0.14,px+9,gY-H*0.14,1.4,'#9aa7b6');ln(px-18,gY-H*0.27,px+18,gY-H*0.27,1.6,'#9aa7b6');ln(px-18,gY-H*0.27,bx+bw,gY-bh*0.6,1,'#ffd35a',[3,4]);if(b('yg'))lab('YG ×'+b('yg'),px,gY-H*0.36,'#ffd35a');}
  if(b('smr')){const x=W*0.84,y=gY-H*0.02;g.fillStyle='#2a3a52';g.beginPath();g.arc(x,y,W*0.05,Math.PI,0);g.fill();g.strokeStyle='#55d6e6';g.stroke();const gl=g.createRadialGradient(x,y-W*0.03,2,x,y-W*0.03,W*0.07);gl.addColorStop(0,'rgba(85,214,230,'+(0.35+0.15*Math.sin(t*2)).toFixed(2)+')');gl.addColorStop(1,'rgba(85,214,230,0)');g.fillStyle=gl;g.fillRect(x-W*0.08,y-W*0.1,W*0.16,W*0.1);lab('SMR ×'+b('smr'),x,y-W*0.07,'#55d6e6');}
  const ns=Math.min(7,b('solar'));for(let i=0;i<ns;i++){const x=yx+i*W*0.033,y=gY-H*0.3;g.save();g.translate(x,y);g.rotate(-0.4);box(0,0,W*0.03,H*0.035,'#1c3a6b','#6fa8ff',1);g.restore();}
  if(b('solar'))lab('Güneş ×'+b('solar'),yx+W*0.1,gY-H*0.36,'#8fc0ff');
  // güç hattı (yard → bina) ve akan darbeler
  const pu=cu.supply>0?clamp(cu.load/cu.supply,0,1.2):0;
  ln(yx,gY-H*0.05,bx+bw,gY-bh*0.35,1.6,out?'#4a3a3a':'#ffd35a',[4,3]);
  if(!out)flow2(g,yx,gY-H*0.05,bx+bw,gY-bh*0.35,3,0.5,'#fff6c8',t);
  ln(ax+aw,gY-ah*0.4,bx,gY-bh*0.35,1.4,'#ffd35a',[4,3]);
  // bodrum: fiber ve ağ
  const my=gY+5+(H-gY-5)*0.5;
  box(bx+bw*0.25,my-H*0.06,bw*0.5,H*0.12,'#101e2c',ddos?'#ff6a5e':'#4de0c8',3);lab('GİRİŞ ODASI',bx+bw/2,my,ddos?'#ff6a5e':'#4de0c8');
  const lines=[['transit','Transit','#4de0c8',-0.034],['ixp','IXP','#8fe3a8',-0.011],['fiber','Fiber','#6fc3ff',0.011],['cable','Denizaltı','#a495ff',0.034]];
  for(const [id,nm,col,off] of lines){if(!b(id))continue;const yy=my+H*off*1.3;
    const ex=id==='cable'?W-6:0;const sx2=id==='cable'?bx+bw*0.75:bx+bw*0.25;
    ln(ex,yy,sx2,yy,id==='fiber'||id==='cable'?2.6:1.6,cut&&id!=='cable'?'#5a3a3a':col);
    if(!(cut&&id!=='cable'))flow2(g,ex,yy,sx2,yy,3,0.45,ddos?'#ff6a5e':'#e8fffb',t);
    lab(nm+' ×'+b(id),id==='cable'?W-W*0.1:W*0.11,yy-fs*0.9,col);}
  if(cut){lab('✕ fiber kesik',W*0.17,my-H*0.1,'#ff6a5e');}
  lab('SOKAK',W*0.05,H-fs,'#4a5d72');if(b('cable'))lab('DENİZ ▸',W*0.93,H-fs,'#6a60b0');
  // başlık şeridi
  lab('Tesis kesiti · '+siteT(st),6,fs*0.9,'#cfe0f0','left');
  // yanıp sönen kesinti
  if(out){g.fillStyle='rgba(255,60,60,'+(0.08+0.06*Math.sin(t*8)).toFixed(2)+')';g.fillRect(0,0,W,gY);}
}
function flow2(g,x1,y1,x2,y2,n,spd,col,t){g.fillStyle=col;for(let i=0;i<n;i++){const p=(t*spd+i/n)%1;g.beginPath();g.arc(x1+(x2-x1)*p,y1+(y2-y1)*p,2,0,6.283);g.fill();}}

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
  setT('#cash',$$(S.cash));hallToggles();
  {const e=$('#goal');if(e){const h=goalHtml();if(e._h!==h){e.innerHTML=h;e._h=h;}}}
  const n=C.net;const ne=$('#net');setT('#net',(n>=0?'+':'-')+$$(Math.abs(n))+'/sn');const nc=n>=0?'pos':'neg';if(ne.className!==nc)ne.className=nc;
  {const e=$('#cCo');const h=S.co?'🏢 <b>'+esc(S.co)+'</b>':'';if(e._h!==h){e.innerHTML=h;e._h=h;e.hidden=!h;if(S.co)document.title=S.co+' · Rack İmparatorluğu';}}
  setH('#cRp','Ar-Ge <b>'+fmt(S.rp)+'</b> +'+fmt(rpRate())+'/sn');
  setH('#cRk','<b>'+RANKS[C.idx]+'</b> '+fmt(S.rep));
  setH('#cSh','Hisse <b>'+S.shares+'</b>');
  setH('#cCp','Elektrik <b>x'+C.epE.toFixed(2)+'</b>'+(hasT('mine')?' Kripto <b>x'+C.cpE.toFixed(2)+'</b>':''));
  gauge('gP',C.supply>0?C.load/C.supply:0,fmt(C.load)+'/'+fmt(C.supply));
  gauge('gH',clamp((S.temp-22)/18,0,1.2),S.temp.toFixed(0)+' °C');
  gauge('gN',C.nc>0?C.nd/C.nc:0,fmt(C.nd)+'/'+fmt(C.nc));
  const u=$('#gUf');u.style.width=(C.util*100).toFixed(0)+'%';u.className=C.util>=0.9?'ok':C.util>=0.6?'warn':'bad';
  const uo=$('#gUo');uo.style.width=(C.utilO*100).toFixed(0)+'%';
  setH('#gUv','<em title="Müşteri sözleşmeleri">%'+((C.util-C.utilO)*100).toFixed(0)+'</em>&nbsp;+&nbsp;<em class="org" title="Kendiliğinden gelen organik talep">%'+(C.utilO*100).toFixed(0)+'</em>');
  const th=$('#hud').offsetHeight;
  const sb=$('#bSnd'),st='Ses: '+(S.snd?'açık':'kapalı');if(sb.textContent!==st)sb.textContent=st;
}
function advisor(){
  const th=Math.round(C.q*100);
  for(let si=0;si<C.sites.length;si++){
    const s=C.sites[si];const nm=C.sites.length>1?s.n+': ':'';
    if(s.pThr<0.98)return ['bad',nm+'Güç yetersiz: üretim %'+Math.round(s.pThr*100)+'. Altyapı sekmesinden güç ekle.','infra','pow',si];
    if(s.temp>33||s.heatR>1)return ['bad',nm+'Isı '+s.temp.toFixed(0)+' °C. Soğutma kapasitesi ekle yoksa üretim düşer.','infra','cool',si];
    if(s.nThr<0.98)return ['bad',nm+(s.fab<s.up?'Anahtar kapasitesi yetersiz ('+fmt(s.fab)+' Gbps). Ağ sekmesinden switch ekle.':'Ağ dar boğazda: üretim %'+Math.round(s.nThr*100)+'. Bant genişliği ekle.'),'infra','net',si];
  }
  if(C.broken>0)return ['warn',C.broken+' rack arızalı. Kırmızı kabinlere dokun veya teknisyen tut.','floor'];
  if(C.cost>C.gross&&C.gross>0)return ['warn','Giderler gelirden yüksek. Elektrik ve maaşlara dikkat et.','floor'];
  for(const k of SVCS){const s=C.svc[k];if(s.cap>0&&s.load>1.05)return ['warn',TYPES[k].n+' talebi kapasiteyi aşıyor (%'+Math.round(s.load*100)+'). Bu tipte cihaz ekle veya yükselt.','floor'];}
  const sad=S.cust.find(c=>c.sat<35);if(sad)return ['warn',sad.name+' memnuniyetsiz. '+TYPES[sad.k].n+' kapasitesini ve altyapıyı kontrol et.','cust'];
  for(const k of SVCS){const s=C.svc[k];if(s.cap>0&&s.load<0.6&&S.offers.some(o=>o.k===k&&!offerLock(o).length))return ['warn',TYPES[k].n+' kapasitesi boşta (%'+Math.round(s.load*100)+'). Müşteri sekmesinden sözleşme imzala.','cust'];}
    const [hc,hr]=HALLS[nb('hall')];let empty=0;for(let y=0;y<hr;y++)for(let x=0;x<hc;x++)if(!S.sites[S.cs].cab[y*MAXC+x])empty++;
  if(empty&&S.cash>=CABS[0].c*C.hw)return ['ok','Boş '+empty+' kare var. Dokunup kabin kur.','floor'];
  if(RES.some(r=>!S.r[r[0]]&&r[4].every(x=>S.r[x])&&S.rp>=r[3]))return ['ok','Ar-Ge puanın yeni bir teknoloji için yeterli.','res'];
  return ['ok','Sistem sağlıklı (kalite %'+th+'). Yükselt, genişlet, büyü.','floor'];
}
let advGo=['floor'];
let CATSEL='srv';
function renderSites(){
  const bad=i=>{const sc=C.sites[i];return !!sc&&(sc.pThr<0.98||sc.heatR>1||sc.nThr<0.98||sc.broken>0);};
  const cur=S.sites[S.cs].city,cids=[];S.sites.forEach(st=>{if(!cids.includes(st.city))cids.push(st.city);});
  let hh=cids.map(cid=>{const idx=S.sites.map((st,i)=>st.city===cid?i:-1).filter(i=>i>=0);const on=cid===cur;
    return '<button data-a="site" data-i="'+(on?S.cs:idx[0])+'" class="'+(on?'on':'')+'" title="'+esc(CITY(cid).ct)+'">'+esc(CITY(cid).n)+(idx.some(bad)?' !':'')+'</button>';}).join('');
  const halls=S.sites.map((st,i)=>[st,i]).filter(x=>x[0].city===cur);
  if(halls.length>1)hh+='<span class="sepl"></span>'+halls.map(([st,i])=>'<button data-a="site" data-i="'+i+'" class="hl '+(i===S.cs?'on':'')+'">'+esc(st.n)+(bad(i)?' !':'')+'</button>').join('');
  hh+='<button data-a="cityinfo" class="ci" aria-label="Şehir bilgisi" title="Şehir bilgisi">ⓘ</button>';
  for(const id of ['#sb1','#sb2']){const e=$(id);if(e._h!==hh){e.innerHTML=hh;e._h=hh;}e.hidden=false;}
}
const DIS={};
function relT(s){s=Math.max(0,Math.floor(s));return s<5?'· şimdi':s<60?'· '+s+' sn':'· '+Math.floor(s/60)+' dk';}
const post=(k,c,av,nm,hd,time,txt,extra,act)=>({k,c:'post '+c,h:'<div class="av">'+av+'</div><div class="pb"'+(act?' data-a="'+act+'"':'')+'><div class="ph"><b>'+nm+'</b><span class="hd">'+hd+'</span><span class="sp"></span>'+time+'</div><div class="px">'+txt+'</div>'+extra+'</div>'});
const FEEDT={},FEEDTTL=14;
function renderFloor(){
  const a=advisor();advGo=a.slice(2);const adk='adv:'+a[0]+':'+a[1].replace(/[\d.,%$]+/g,'#');
  $('#tut').hidden=!S.tut;
  const sb=SEAS.list.length?SEAS.list.map(s=>s.n+' ('+seasonLeft(s)+')').join(', ')+'<br><span class="muted">'+SEAS.list.map(s=>s.d).join(' ')+'</span>':'';const sdk='seas:'+SEAS.list.map(s=>s.n).join();
  renderSites();renderLayers();
  // olaylar
  Object.keys(FILL).forEach(k=>delete FILL[k]);Object.keys(TXT).forEach(k=>delete TXT[k]);
  const rows=S.ev.map(e=>{
    const d=EVD[e.k];let desc='',btn='';
    if(e.k==='outage'){desc='Güç kapasitesi %'+Math.round(e.sev*100)+' düştü.';btn='<button class="btn red" data-a="evact" data-k="outage">Operatörü ara</button>';}
    if(e.k==='heat'){const c=Math.max(50,C.gross*25);desc='Soğutma kapasitesi %25 düştü.';btn='<button class="btn red" data-a="evact" data-k="heat"'+(S.cash<c?' disabled':'')+'>Acil soğutma '+$$(c)+'</button>';}
    if(e.k==='cut'){const c=Math.max(60,C.gross*15);desc='Ağ kapasitesi %50 düştü.';btn='<button class="btn red" data-a="evact" data-k="cut"'+(S.cash<c?' disabled':'')+'>Onarım ekibi '+$$(c)+'</button>';}
    if(e.k==='ddos'){desc='Ağ talebi 3 kat arttı.';btn='<button class="btn red" data-a="evact" data-k="ddos">Trafiği filtrele</button>';}
    if(e.k==='ransom'){desc='Süre dolmadan yama uygulanmazsa nakit kaybedersin.';btn='<button class="btn red" data-a="evact" data-k="ransom">Yama uygula</button>';}
    if(e.k==='fire'){desc='Bir rack yanıyor. Müdahale etmezsen kaybolur.';btn='<button class="btn red" data-a="evact" data-k="fire">Söndür</button>';}
    if(e.k==='chip')desc='Donanım fiyatları %30 yüksek.';
    if(e.k==='priceup')desc='Elektrik fiyatı %80 yüksek.';
    if(e.k==='viral')desc='Gelir %60 arttı.';
    if(e.k==='crypto')desc='Kripto fiyatı 3 kat.';
    if(e.k==='pricedown')desc='Elektrik fiyatı yarıya düştü.';
    if(e.sid!==undefined&&S.sites.length>1&&S.sites[e.sid])desc=siteT(S.sites[e.sid])+': '+desc;
    return post('e'+e.k+(e.sid===undefined?'':e.sid),d.bad?'bad':'good',d.bad?'🚨':'📈',d.n,'@olay','<span class="tm" '+ta('ev'+e.k,dur(e.end-S.t))+'></span>',desc,btn?'<div class="pa">'+btn+'</div>':'');
  });
  const xb=k=>'<button class="x" data-a="dis" data-dk="'+k+'" aria-label="Kapat">✕</button>';
  const fr=rows.slice();
  const fresh2=k=>{if(FEEDT[k]===undefined)FEEDT[k]=S.t;return S.t-FEEDT[k]<FEEDTTL;};
  if(sb&&!DIS[sdk]&&fresh2(sdk))fr.push(post('seas','ok','🎄','Sezon','@pazar',xb(sdk),sb,'',null));
  if(!DIS[adk]&&fresh2(adk))fr.push(post('adv',a[0],a[0]==='bad'?'⚠️':a[0]==='warn'?'💡':'🤖','Danışman','@asistan',xb(adk),esc(a[1]),'','advgo'));
  for(const e of LOG.slice(-25).reverse()){if(S.t-e.t>=FEEDTTL)continue;const k=e.c==='bad'?['⚠️','Uyarı','@noc']:e.c==='good'?['✅','Başarılı','@sistem']:e.c==='gold'?['⭐','Başarım','@oyun']:['📟','Sistem','@sistem'];
    fr.push(post('l'+e.id,e.c==='bad'||e.c==='good'||e.c==='gold'?e.c:'',k[0],k[1],k[2],'<span class="pt" '+ta('lt'+e.id,relT(S.t-e.t))+'></span>',esc(e.m),'',null));}
  const coachOn=S.onb>=1&&S.onb<=COACH.length;
  $('#feed').hidden=!fr.length&&!coachOn;
  patch($('#feedl'),fr);
  // butonlar
  const tk=$('#bTk');const th='Destek talebi çöz<small>+'+$$(ticketVal())+'</small>';if(tk._h!==th){tk.innerHTML=th;tk._h=th;}
  const oc=$('#bOc');let oh,od=false;
  if(S.t<S.oc.until){oh='Overclock aktif<small>'+dur(S.oc.until-S.t)+'</small>';od=true;}
  else if(S.t<S.oc.cd){oh='Overclock soğuyor<small>'+dur(S.oc.cd-S.t)+'</small>';od=true;}
  else oh='Overclock<small>15 sn gelir x1.5</small>';
  if(oc._h!==oh){oc.innerHTML=oh;oc._h=oh;}oc.disabled=od;
  {const rb=$('#bRep');const rt=C.broken?'Hepsini onar '+$$(repairTotal()):'';if(rb._h!==rt){rb.textContent=rt;rb._h=rt;}rb.hidden=!C.broken;}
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
let PK=null,PKS=-2;
const thumb=(k,m)=>{if(!window.__NOIMG&&m!==null){const id=m!==undefined&&typeof m==='string'?m:mm(k,m).d;if(id)return '<img class="th" alt="" src="assets/dev/'+id+'.svg">';}const u=devImg(k);return u?'<img class="th" alt="" src="'+u+'">':'';};
function renderDevCard(el,i,D,st){
  const rk=st.racks[D];
  const T=TYPES[rk.k];const di=D;const out=rOut(rk.k,rk.l,rk.m,rk.u)*C.G;
  const rows=[{k:'h',c:'sum',h:'<div class="selhd"><h4>'+T.n+'</h4><span class="tag">'+rk.u+'U · Kademe '+(rk.l-1)+'/'+(MAXLV-1)+(rk.br?' · ARIZALI':'')+'</span><button class="btn ghost" data-a="dback" style="min-height:30px;padding:0 10px">Geri</button></div>'
    +'<div class="stats"><div><small>Üretim</small>'+$$(out)+'/sn</div><div><small>Güç</small>'+fmt(rKW(rk.k,rk.l,rk.m,rk.u,rk.c&&rk.c[3]))+' kW</div><div><small>Ağ</small>'+fmt(rBW(rk.k,rk.l,rk.m,rk.u))+' Gb</div></div>'+svcHint(rk)}];
  {const M=mm(rk.k,rk.m),dv=CAT.devs[CAT.models[rk.k].l.indexOf(M)>=0?M.d:CAT.models[rk.k].l[CAT.models[rk.k].std].d];
   rows.push({k:'ds',c:'sum',h:'<div class="selhd"><h4>'+esc(dv.br+' '+dv.m)+'</h4><span class="tag">'+M.t+'</span></div><p class="muted" style="margin-top:4px">'+esc(dv.cls)+'<br>'+esc(dv.sp)+'<br>'+dv.u+'U · tipik '+dv.w+' W · azami '+dv.wx+' W · garanti '+dv.wy+' yıl · yıllık arıza %'+(dv.afr*M.f).toFixed(1)+'</p>'});}
  if(rk.br)rows.push({k:'r',c:'row',h:'<div class="i"><h4>Arıza: '+esc(partOf(rk).n)+'</h4><p>Onarılana kadar üretmez.</p></div><button class="btn red" data-a="rep" data-i="'+D+'"'+(S.cash<partCost(rk)?' disabled':'')+'>Onar<small>'+$$(partCost(rk))+'</small></button>'});
  {const cc=cOf(rk);const names=COMPN[rk.k];
   const crow=names.map((nm,i)=>{const t=cc[i],mx=i===3?PMAX:CMAX,cost=compCost(rk,i);
     let gain='';if(i<3&&cost){gain=' · +'+$$((rOut(rk.k,rk.l+1,rk.m,rk.u)-rOut(rk.k,rk.l,rk.m,rk.u))*C.G)+'/sn';}else if(i===3&&cost)gain=' · güç -%5';
     return '<div class="comp"><div class="ci2"><b>'+nm+'</b><span>'+compLabel(rk.k,i,t)+'</span><i><u style="width:'+Math.round(100*t/mx)+'%"></u></i></div>'+(cost?'<button class="btn" data-a="upc" data-i="'+D+'" data-c="'+i+'"'+(rk.br||S.cash<cost?' disabled':'')+'>'+compLabel(rk.k,i,t+1)+'<small>'+$$(cost)+gain+'</small></button>':'<span class="tag good">MAKS</span>')+'</div>';}).join('');
   rows.push({k:'cmp',c:'sum',h:'<div class="selhd"><h4>Donanım</h4><span class="muted">Bileşenleri tek tek yükselt</span></div>'+crow});}
  if(rk.l<MAXLV){
    const bt=['1','10','max'].map(n=>{const p=upPlan(rk,n);const g=(rOut(rk.k,p.l,rk.m,rk.u)-rOut(rk.k,rk.l,rk.m,rk.u))*C.G;
      return '<button class="btn" data-a="up" data-i="'+D+'" data-n="'+n+'"'+(S.cash<p.cost||!p.cnt?' disabled':'')+'>'+(n==='max'?'MAKS +'+p.cnt:'+'+n)+'<small>'+$$(p.cost)+' · +'+$$(g)+'/sn</small></button>';}).join('');
    rows.push({k:'u',c:'sum',h:'<div class="selhd"><h4>Dengeli yükselt</h4><span class="muted">Önce en geride kalan bileşen · geri ödeme ~'+dur(upCost(rk.k,rk.l,rk.m,rk.u)/Math.max(1e-9,(rOut(rk.k,rk.l+1,rk.m,rk.u)-rOut(rk.k,rk.l,rk.m,rk.u))*C.G*0.7))+'</span></div><div class="upr">'+bt+'</div>'});
  }
  {let tc=0;const it=TORDER.indexOf(rk.k);
    for(const k of TORDER){if(TORDER.indexOf(k)<=it||!unlocked(k)||tc>=3)continue;tc++;const p=tradePlan(rk,k);
      rows.push({k:'tr'+k,c:'row',h:'<div class="i"><h4>Takas: '+TYPES[k].n+'</h4><p>Yatırımının %80 i krediye döner. Yeni seviye '+p.l+'.</p></div><button class="btn vi" data-a="trade" data-i="'+D+'" data-k="'+k+'"'+(S.cash<p.pay?' disabled':'')+'>Takas<small>'+$$(p.pay)+'</small></button>'});}}
  rows.push({k:'s',c:'row',h:'<div class="i"><p>Sat: yatırımın yarısı geri döner.</p></div><button class="btn ghost" data-a="sell" data-i="'+D+'">Sat +'+$$(Math.floor(rk.inv*0.5))+'</button>'});
  patch(el,rows);
}

function renderPicker(el,i,st,cab){
  const free=cab.u-cabUsed(st,i);const cu=C.sites[S.cs];
  if(!PK.k||!unlocked(PK.k))PK.k=TORDER.find(unlocked)||'host';
  const rows=[{k:'h',c:'sum',h:'<div class="selhd"><h4>Cihaz ekle</h4><span class="muted">'+free+'U boş</span><button class="btn ghost" data-a="pkx" style="min-height:30px;padding:0 10px">Geri</button></div>'}];
  rows.push({k:'tabs',c:'sum',h:'<div class="pills pk">'+TORDER.map(k=>{const lk=!unlocked(k);return '<button data-a="pkt" data-k="'+k+'" class="'+(PK.k===k?'on':'')+(lk?' lk':'')+'"'+(lk?' disabled title="Ar-Ge: '+esc(resName(TYPES[k].req))+'"':'')+'>'+(lk?'🔒 ':'')+TYPES[k].n+'</button>';}).join('')+'</div>'});
  rows.push({k:'flt',c:'sum',h:'<input id="pkq" class="pkq" placeholder="Ara: marka, model, sınıf" autocomplete="off"><div class="pills">'+[['all','Hepsi'],['fit','Sığanlar'],['buy','Alabildiklerim']].map(f=>'<button data-a="pkf" data-f="'+f[0]+'" class="'+(PK.f===f[0]?'on':'')+'">'+f[1]+'</button>').join('')+'</div>'});
  const k=PK.k,T=TYPES[k],M=CAT.models[k];const q=(PK.q||'').toLowerCase().trim();
  const ok=v=>v?'<b class="okc">✓</b>':'<b class="nok">✗</b>';
  const list=[];
  M.l.forEach((m,mi)=>{
    const dv=CAT.devs[m.d];const u=devU(k,mi);const c=devCost(k,mi,u);const lk=m.r>rankIdx();
    const kw=rKW(k,1,mi,u),bw=rBW(k,1,mi,u),out=rOut(k,1,mi,u)*C.G;
    const fits=u<=free,afford=S.cash>=c;
    if(q&&!(dv.br+' '+dv.m+' '+dv.cls+' '+m.t).toLowerCase().includes(q))return;
    if(PK.f==='fit'&&!fits)return;if(PK.f==='buy'&&(!fits||!afford||lk))return;
    const okP=cu.supply-cu.load>=kw*cu.pue,okC=cu.cool-cu.kw>=kw,okN=cu.nc-cu.nd>=bw;
    list.push({mi,m,dv,u,c,lk,kw,bw,out,fits,afford,okP,okC,okN,score:(!lk&&fits&&okP&&okC&&okN?out/c:-1)});
  });
  const best=list.reduce((b,x)=>x.score>(b?b.score:0)&&x.afford?x:b,null);
  list.sort((a,b)=>(b.fits-a.fits)||(a.lk-b.lk)||(a.u-b.u)||(a.c-b.c));
  if(!list.length)rows.push({k:'none',c:'row',h:'<div class="i"><p class="muted">Bu filtreyle cihaz yok. Aramayı temizle veya "Hepsi"ni seç.</p></div>'});
  for(const x of list){
    const nfit=Math.floor(free/x.u),nbuy=Math.min(nfit,Math.floor(S.cash/x.c));
    let btn;
    if(x.lk)btn='<span class="tag">İtibar: '+RANKS[x.m.r]+'</span>';
    else if(!x.fits)btn='<span class="tag">'+x.u+'U sığmaz</span>';
    else btn='<div class="col"><button class="btn" data-a="pkadd" data-k="'+k+'" data-m="'+x.mi+'" data-n="1"'+(x.afford?'':' disabled')+'>+1<small>'+$$(x.c)+'</small></button>'
      +(nfit>1?'<button class="btn ghost" data-a="pkadd" data-k="'+k+'" data-m="'+x.mi+'" data-n="fill"'+(nbuy>1?'':' disabled')+'>Doldur ×'+Math.max(nbuy,nfit>nbuy?nbuy:nfit)+'<small>'+$$(x.c*Math.max(1,Math.min(nbuy,nfit)))+'</small></button>':'')+'</div>';
    const sub=esc(x.dv.cls)+'<br>'+x.u+'U · '+x.dv.w+' W · arıza %'+(x.dv.afr*x.m.f).toFixed(1)+'<br>Üretim '+$$(x.out)+'/sn · '+fmt(x.kw)+' kW · '+fmt(x.bw)+' Gbps<br>Güç '+ok(x.okP)+' Soğutma '+ok(x.okC)+' Ağ '+ok(x.okN);
    const pl=(!x.okP||!x.okC||!x.okN)&&x.fits&&!x.lk?planPrep(k):null;
    rows.push({k:'m'+x.mi,c:'row pkm'+(x.lk?' lock':''),h:thumb(k,x.dv.id)+'<div class="i"><h4>'+esc(x.dv.br+' '+x.dv.m)+(best&&best.mi===x.mi?' <span class="tag good">Önerilen</span>':'')+(x.mi===M.std?' <em>standart</em>':'')+'</h4><p>'+sub+'</p>'
      +(pl&&pl.ok?'<button class="btn alt" data-a="prep" data-k="'+k+'" style="margin-top:6px"'+(S.cash<pl.cost?' disabled':'')+'>Altyapıyı hazırla '+$$(pl.cost)+'</button>':'')+'</div>'+btn});
  }
  patch(el,rows);
}
function renderSel(){
  const el=$('#sel');const i=S.sel;el.classList.toggle('pin',i>=0);document.body.classList.toggle('selOpen',i>=0);el.classList.toggle('r',i>=0&&SIDE==='r');el.classList.toggle('l',i>=0&&SIDE==='l');if(i>=0)el.style.top=($('#hud').offsetHeight+8)+'px';else el.style.top='';
  Object.keys(FILL).forEach(k=>delete FILL[k]);Object.keys(TXT).forEach(k=>delete TXT[k]);
  if(i<0){el.textContent='';PK=null;PKS=-2;S.dsel=-1;return;}
  if(PKS!==i){PK=null;PKS=i;S.dsel=-1;}
  if(MV>=0&&MV!==i)MV=-1;
  const st=S.sites[S.cs];const cab=st.cab[i];
  if(!cab){
    const rows=[{k:'h',c:'sum',h:'<div class="selhd"><h4>Boş kare '+cabName(i)+'</h4><span class="muted">'+cabLoc(i)+' · Kabin kur</span><button class="btn ghost" data-a="desel" style="min-height:30px;padding:0 10px">✕</button></div><p class="muted" style="margin-top:6px">Önce bir kabin kur. Üretim kabinin içine koyduğun cihazlardan gelir. Kabin ne kadar büyükse o kadar çok cihaz alır.</p>'}];
    CABS.forEach((cd,ci)=>{const c=Math.ceil(cd.c*C.hw);const lk=cd.r>rankIdx();
      rows.push({k:'cb'+ci,c:'row'+(lk?' lock':''),h:'<div class="i"><h4>'+cd.n+' <em>'+cd.u+'U</em></h4><p>'+(lk?'İtibar: '+RANKS[cd.r]:cd.u+' birim yükseklik · '+Math.floor(cd.u/1)+' adet 1U cihaz alır')+'</p></div>'+(lk?'':'<button class="btn" data-a="buycab" data-s="'+ci+'"'+(S.cash<c?' disabled':'')+'>Kur<small>'+$$(c)+'</small></button>')});});
    patch(el,rows);return;
  }
  if(PK){renderPicker(el,i,st,cab);return;}
  if(S.dsel>=0&&st.racks[S.dsel]&&st.racks[S.dsel].t===i){renderDevCard(el,i,S.dsel,st);return;}
  S.dsel=-1;
  const di=tDevs(st,i);const used=cabUsed(st,i);const free=cab.u-used;
  let out=0,kw=0,bw=0,br=0;for(const d of di){const r=st.racks[d];if(r.br){br++;continue;}out+=rOut(r.k,r.l,r.m,r.u)*C.G;kw+=rKW(r.k,r.l,r.m,r.u,r.c&&r.c[3]);bw+=rBW(r.k,r.l,r.m,r.u);}
  const rows=[{k:'h',c:'sum',h:'<div class="selhd"><h4>Kabin '+cabName(i)+' <em style="opacity:.6;font-weight:500">'+cab.u+'U</em></h4><span class="muted" style="font-size:11px">'+cabLoc(i)+'</span><span class="tag">'+di.length+' cihaz'+(br?' · '+br+' arızalı':'')+'</span><button class="btn ghost" data-a="desel" style="min-height:30px;padding:0 10px">✕</button></div>'
    +'<div class="bar" style="margin:8px 0 4px"><i style="width:'+Math.round(used/cab.u*100)+'%;background:'+(free?'var(--cy,#4dd6e8)':'#ffb84a')+'"></i></div><div class="muted" style="font-size:12px">Kullanım '+used+' / '+cab.u+'U · boş '+free+'U</div>'
    +'<div class="stats"><div><small>Üretim</small>'+$$(out)+'/sn</div><div><small>Güç</small>'+fmt(kw)+' kW</div><div><small>Ağ</small>'+fmt(bw)+' Gb</div></div>'}];
  rows.push({k:'add',c:'row',h:'<div class="i"><h4>Cihaz ekle</h4><p>'+(free?'Boş '+free+'U. Kategoriden seç, tek tıkla ekle veya kabini doldur.':'Kabin dolu. Büyüt ya da başka kabin kur.')+'</p></div><button class="btn" data-a="addv"'+(free?'':' disabled')+'>Ekle</button>'});
  const ni=CABS.findIndex(x=>x.u>cab.u);
  if(ni>=0){const cd=CABS[ni];const c=Math.max(0,Math.ceil(cd.c*C.hw)-Math.floor(cab.inv*0.5));const lk=cd.r>rankIdx();
    rows.push({k:'cup',c:'row'+(lk?' lock':''),h:'<div class="i"><h4>Kabini büyüt: '+cd.u+'U</h4><p>'+(lk?'İtibar: '+RANKS[cd.r]:'Cihazlar yerinde kalır, eski kabinin yarı değeri düşülür.')+'</p></div>'+(lk?'':'<button class="btn alt" data-a="cabup"'+(S.cash<c?' disabled':'')+'>Büyüt<small>'+$$(c)+'</small></button>')});}
  if(di.length){
    const p1=di.reduce((a,d)=>{const r=st.racks[d];return r.br?a:a+upPlan(r,'1').cost;},0),p10=di.reduce((a,d)=>{const r=st.racks[d];return r.br?a:a+upPlan(r,'10').cost;},0);
    rows.push({k:'cup2',c:'sum',h:'<div class="selhd"><h4>Hepsini yükselt</h4><span class="muted">kabindeki tüm cihazlar</span></div><div class="upr"><button class="btn" data-a="upcab" data-n="1"'+(S.cash<1?' disabled':'')+'>+1<small>~'+$$(p1)+'</small></button><button class="btn" data-a="upcab" data-n="10">+10<small>~'+$$(p10)+'</small></button><button class="btn" data-a="upcab" data-n="max">MAKS<small>nakde göre</small></button></div>'});
  }
  for(const d of di.slice().sort((a,b)=>a-b)){const r=st.racks[d];const T=TYPES[r.k];const dv=CAT.devs[mm(r.k,r.m).d];
    rows.push({k:'d'+d,c:'row dv'+(r.br?' bad':''),h:thumb(r.k,r.m)+'<div class="i"><h4>'+esc(dv.m)+' <em>Sv '+r.l+' · '+r.u+'U</em></h4><p>'+T.n+(r.br?' · <b class="nok">ARIZALI: '+esc(partOf(r).n)+'</b>':' · '+$$(rOut(r.k,r.l,r.m,r.u)*C.G)+'/sn · '+fmt(rKW(r.k,r.l,r.m,r.u,r.c&&r.c[3]))+' kW')+'</p></div><button class="btn ghost" data-a="dsel" data-d="'+d+'">Aç</button>'});}
  rows.push(MV===i?{k:'mv',c:'row',h:'<div class="i"><h4>Taşıma modu</h4><p>Taşımak için tahtada boş bir kareye dokun. Dolu bir kareye dokunursan iki kabin yer değiştirir.</p></div><button class="btn ghost" data-a="mvx">Vazgeç</button>'}:{k:'mv',c:'row',h:'<div class="i"><h4>Taşı</h4><p>Kabini içindekilerle birlikte başka bir kareye taşı. Ücretsiz.</p></div><button class="btn" data-a="mv" data-i="'+i+'">Taşı</button>'});
  const sv=Math.floor((cab.inv+di.reduce((a,d)=>a+st.racks[d].inv,0))*0.5);
  rows.push({k:'sc',c:'row',h:'<div class="i"><p>Kabini ve içindekileri sat: yatırımın yarısı geri döner.</p></div><button class="btn ghost" data-a="sellcab">Sat +'+$$(sv)+'</button>'});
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
  if(sub==='net'){const s0=C.sites[S.cs];sm=kv('Hat kapasitesi',fmt(s0.up)+' Gbps'+(S.ev.some(e=>e.k==='cut'&&e.sid===S.cs)?' (kesinti: yarıya düştü)':''))+kv('Anahtar kapasitesi',fmt(s0.fab)+' Gbps')+kv('Kullanılabilir',fmt(C.nc)+' Gbps'+(s0.fab<s0.up?' · darboğaz: anahtar':' · darboğaz: hat'))+kv('Talep',fmt(C.nd)+' Gbps')+kv('Üretim çarpanı','%'+Math.round(C.nThr*100));}
  if(sub==='sec')sm=kv('Güvenlik seviyesi',secLv()+' / 6')+kv('Saldırı engelleme şansı','%'+Math.round(Math.min(0.9,0.12*nS('soc')+(secLv()>=4?0.25:0))*100));
  if(sub==='fac')sm=kv('Salon',HALLS[nb('hall')].join(' x ')+' kare')+kv('Tier',['Yok','I','II','III','IV'][nb('tier')])+kv('Salon sayısı',S.sites.filter(x=>!x.rg).length+' / 5')+kv('Bölge salonları',S.sites.filter(x=>x.rg).length)+kv('Müşteri kapasitesi',custMax());
  if(sub==='reg')sm=kv('Açık bölge',REGS.filter(r=>nb(r.id)).length+' / '+REGS.length)+kv('Gelir bonusu','+%'+Math.round(regSum('rev')*100))+kv('Müşteri slotu','+'+regSum('slots'));
  if(sub==='biz')sm=kv('Organik talep','%'+Math.round(C.orgF*100)+' kapasite')+kv('Satış temsilcisi',nS('sales'));
  if(S.sites.length>1&&(sub==='pow'||sub==='cool'||sub==='net'))sm=kv('Salon',esc(siteT(S.sites[S.cs])))+sm;
  const su=$('#isum');const sh='<div class="sum">'+sm+'</div>';if(su._h!==sh){su.innerHTML=sh;su._h=sh;}
  const rows=BUY.filter(b=>b.g===sub).map(it=>{
    const n=nb(it.id);const maxed=n>=it.max;const lk=it.lock&&it.lock();const c=maxed?0:bcost(it);
    let d=it.d;{const dn=CAT.infra[it.id];if(dn){const dv=CAT.devs[dn];d+=' · '+dv.name+' ('+dv.cls+')';}}
    if(it.id==='hall'&&!maxed)d='Sonraki boyut: '+HALLS[n+1].join(' x ')+' kare.';
    if(it.id==='site'&&!maxed)d='Bulunduğun şehirde ayrı güç, soğutma ve ağ altyapılı yeni salon açar. Arazi bedeli şehre göre değişir.';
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
  const sh='<div class="sum"><div class="k"><span>Maaş gideri</span><span>'+$$(C.sal)+'/sn</span></div><div class="k"><span>Elektrik gideri</span><span>'+$$(C.elec)+'/sn</span></div><div class="k"><span>İşletme (kira, lisans, vergi)</span><span>'+$$(C.ops)+'/sn</span></div></div>';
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
  if(S.r.auto1)rows.push({k:'aup',c:'row',h:'<div class="i"><h4>Otomatik yükseltme</h4><p><b>%15 yönetim ücreti.</b> Talebi karşılanamayan hizmetlerde, güç, soğutma ve ağ payı yeterliyse her hizmet türünden en verimli racki sırayla yükseltir.</p></div><button class="btn ghost" data-a="tgl" data-id="upg">'+(S.auto.upg?'Açık':'Kapalı')+'</button>'});
  if(S.r.auto1)rows.push({k:'aad',c:'row',h:'<div class="i"><h4>Otomatik rack ekleme</h4><p>Yükseltme yetmeyen ve talebi kapasiteyi aşan hizmetlere cihaz ekler. Kabin doluysa önce büyütür, olmazsa yeni kabin kurar.</p></div><button class="btn ghost" data-a="tgl" data-id="add">'+(S.auto.add?'Açık':'Kapalı')+'</button>'});
  if(S.r.auto1)rows.push({k:'ain',c:'row',h:'<div class="i"><h4>Otomatik altyapı</h4><p>Güç, soğutma veya ağ payı büyümeyi engelliyorsa gereken altyapıyı (en ucuz seçenekle) kendisi satın alır.</p></div><button class="btn ghost" data-a="tgl" data-id="infra">'+(S.auto.infra!==false?'Açık':'Kapalı')+'</button>'});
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
  {const cats=CAT.cats;setH('#mcatp',Object.keys(cats).map(k=>'<button data-a="cat" data-id="'+k+'" class="'+(CATSEL===k?'on':'')+'">'+cats[k]+'</button>').join(''));
   patch($('#mcat'),CAT.list.filter(d=>d.cat===CATSEL).map(d=>({k:d.id,c:'row',h:(window.__NOIMG?'':'<img class="th" alt="" loading="lazy" src="assets/dev/'+d.id+'.svg">')+'<div class="i"><h4>'+esc(d.name)+(d.u?' <em>'+d.u+'U</em>':'')+'</h4><p>'+esc(d.cls)+'<br>'+esc(d.sp)+'<br>'+(d.w?'tipik '+d.w+' W · azami '+d.wx+' W · ':'')+'garanti '+d.wy+' yıl · arıza %'+d.afr+' · liste fiyatı ~'+$$(d.p)+'</p></div>'})));}
  const st=$('#setl');
  patch(st,[{k:'set',c:'sum',h:'<div class="selhd"><h4>Ayarlar</h4></div><div class="upr" style="grid-template-columns:1fr 1fr"><button class="btn ghost" data-a="exp">Kaydı dışa aktar</button><button class="btn ghost" data-a="imp">Kaydı içe aktar</button><button class="btn ghost" data-a="snd">Ses: '+(S.snd?'açık':'kapalı')+'</button><button class="btn ghost" data-a="coedit">Şirket adı</button><button class="btn ghost" data-a="tutor">Eğitimi başlat</button><button class="btn ghost" data-a="rst">Sıfırla</button></div><p class="muted" style="margin-top:8px">Oyun bu tarayıcıya otomatik kaydedilir. Başka cihaza taşımak için dışa aktar.</p>'},
    {k:'stat',c:'sum',h:'<div class="selhd"><h4>İstatistikler</h4></div>'+[['Toplam kazanç',$$(S.total)],['Çözülen talep',S.stats.clicks],['Toplanan baloncuk',S.stats.bubbles],['Onarım',S.stats.repairs],['Engellenen saldırı',S.stats.blocked],['İmzalanan sözleşme',S.stats.signed],['Halka arz',S.ipos]].map(x=>'<div class="k" style="display:flex;justify-content:space-between;font:12px var(--fm);padding:2px 0"><span class="muted">'+x[0]+'</span><span>'+x[1]+'</span></div>').join('')}]);
}
let INVS=-1;
function renderInv(){
  Object.keys(FILL).forEach(k=>delete FILL[k]);Object.keys(TXT).forEach(k=>delete TXT[k]);
  const sites=INVS<0?S.sites:[S.sites[INVS]||S.sites[0]];const kv=(a,b)=>'<div class="k"><span>'+a+'</span><span>'+b+'</span></div>';
  setH('#invp',S.sites.length>1?'<button data-a="invs" data-i="-1" class="'+(INVS<0?'on':'')+'">Tüm salonlar</button>'+S.sites.map((s,i)=>'<button data-a="invs" data-i="'+i+'" class="'+(INVS===i?'on':'')+'">'+esc(siteT(s))+'</button>').join(''):'');
  $('#invp').hidden=S.sites.length<2;
  const grp={};let nR=0,cap=0,inv=0,kw=0,bw=0,out=0,brk=0,lv=0;
  for(const st of sites){const [c,r]=HALLS[st.b.hall|0];cap+=c*r;
    for(const rk of st.racks){if(!rk)continue;nR++;inv+=rk.inv;lv+=rk.l;if(rk.br)brk++;
      const M=CAT.models[rk.k],mi=rk.m===undefined?M.std:rk.m,key=rk.k+':'+mi;const g2=grp[key]||(grp[key]={k:rk.k,mi,n:0,l:0,o:0,kw:0,inv:0,br:0});
      g2.n++;g2.l+=rk.l;g2.inv+=rk.inv;if(rk.br)g2.br++;else{g2.o+=rOut(rk.k,rk.l,rk.m,rk.u)*C.G;g2.kw+=rKW(rk.k,rk.l,rk.m,rk.u,rk.c&&rk.c[3]);kw+=rKW(rk.k,rk.l,rk.m,rk.u,rk.c&&rk.c[3]);bw+=rBW(rk.k,rk.l,rk.m,rk.u);out+=rOut(rk.k,rk.l,rk.m,rk.u)*C.G;}}}
  const own=(it)=>PS.has(it.id)?sites.reduce((s,t)=>s+(t.b[it.id]|0),0):(S.b[it.id]|0);
  let infV=0;const irows=[];
  for(const it of BUY){const n=own(it);if(!n)continue;let sp=0;
    if(PS.has(it.id)){for(const st of sites){const m=st.b[it.id]|0;for(let j=0;j<m;j++)sp+=it.c(j);}}else for(let j=0;j<n;j++)sp+=it.c(j);
    infV+=sp;const dn=CAT.infra[it.id],dv=dn&&CAT.devs[dn];const dk=DEVKW[it.id];
    irows.push({k:'i'+it.id,c:'row',h:'<div class="i"><h4>'+it.n+' <em>x'+n+'</em></h4><p>'+(dv?esc(dv.name)+' · '+esc(dv.cls)+'<br>':'')+(dk?'Çekilen güç '+fmt(dk*n)+' kW · ':'')+'Yatırım '+$$(sp)+'</p></div>'});}
  const rows=[{k:'sum',c:'sum',h:'<div class="selhd"><h4>Envanter</h4><span class="tag">'+nR+' / '+cap+' rack</span></div>'+kv('Toplam rack seviyesi',fmt(lv))+kv('Rack yatırımı',$$(inv))+kv('Satış değeri (%50)',$$(Math.floor(inv*0.5)))+kv('Altyapı yatırımı',$$(infV))+kv('Rack gücü',fmt(kw)+' kW')+kv('Rack ağ talebi',fmt(bw)+' Gbps')+kv('Rack üretimi',$$(out)+'/sn')+kv('Arızalı rack',brk)}];
  const keys=Object.keys(grp).sort((a,b)=>grp[b].inv-grp[a].inv);
  rows.push({k:'h1',c:'sum',h:'<div class="selhd"><h4>Rackler</h4><span class="muted">model bazında</span></div>'+(keys.length?'':'<p class="muted">Henüz rack yok.</p>')});
  for(const key of keys){const x=grp[key],M=CAT.models[x.k],m=M.l[x.mi],dv=CAT.devs[m.d];
    rows.push({k:'r'+key,c:'row',h:'<div class="i"><h4>'+esc(dv.br+' '+dv.m)+' <em>x'+x.n+'</em></h4><p>'+TYPES[x.k].n+' · '+m.t+(x.br?' · <b class="nok">'+x.br+' arızalı</b>':'')+'<br>Ortalama seviye '+(x.l/x.n).toFixed(1)+' · '+fmt(x.kw)+' kW · üretim '+$$(x.o)+'/sn<br>Yatırım '+$$(x.inv)+' · '+dv.u+'U · garanti '+dv.wy+' yıl</p></div>'});}
  rows.push({k:'h2',c:'sum',h:'<div class="selhd"><h4>Altyapı</h4><span class="muted">satın alınanlar</span></div>'+(irows.length?'':'<p class="muted">Henüz altyapı satın alınmadı.</p>')});
  const brows=[];
  S.sites.forEach((st,si)=>{if(INVS>=0&&INVS!==si)return;st.racks.forEach((rk,i)=>{if(!rk||!rk.br)return;const M=CAT.models[rk.k],m=M.l[rk.m===undefined?M.std:rk.m],dv=CAT.devs[m.d],c=partCost(rk);
    brows.push({k:'b'+si+'_'+i,c:'row',h:'<div class="i"><h4>'+esc(dv.br+' '+dv.m)+'</h4><p>'+esc(siteT(st))+' · '+cabLoc(i,st)+' · '+esc(partOf(rk).n)+'<br>Parça bedeli '+$$(c)+'</p></div><button class="btn red" data-a="repi" data-s="'+si+'" data-i="'+i+'"'+(S.cash<c?' disabled':'')+'>Onar<small>'+$$(c)+'</small></button>'});});});
  const hb=[{k:'hb',c:'sum',h:'<div class="selhd"><h4>Arızalı rackler</h4><span class="tag">'+brows.length+'</span>'+(brows.length?'<button class="btn red" data-a="repall" style="min-height:30px;padding:0 10px">Hepsi '+$$(repairTotal())+'</button>':'')+'</div>'+(brows.length?'':'<p class="muted">Arıza yok.</p>')}];
  const prow=[{k:'hp',c:'sum',h:'<div class="selhd"><h4>Yedek parça listesi</h4><span class="muted">fiyatlar rack değerine bağlı</span></div><p class="muted" style="font-size:12px">Parça bedeli rack yatırımının bir kesridir. Yedek parça deposu ve teknisyenler bedeli düşürür. Aşağıdaki aralık sahip olduğun racklere göredir.</p>'}];
  for(const p of CAT.parts.concat([CAT.partx.water,CAT.partx.gen])){
    const own=[];for(const st of sites)for(const rk of st.racks)if(rk&&(!p.t||p.t.includes(rk.k)))own.push(Math.ceil(Math.max(2,rk.inv*p.f)*C.hw*(1-0.08*Math.min(5,S.b.spare|0))*Math.pow(0.97,nS('tech'))));
    const rg=own.length?$$(Math.min(...own))+(Math.max(...own)>Math.min(...own)?' ila '+$$(Math.max(...own)):''):'sahip olunan rack yok';
    prow.push({k:'p'+p.id,c:'row'+(own.length?'':' lock'),h:'<div class="i"><h4>'+esc(p.n)+'</h4><p>'+esc(p.sp)+(p.t?'<br>Geçerli: '+p.t.map(k=>TYPES[k].n).join(', '):'')+'<br>Rack değerinin %'+(p.f*100).toFixed(1)+' · '+rg+'</p></div>'});}
  patch($('#invl'),rows.concat(hb,brows,irows,prow));
}
const RENDER={inv:renderInv,floor:renderFloor,infra:renderInfra,res:renderRes,cust:renderCust,staff:renderStaff,menu:renderMenu};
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
let PICKC='ist';
const lv=(v,lo,hi,a,b,c)=>v<=lo?[a,1]:v>=hi?[c,-1]:[b,0];
function cityTags(c){
  const el=c.el<=.9?['Ucuz elektrik',1]:c.el>=1.25?['Pahalı elektrik',-1]:['Orta elektrik',0];
  const cl=c.tb<=-2?['Soğuk iklim',1]:c.tb>=4?['Çok sıcak',-1]:c.tb>=2?['Sıcak iklim',-1]:['Ilıman iklim',0];
  const ix=c.ixm>=1.3?['Güçlü IX',1]:c.ixm<=.85?['Zayıf IX',-1]:['Orta IX',0];
  const sb=c.sub>=1.3?['Çok kablo',1]:c.sub<=.85?['Az kablo',-1]:['Orta kablo',0];
  const ld=c.land<=.8?['Ucuz arazi',1]:c.land>=1.5?['Pahalı arazi',-1]:['Orta arazi',0];
  const gr=c.gr>=1.3?['Dalgalı şebeke',-1]:c.gr<=.7?['Sağlam şebeke',1]:null;
  const q=c.quake>=.9?['Deprem riski',-1]:null;
  return [el,cl,ix,sb,ld,gr,q].filter(Boolean).map(t=>'<span class="cpill '+(t[1]>0?'good':t[1]<0?'bad':'')+'">'+t[0]+'</span>').join('');
}
function cityCard(c,act){
  return '<div class="city'+(act?' on':'')+'" data-a="pickcity" data-id="'+c.id+'"><div class="ch"><b>'+esc(c.n)+'</b><span>'+esc(c.ct)+' · '+esc(c.ix)+'</span></div><div class="cpills">'+cityTags(c)+'</div><p>'+esc(c.fact)+'</p></div>';
}
function setHome(id){
  if(!CITIES.some(c=>c.id===id))return;S.city=id;for(const st of S.sites)if(!st.rg)st.city=id;layoutDirty=true;calc();render(true);
}
function showWelcome(){
  PICKC=S.city||'ist';
  modal('<h2>Rack İmparatorluğu</h2><p>Küçük bir garajdan dünyanın en büyük veri merkezi şirketine. Şirketine bir isim ver ve ilk şehrini seç. Şehir; elektrik, iklim, internet bağlantısı ve risklerini belirler. Sonra yeni şehirler açabilirsin.</p><input id="coin" maxlength="24" placeholder="Örn. Garaj Veri Merkezi" autocomplete="off"><div class="cities" id="cities">'+CITIES.map(c=>cityCard(c,c.id===PICKC)).join('')+'</div><div class="btns"><button class="btn" data-a="welcome">Başla</button></div><div class="btns" style="margin-top:6px"><button class="btn ghost" data-a="welskip">Rehberi atla</button></div>');
  setTimeout(()=>{const i=$('#coin');if(i)i.focus();},50);
}
function cityInfo(){
  const st=S.sites[S.cs],c=CITY(st.city);const hs=hallsOf(c.id);
  const rows=hs.map(h=>{const i=S.sites.indexOf(h);const sc=C.sites[i]||{};return '<div class="hrow"><b>'+esc(h.n)+'</b><span>'+h.cab.filter(Boolean).length+' kabin · '+h.racks.filter(Boolean).length+' cihaz · '+fmt(sc.kw||0)+' kW · ağ '+fmt(sc.up||0)+' Gbps</span></div>';}).join('');
  const fx=[['Elektrik faturası','x'+c.el.toFixed(2)],['İklim','taban '+(c.tb>0?'+':'')+c.tb+' °C, PUE '+(c.tb>0?'+':'')+(0.02*c.tb).toFixed(2)],['IP transit ve IXP bant genişliği','x'+c.ixm.toFixed(2)],['Karanlık fiber ve denizaltı kablo','x'+c.sub.toFixed(2)],['Salon ve arazi maliyeti','x'+c.land.toFixed(2)],['Şebeke kesintisi ihtimali','x'+c.gr.toFixed(2)],['Deprem ihtimali',c.quake?'x'+c.quake.toFixed(1):'yok']].map(r=>'<div class="hrow"><span>'+r[0]+'</span><b>'+r[1]+'</b></div>').join('');
  modal('<h2>'+esc(c.n)+' <small>'+esc(c.ct)+'</small></h2><div class="cpills">'+cityTags(c)+'</div><p>'+esc(c.fact)+'</p><p class="muted">Bağlantı: '+esc(c.ix)+(S.city===c.id?' · Ana şehrin':'')+'</p>'+fx+'<h3 class="hh">Salonlar</h3>'+rows+'<div class="btns"><button class="btn" data-a="mx">Kapat</button></div>');
}
const COACH=[
 {tab:'floor',sel:'.stage',t:'Salon',d:'Burası veri merkezin. Boş bir kareye dokun ve kabin kur. Kabinin içine cihaz eklersin: kategori seç, modeli seç, tek tıkla ekle. Dolu kabin kare üstünde U kullanımını gösterir.'},
 {tab:'floor',sel:'.tools',t:'Hızlı işlemler',d:'Destek talebi çözerek anında nakit kazanırsın. Overclock 15 saniye geliri 1.5 katına çıkarır. NOC panosu ve Tesis kesiti de burada.'},
 {tab:'floor',sel:'#layers',t:'Katmanlar',d:'Güç, soğutma, ağ ve yangın katmanlarında hatları ve darboğazları görürsün. Uyarı varsa önce buraya bak.'},
 {tab:'floor',sel:'#feed',t:'Akış',d:'Olaylar, uyarılar, danışman önerileri ve günlük mesajlar burada akar. Olay kartlarındaki düğmeyle hemen müdahale edebilirsin.'},
 {tab:'floor',sel:'.gauges',t:'Göstergeler',d:'Güç, ısı, ağ ve doluluk. Biri kırmızıya dönerse üretimin düşer. Doluluk, müşteri artı organik talebi gösterir.'},
 {tab:'infra',sel:'#n-infra',t:'Altyapı',d:'Güç, soğutma, ağ (hatlar ve anahtarlar), yangın, güvenlik ve tesis satın alımları. Cihaz eklemeden önce kapasiteyi aç. Üstteki sekmelerden salonlarını ve açtığın dünya bölgelerini ayrı ayrı yönetirsin.'},
 {tab:'res',sel:'#n-res',t:'Ar-Ge',d:'Ar-Ge puanı harcayarak yeni rack tipleri, soğutma ve ağ seçenekleri açarsın. Puanı laboratuvar ve mühendislerle artır.'},
 {tab:'cust',sel:'#n-cust',t:'Müşteriler',d:'Gelen teklifleri imzala, kapasiteni doldursunlar. Her müşterinin hizmet tipi, SLA ve güvenlik şartı vardır.'},
 {tab:'staff',sel:'#n-staff',t:'Kadro',d:'Teknisyen arızaları onarır, mühendis Ar-Ge üretir, analist saldırıları durdurur, satış temsilcisi teklif getirir. Maaşlar gidere yazılır.'},
 {tab:'inv',sel:'#n-inv',t:'Envanter',d:'Sahip olduğun cihazlar, altyapı, arızalı cihazların parça bedelleri ve yedek parça fiyat listesi burada.'},
 {tab:'menu',sel:'#n-menu',t:'Menü',d:'Görevler, halka arz, başarımlar, cihaz kataloğu ve ayarlar. Şirket adını değiştirebilir, eğitimi tekrar başlatabilirsin.'},
 {tab:'floor',sel:'.stage',t:'İlk hedefin',d:'Bir boş kareye kabin kur, içine cihaz ekle, destek talebine dokunarak nakit topla, ilk müşteri sözleşmeni imzala. Bol şans!'}
];
function coachShow(){
  const el=$('#coach');document.querySelectorAll('.coachHi').forEach(x=>x.classList.remove('coachHi'));
  if(S.onb<1||S.onb>COACH.length){const fin=S.onb>COACH.length;if(fin){S.onb=99;toast('Rehber tamamlandı. İyi şanslar, '+(S.co||'patron')+'!','gold');}el.hidden=true;document.body.classList.remove('coachOn');save();return;}
  const st=COACH[S.onb-1];$('#noc').classList.remove('open');$('#fac').classList.remove('open');
  if(S.tab!==st.tab)setTab(st.tab);
  document.body.classList.add('coachOn');el.hidden=false;const n=COACH.length,last=S.onb===n;
  el.innerHTML='<div class="cs">Adım '+S.onb+' / '+n+'</div><h4>'+st.t+'</h4><p>'+st.d+'</p><div class="cb"><button class="btn ghost" data-a="coskip">Atla</button>'+(S.onb>1?'<button class="btn ghost" data-a="coback">Geri</button>':'')+'<button class="btn" data-a="conext">'+(last?'Bitir':'İleri')+'</button></div>';
  const t=document.querySelector(st.sel);if(t){t.classList.add('coachHi');if(t.scrollIntoView)t.scrollIntoView({block:'nearest'});}
}
function doIPO(){
  const g=ipoGain();if(g<1)return;
  const f=fresh();f.shares=S.shares+g;f.ipos=S.ipos+1;f.ach=S.ach;f.stats=S.stats;f.total=S.total;f.snd=S.snd;f.daily=S.daily;f.dq=S.dq;f.tut=false;f.co=S.co;f.onb=99;
  f.cash=200+500*f.shares;S=f;calc();layoutDirty=true;closeModal();setTab('floor');save();
  toast('Halka arz tamam. Yeni başlangıç, kalıcı gelir çarpanıyla.','gold');
}
function act(a,d,e){
  switch(a){
    case 'tab':setTab(d.id);break;
    case 'invs':INVS=+d.i;renderInv();break;
    case 'repi':repair(+d.i,S.sites[+d.s]);renderInv();break;
    case 'facfull':{const f=$('#fac');f.classList.toggle('full');const on=f.classList.contains('full');if(on)f.style.top='6px';else f.style.top=($('#hud').offsetHeight+8)+'px';break;}
    case 'desel':MV=-1;S.sel=-1;renderSel();break;
    case 'goals':modal('<h2>Yol haritası</h2><div class="gl">'+GOALS.map((g,i)=>'<div class="gi '+(i<(S.goal|0)?'done':i===(S.goal|0)?'cur':'')+'"><b>'+(i<(S.goal|0)?'✓ ':(i+1)+'. ')+esc(g.n)+'</b><span>'+esc(g.d)+'</span></div>').join('')+'</div><div class="btns"><button class="btn" data-a="mx">Kapat</button></div>');break;
    case 'vw':{S.vw=S.vw||{};S.vw[d.k]=vwOn(d.k)?0:1;hallToggles();break;}
    case 'zoom':if(d.z==='l')rotate(-1);else if(d.z==='r')rotate(1);else{if(d.z==='0'){CAM.tang=Math.round(CAM.tang/(2*Math.PI))*2*Math.PI;}setZoom(d.z==='in'?CAM.lv+1:d.z==='out'?CAM.lv-1:0);}break;
    case 'layer':LAYER=d.l;layoutDirty=true;renderLayers();break;
    case 'fac':S.sel=-1;renderSel();$('#noc').classList.remove('open');{const f=$('#fac');f.style.top=($('#hud').offsetHeight+8)+'px';f.classList.add('open');}break;
    case 'facx':$('#fac').classList.remove('open');break;
    case 'noc':$('#fac').classList.remove('open');S.sel=-1;renderSel();$('#noc').style.top=($('#hud').offsetHeight+8)+'px';$('#noc').classList.add('open');drawNoc();break;
    case 'nocx':$('#noc').classList.remove('open');break;
    case 'dis':{if(d.dk)DIS[d.dk]=1;renderFloor();break;}
    case 'sub':S.sub=d.id;render(true);break;
    case 'buy':buyItem(d.id);break;
    case 'stf':hire(d.id);break;
    case 'task':doTask(d.id);break;
    case 'res':doRes(d.id,d.q==='1');break;
    case 'buycab':buyCab(S.sel,+d.s);break;
    case 'cabup':cabUp(S.sel);break;
    case 'sellcab':sellCab(S.sel);break;
    case 'upcab':upCab(S.sel,d.n);break;
    case 'dsel':S.dsel=+d.d;renderSel();$('#sel').scrollTop=0;break;
    case 'dback':S.dsel=-1;renderSel();$('#sel').scrollTop=0;break;
    case 'addv':PK={k:null,f:'all',q:''};renderSel();$('#sel').scrollTop=0;break;
    case 'pkx':PK=null;renderSel();$('#sel').scrollTop=0;break;
    case 'pkt':if(PK){PK.k=d.k;renderSel();}break;
    case 'pkf':if(PK){PK.f=d.f;renderSel();}break;
    case 'pkadd':if(PK){const n=placeDev(S.sel,d.k,d.m===undefined?undefined:+d.m,d.n==='fill'?'fill':+d.n);if(n>1)toast(n+' cihaz eklendi.','good');}break;
    case 'cat':CATSEL=d.id;renderMenu();break;
    case 'up':upgrade(+d.i,d.n);break;
    case 'sell':sellRack(+d.i);break;
    case 'mv':MV=+d.i;renderSel();break;
    case 'mvx':MV=-1;renderSel();break;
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
    case 'upc':upComp(+d.i,+d.c);break;
    case 'pickcity':{PICKC=d.id;document.querySelectorAll('#cities .city').forEach(e=>e.classList.toggle('on',e.dataset.id===PICKC));break;}
    case 'cityinfo':cityInfo();break;
    case 'exp':{const s=btoa(unescape(encodeURIComponent(ser())));
      modal('<h2>Kaydı dışa aktar</h2><p>Bu metni kopyala ve güvenli bir yere yapıştır.</p><textarea id="ta" readonly>'+s+'</textarea><div class="btns"><button class="btn ghost" data-a="mx">Kapat</button><button class="btn" data-a="cpy">Kopyala</button></div>');break;}
    case 'cpy':{const t=$('#ta');t.select();try{navigator.clipboard.writeText(t.value);toast('Kopyalandı.','good');}catch(x){toast('Metni elle seçip kopyala.');}break;}
    case 'imp':modal('<h2>Kaydı içe aktar</h2><p>Dışa aktardığın metni yapıştır. Mevcut ilerleme değişir.</p><textarea id="ta"></textarea><div class="btns"><button class="btn ghost" data-a="mx">Vazgeç</button><button class="btn" data-a="impgo">Yükle</button></div>');break;
    case 'impgo':{try{const s=parse(decodeURIComponent(escape(atob($('#ta').value.trim()))));if(!s)throw 0;S=s;calc();layoutDirty=true;closeModal();setTab('floor');save();toast('Kayıt yüklendi.','good');}catch(x){toast('Geçersiz kayıt metni.','bad');}break;}
    case 'rst':modal('<h2>Sıfırla</h2><p>Tüm ilerleme silinir, hisseler ve başarımlar dahil. Bu geri alınamaz.</p><div class="btns"><button class="btn ghost" data-a="mx">Vazgeç</button><button class="btn red" data-a="rstgo">Her şeyi sil</button></div>');break;
    case 'rstgo':S=fresh();calc();layoutDirty=true;closeModal();setTab('floor');save();showWelcome();break;
    case 'claim':{const g=+d.v;S.cash+=g;S.daily.day=d.day;closeModal();toast('Günlük ödül: +'+$$(g),'gold');beep(800,0.1);break;}
    case 'ok':closeModal();break;
    case 'welcome':case 'welskip':{if(S.onb===0&&S.sites.length===1)setHome(PICKC);const v=($('#coin')?$('#coin').value:'').replace(/[\u0000-\u001f<>]/g,'').trim().slice(0,24);S.co=v||'Garaj Veri Merkezi';closeModal();S.onb=a==='welskip'?99:1;hud();if(S.onb===1)coachShow();else toast('Hoş geldin, '+S.co+'. Menüden eğitimi istediğin zaman başlatabilirsin.','gold');save();break;}
    case 'conext':S.onb++;coachShow();break;
    case 'coback':S.onb=Math.max(1,S.onb-1);coachShow();break;
    case 'coskip':S.onb=99;coachShow();break;
    case 'tutor':S.onb=1;S.tut=false;coachShow();break;
    case 'coedit':modal('<h2>Şirket adı</h2><input id="coin" maxlength="24" autocomplete="off" value="'+esc(S.co||'')+'"><div class="btns"><button class="btn ghost" data-a="mx">Vazgeç</button><button class="btn" data-a="cosave">Kaydet</button></div>');break;
    case 'cosave':{const v=($('#coin').value||'').replace(/[\u0000-\u001f<>]/g,'').trim().slice(0,24);if(v)S.co=v;closeModal();hud();save();break;}
  }
}
document.addEventListener('input',e=>{if(e.target&&e.target.id==='pkq'&&PK){PK.q=e.target.value;renderSel();}});
document.addEventListener('keydown',e=>{
  if(e.ctrlKey||e.metaKey||e.altKey||e.key.length!==1&&e.key!=='Escape')return;const tg=e.target;if(tg&&/INPUT|TEXTAREA|SELECT/.test(tg.tagName))return;
  if(S.tab==='floor'&&!$('#modal').classList.contains('on')){if(e.key>='0'&&e.key<='3'){if(e.key==='0')CAM.tang=Math.round(CAM.tang/(2*Math.PI))*2*Math.PI;setZoom(+e.key);e.preventDefault();}else if(e.key==='q'||e.key==='Q'){rotate(-1);}else if(e.key==='e'||e.key==='E'){rotate(1);}else if(e.key==='+'||e.key==='='){setZoom(CAM.lv+1);}else if(e.key==='-'||e.key==='_'){setZoom(CAM.lv-1);}}
});
document.addEventListener('keydown',e=>{if((e.key==='ArrowLeft'||e.key==='ArrowRight')&&!e.ctrlKey&&!e.metaKey&&!e.altKey){const tg=e.target;if(tg&&/INPUT|TEXTAREA|SELECT/.test(tg.tagName))return;if(S.tab==='floor'&&!$('#modal').classList.contains('on')){rotate(e.key==='ArrowLeft'?-1:1);e.preventDefault();}}});
document.addEventListener('keydown',e=>{if(e.key==='Escape'){$('#noc').classList.remove('open');$('#fac').classList.remove('open');if(S.sel>=0){S.sel=-1;renderSel();}}});
document.addEventListener('click',e=>{
  const b=e.target.closest('[data-a]');if(!b||b.disabled)return;
  if(b.id==='modal')return;PRESS=false;act(b.dataset.a,b.dataset,e);hud();
});
$('#modal').addEventListener('click',e=>{if(e.target.id==='modal'&&S.onb!==0)closeModal();});
document.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target&&e.target.id==='coin'){const b=document.querySelector('#mbox [data-a=welcome],#mbox [data-a=cosave]');if(b)b.click();}});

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
  if(S.onb===0)showWelcome();else if(S.onb>=1&&S.onb<99)coachShow();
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
if(window.__RACK_TEST)window.__T={offerLock,nb,RES,get RESM(){return RESM},STAFF,repairAll,autoSign,toastLog:()=>TL,get S(){return S},get C(){return C},setHome,CITIES,CITY,evW,step,act,calc,genOffer,startEv,render,hud,buyItem,placeDev,buyCab,cabUp,sellCab,upCab,tileAggs,tDevs,cabUsed,devU,devCost,CABS,moveRack,autoUp,upgrade,signOffer,doRes,hire,planPrep,prepInfra,tradePlan,tradeIn,switchSite,genQuests,qClaim,claimable,qProg,cashPerRP,updSeason,get SEAS(){return SEAS},ser,parse,SEASONS,doIPO,checkAch,BUY,renderSel,TYPES};
if(window.claude?.hot?.ready)window.claude.hot.ready(start);else start(window.claude?.hot?.data??{});
})();
