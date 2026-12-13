const {JSDOM}=require('jsdom');const fs=require('fs');
const root=require('path').join(__dirname,'..');
let h=fs.readFileSync(root+'/index.html','utf8');
h=h.replace('<link rel="stylesheet" href="style.css">','<style>'+fs.readFileSync(root+'/style.css','utf8')+'</style>').replace('<script src="catalog.js"></script>',()=>'<script>'+fs.readFileSync(root+'/catalog.js','utf8')+'</script>').replace('<script src="game.js"></script>',()=>'<script>'+fs.readFileSync(root+'/game.js','utf8')+'</script>');
const legacy=JSON.stringify({v:1,cash:5000,rp:100,rep:50,t:900,run:1e5,total:1e5,shares:0,ipos:0,racks:Array.from({length:60},(_,i)=>i<3?{k:'host',l:5,br:false,inv:300}:null),b:{trafo:3,crac:2,hall:2,tier:1,transit:1,mkt:2},r:{virt:1,aisle:1},st:{tech:1},offers:[{id:'o1',s:'ec',name:'Eski Pazar',nd:2,mult:1.2,sla:.85,fee:100,exp:99999}],cust:[{id:'c1',name:'Eski Oyun',s:'gm',nd:1,mult:1.4,sla:.88,sat:70}],ev:[],ach:{},stats:{clicks:3},temp:25,last:Date.now()-60000,lastNet:10,lastRp:0.1,daily:{day:'2020-1-1',streak:2}});
const errs=[];let fail=0;const ok=(c,m)=>{if(!c){console.log('ASSERT FAIL:',m);fail=1;}};
const dom=new JSDOM(h,{runScripts:'dangerously',pretendToBeVisual:true,url:'https://x.test/',beforeParse(w){w.__RACK_TEST=true;w.__NOIMG=true;
 w.HTMLCanvasElement.prototype.getContext=()=>new Proxy({},{get:(t,k)=>k==='measureText'?()=>({width:5}):(k==='createLinearGradient'||k==='createRadialGradient')?()=>({addColorStop(){}}):()=>{},set:()=>true});
 w.localStorage.setItem('rack_imparatorlugu_v1',legacy);
 w.addEventListener('error',e=>errs.push('ERR '+e.message));}});
const w=dom.window;
setTimeout(()=>{try{
 const T=w.__T;let S=T.S;
 console.log('legacy: sites',S.sites.length,'cs',S.cs,'racks',S.racks.filter(Boolean).length,'trafo(site)',S.sites[0].b.trafo,'hall',S.sites[0].b.hall,'global tier',S.b.tier,'offerK',S.offers[0].k,'custK',S.cust[0].k,'dq',S.dq.list.length);
 ok(S.sites.length===1&&S.sites[0].b.trafo===3,'eski kayıt göç etmedi');
 console.log('season',T.SEAS.list.map(s=>s.id).join(','));
 S.cash=1e12;S.rp=0;
 // multi-site
 T.buyItem('site');T.buyItem('site');console.log('sites',T.S.sites.length);ok(T.S.sites.length===3,'site satın alma');
 T.switchSite(1);S=T.S;console.log('cs',S.cs,'racks alias ok',S.racks===S.sites[1].racks);
 S.r.virt=1;S.r.asic=1;S.r.san=1;S.r.peer=1;S.r.cdn=1;S.r.gpu=1;S.r.solar=1;
 const pl=T.planPrep('vps');console.log('prep vps',pl.ok,pl.cost,pl.buys.length);
 T.prepInfra('vps');
 T.buyCab(0,0);T.buyCab(2,0);ok(S.sites[S.cs].cab[0]&&S.sites[S.cs].cab[0].u===12,'kabin satin alinir');
 const nv=T.placeDev(0,'vps',undefined,4);ok(nv===4,'4 vps cihazi eklenir '+nv);
 T.placeDev(2,'gpu');T.prepInfra('gpu');T.placeDev(2,'gpu');
 const rk=S.racks.find(r=>r&&r.k==='vps');const rix=S.racks.indexOf(rk);for(let i=0;i<3;i++)T.upgrade(rix,'10');
 const tp=T.tradePlan(rk,'store');console.log('trade',tp.pay.toFixed(0),'lvl',tp.l);T.tradeIn(rix,'store');console.log('after trade',S.racks[rix].k,S.racks[rix].l);
 // research quick
 S.rp=1;const before=S.cash;T.doRes('hv',true);console.log('quick research hv',!!S.r.hv,'cashpaid',(before-S.cash).toFixed(0));
 T.switchSite(0);
 T.buyCab(5,0);for(const k of Object.keys(w.__T.TYPES))T.placeDev(5,k);
 for(let i=0;i<3000;i++){T.step(0.2);if(i%500==0)for(const o of S.offers)T.signOffer(o.id);}
 for(const k of ['outage','heat','ddos','cut','fire','fail','ransom','vip','audit','grant']){T.startEv(k);}
 for(let i=0;i<600;i++)T.step(0.2);
 console.log('C.sites',T.C.sites.map(s=>s.n+':'+s.q.toFixed(2)).join(' '),'net',T.C.net.toFixed(1),'svc',Object.keys(T.C.svc).length);
 for(const tab of ['floor','infra','res','cust','staff','menu']){w.document.querySelector('#n-'+tab).click();T.render(true);T.hud();}
 // quests
 T.genQuests();const q=T.S.dq.list;console.log('quests',q.map(x=>x.id+':'+x.t).join(' '));
 S.stats.clicks+=999;S.stats.bubbles+=9;S.stats.repairs+=99;S.stats.signed+=9;S.stats.ups+=99;S.stats.res+=9;S.stats.blocked+=9;S.total+=1e12;
 console.log('claimable',T.claimable());T.S.dq.list.forEach((x,i)=>T.qClaim(i));console.log('claimed',T.S.dq.list.every(x=>x.claimed));
 // katalog: model seçimi, anahtar kapasitesi, eski kayıt devri
 {S=T.S;S.cash=1e12;S.rep=500;for(const k of ['virt','san'])S.r[k]=1;S.cs=0;S.racks=S.sites[0].racks;
  const ft=S.sites[0].cab.findIndex(c=>!c);T.buyCab(ft,2);T.placeDev(ft,'store',4);const nr=S.racks.find(r=>r&&r.t===ft&&r.k==='store');
  ok(nr&&nr.m===4&&nr.k==='store'&&nr.u===2,'model ile cihaz eklenir');
  T.placeDev(ft,'host');const std=S.racks.find(r=>r&&r.t===ft&&r.k==='host');ok(std&&std.m===undefined,'standart model alan yazmaz');
  {const cab=S.sites[0].cab[ft];const before=T.cabUsed(S.sites[0],ft);const n=T.placeDev(ft,'store',2,999);ok(T.cabUsed(S.sites[0],ft)<=cab.u,'kabin kapasitesi asilmaz '+T.cabUsed(S.sites[0],ft)+'/'+cab.u);
   ok(T.placeDev(ft,'qnt')===0,'sigmayan cihaz eklenmez');}
  S.cash=Math.max(S.cash,1e12);const keep=S.sites[0].b.transit|0;for(let i=0;i<8;i++)T.buyItem('transit');T.calc();
  const c0=T.C.sites[0];ok(c0.fab<c0.up&&c0.nc===c0.fab,'anahtar kapasitesi hatti sinirlar '+c0.fab+'/'+c0.up);
  for(let i=0;i<3;i++)T.buyItem('sw1');T.calc();ok(T.C.sites[0].fab>c0.fab,'switch kapasiteyi artirir');
  const old=JSON.parse(T.ser());old.sites.forEach(s=>delete s.lf);const s3=T.parse(JSON.stringify(old));ok(s3.sites.every(s=>s.lf===undefined),'eski kayitta lf yok');
  console.log('katalog ok',c0.fab,c0.up);}
 // onarim parcalari
 {S=T.S;S.cash=1e9;const rk=S.racks.find(r=>r&&r.k==='store')||S.racks.find(r=>r);const ix=S.racks.indexOf(rk);
  rk.br=true;rk.fx='ctl';T.calc();const c0=S.cash;T.act('rep',{i:String(ix)});
  ok(!rk.br&&S.cash<c0,'onarim parca bedeli keser '+(c0-S.cash).toFixed(2));
  rk.br=true;rk.fx=undefined;S.cash=0;T.act('rep',{i:String(ix)});ok(rk.br,'nakit yoksa onarim olmaz');S.cash=1e9;T.act('rep',{i:String(ix)});ok(!rk.br,'eski arizali rack genel parca ile onarilir');}
 // karsilama ve rehber
 {const f=T.parse(JSON.stringify({v:1,cash:5}));ok(f.onb===99,'eski kayitta karsilama cikmaz');
  S=T.S;S.onb=0;S.co='';w.document.body.insertAdjacentHTML('beforeend','<input id="coin" value="  Test <b>Şirket  ">');T.act('welcome',{});
  ok(S.co==='Test bŞirket'&&S.onb===1,'sirket adi temizlenir ve rehber baslar: '+S.co);
  for(let i=0;i<14;i++)T.act('conext',{});ok(S.onb===99,'rehber biter');
  T.act('tutor',{});ok(S.onb===1,'egitim tekrar baslar');T.act('coskip',{});ok(S.onb===99,'rehber atlanir');}
 // kabin tasima
 {S=T.S;S.cash=1e9;const st=S.sites[S.cs];const from=st.cab.findIndex(c=>c);const to=st.cab.findIndex((c,j)=>!c&&j%10<3&&j<30);
  const cb=st.cab[from];const dn=T.tDevs(st,from).length;T.act('mv',{i:String(from)});T.act('mvx',{});T.act('mv',{i:String(from)});
  ok(cb&&to>=0,'tasima icin kabin ve bos kare var');
  S.sel=from;T.moveRack(from,to);ok(st.cab[to]===cb&&!st.cab[from]&&S.sel===to&&T.tDevs(st,to).length===dn,'kabin cihazlariyla tasinir');
  T.buyCab(from,0);const other=st.cab[from];T.moveRack(to,from);ok(st.cab[from]===cb&&st.cab[to]===other&&T.tDevs(st,from).length===dn,'dolu kareyle yer degistirir');
  ok(st.racks===S.racks,'ayni salon dizisi korunur');}
 // otomatik yukseltme
 {S=T.S;S.cash=1e9;S.r.auto1=1;S.auto.upg=true;const st=S.sites[S.cs];const hs=()=>st.racks.filter(r=>r&&r.k==='host').reduce((a,r)=>a+r.l,0);
  S.cust.push({id:'ax',name:'X',s:'ecom',k:'host',nd:1e4,mult:1,sla:.5,sat:70});T.calc();
  ok(T.C.svc.host.load>0.9,'talep kapasiteyi asar '+T.C.svc.host.load.toFixed(2));
  const l0=hs();T.autoUp();ok(hs()>l0,'otomatik yukseltme talep varken rack yukseltir '+l0+'->'+hs());
  S.cust=S.cust.filter(c=>c.id!=='ax');T.calc();const sv=Object.values(T.C.svc).every(x=>x.load<0.9);
  if(sv){const t0=st.racks.reduce((a,r)=>a+(r?r.l:0),0);T.autoUp();ok(st.racks.reduce((a,r)=>a+(r?r.l:0),0)>=t0,'talep yokken sadece kripto yukselir');}}
 // otomatik yukseltme: farkli turler
 {S=T.S;S.cash=1e9;S.r.auto1=1;S.auto.upg=true;const st=S.sites[S.cs];
  for(const k of ['host','vps','store']){if(!st.racks.some(r=>r&&r.k===k)){let tl=st.cab.findIndex(c=>c);if(!st.cab.some((c,x)=>c&&c.u-T.cabUsed(st,x)>=4)){tl=st.cab.findIndex(c=>!c);T.buyCab(tl,2);}else tl=st.cab.findIndex((c,x)=>c&&c.u-T.cabUsed(st,x)>=4);T.placeDev(tl,k);}
   S.cust.push({id:'ay'+k,name:'Y',s:'ecom',k,nd:1e4,mult:1,sla:.5,sat:70});}
  T.calc();const sum=k=>st.racks.filter(r=>r&&r.k===k).reduce((a,r)=>a+r.l,0);const b=['host','vps','store'].map(sum);
  for(let q=0;q<4;q++){T.autoUp();T.calc();}const a2=['host','vps','store'].map(sum);ok(a2.every((v,i)=>v>b[i]||T.C.svc[['host','vps','store'][i]].load<0.9)&&a2.filter((v,i)=>v>b[i]).length>=2,'ayni anda farkli turler yukselir '+b+' -> '+a2);
  S.cust=S.cust.filter(c=>!c.id.startsWith('ay'));T.calc();}
 // otomatik rack ekleme
 {S=T.S;S.cash=1e9;S.r.auto1=1;S.auto.add=true;const st=S.sites[S.cs];
  for(let i=0;i<st.racks.length;i++)if(st.racks[i]&&st.racks[i].k==='cdn')st.racks[i]=null;
  S.cust.push({id:'az',name:'Z',s:'ecom',k:'vps',nd:1e6,mult:1,sla:.5,sat:70});T.calc();
  for(const r of st.racks)if(r&&r.k==='vps'){r.l=31;r.c=[10,10,10,0];}T.calc();
  const n0=st.racks.filter(Boolean).length;const e0=T.C.svc.vps.eff;T.autoUp();const n1=st.racks.filter(Boolean).length;ok(n1>n0||T.C.svc.vps.eff>e0*1.01,'asiri talepte otomatik buyume kapasiteyi artirir '+e0.toFixed(1)+'->'+T.C.svc.vps.eff.toFixed(1));
  S.auto.add=false;const nn=st.racks.filter(Boolean).length;T.autoUp();ok(st.racks.filter(Boolean).length===nn,'kapaliyken rack eklenmez');S.auto.add=true;
  S.cust=S.cust.filter(c=>c.id!=='az');T.calc();}
 // eski kayit gocu ve bolge salonlari
 {const lg=T.parse(legacy);ok(lg.sites[0].cab.filter(Boolean).length===3&&lg.sites[0].racks.every(r=>r.u===12&&r.t<3),'eski rackler 12U kabine tasinir');
  S=T.S;S.cash=1e15;S.rep=1e5;T.buyItem('rg_ist');ok(S.sites.every(x=>x.rg!=='rg_ist'),'ana sehir satin alinamaz');
  const ns=S.sites.length;T.setHome('fra');ok(S.city==='fra'&&S.sites[0].city==='fra','baslangic sehri degisir');
  T.buyItem('rg_ist');ok(S.sites.length===ns+1&&S.sites[ns].rg==='rg_ist'&&S.sites[ns].city==='ist'&&S.sites[ns].n==='Salon 1','sehir acilinca kendi salonu olusur');
  {const cs0=S.cs;T.switchSite(ns);T.buyItem('site');const last=S.sites[S.sites.length-1];ok(last.city==='ist'&&last.n==='Salon 2','yeni salon bulunulan sehre eklenir');T.switchSite(cs0);
   const mk=T.CITY('sto'),fr=T.CITY('fra');ok(mk.el<fr.el&&mk.tb<fr.tb&&fr.ixm>mk.ixm,'sehir verileri farkli');
   S.sites[0].city='sto';T.calc();const pS=T.C.sites[0].pue;S.sites[0].city='sin';T.calc();ok(T.C.sites[0].pue>pS,'sicak sehirde PUE yuksek');
   S.sites[0].city='fra';T.calc();const upF=T.C.sites[0].up;S.sites[0].city='ist';T.calc();ok(T.C.sites[0].up!==upF||Object.keys(S.sites[0].b).every(k=>!S.sites[0].b[k]),'sehir internet kapasitesini degistirir');
   S.sites[0].city='tok';{const live0=S.sites[0].racks.filter(r=>r&&!r.br).length;let br=0;for(let i=0;i<40&&!br;i++){T.startEv('quake');br=S.sites[0].racks.filter(r=>r&&r.br).length;}ok(live0===0||br>0,'deprem cihazlari bozar');}
   S.sites[0].city='fra';ok(T.evW('quake')<T.evW('outage')+1&&T.evW('quake')>=0,'olay agirligi hesaplanir');}
  const raw2=T.ser();const p2=T.parse(raw2);ok(p2.sites.some(x=>x.rg==='rg_ist'),'bolge salonu kayitta korunur');
  ok(p2.city==='fra'&&p2.sites.every(x=>x.city&&x.n),'sehir kayitta korunur');
  {const j=JSON.parse(raw2);j.v=2;j.sites.forEach(st=>st.racks.forEach(r=>{delete r.c;r.l=200;}));const pm=T.parse(JSON.stringify(j));const d0=pm.sites[0].racks[0];
   ok(pm.v===3&&d0&&d0.l>=28&&d0.l<=31&&d0.c&&1+d0.c[0]+d0.c[1]+d0.c[2]===d0.l,'eski seviye kaydi donanim kademesine donusur '+(d0&&d0.l));}
  const gv=T.parse(JSON.stringify({v:1,cash:5,b:{rg_fra:1}}));ok(gv.sites.some(x=>x.rg==='rg_fra'),'eski kayitta acik bolgeye salon eklenir');}
 // otomatik sozlesme: doluluk esigi
 {S=T.S;S.cash=1e12;S.r.auto2=1;S.auto.sign=true;S.cust=[];S.offers=[];T.calc();
  const k=Object.keys(T.C.svc).find(x=>T.C.svc[x].cap>0)||'host';T.genOffer();const o=S.offers[0];o.k=k;o.s=o.s;
  S.cust.push({id:'hz',name:'H',s:o.s,k,nd:1e7,mult:1,sla:.5,sat:70});T.calc();const hl=T.C.svc[k].load;
  const n0=S.cust.length;S.offers=[o];S.nextOffer=1e9;T.step(1.1);
  ok(hl>0.9&&S.cust.length===n0,'doluluk %90 ustundeyken otomatik imzalamaz '+hl.toFixed(2));
  S.cust=S.cust.filter(c=>c.id!=='hz');T.calc();}
 // kabin otomatik buyur
 {S=T.S;S.cash=1e13;S.rep=1e5;S.r.auto1=1;S.auto.add=true;S.auto.upg=false;const st=S.sites[S.cs];
  const tl=st.cab.findIndex(c=>!c);T.buyCab(tl,0);T.placeDev(tl,'vps',undefined,'fill');
  ok(T.cabUsed(st,tl)===12,'kabin dolu');
  for(const x of st.cab.map((c,i)=>c?i:-1).filter(i=>i>=0&&i!==tl)){const cb=st.cab[x];cb.u=Math.max(cb.u,12);for(const di of T.tDevs(st,x)){}}
  S.cust.push({id:'ex',name:'E',s:'ecom',k:'vps',nd:1e7,mult:1,sla:.5,sat:70});T.calc();
  for(let i=0;i<st.cab.length;i++)if(st.cab[i]&&i!==tl){const f=st.cab[i].u-T.cabUsed(st,i);if(f>0)T.placeDev(i,'store',undefined,'fill');}
  const c0=st.cab[tl].u;T.autoUp();
  ok(st.cab[tl].u>c0||st.cab.filter(Boolean).length>1,'doluyken kabin buyur veya yenisi kurulur '+c0+'->'+st.cab[tl].u);
  S.cust=S.cust.filter(c=>c.id!=='ex');T.calc();}
 // kabin buyumesi (izole salon)
 {S=T.S;S.cash=1e13;S.rep=1e5;S.r.auto1=1;S.auto.add=true;S.auto.upg=false;S.r.virt=1;
  T.buyItem('site');const ni=S.sites.length-1;T.switchSite(ni);S=T.S;const st=S.sites[S.cs];
  for(let q=0;q<4;q++)T.prepInfra('vps');T.buyCab(0,0);T.placeDev(0,'vps',undefined,'fill');
  S.cust.push({id:'ex2',name:'E',s:'ecom',k:'vps',nd:1e7,mult:1,sla:.5,sat:70});T.calc();
  const c0=st.cab[0].u;for(const r of st.racks)if(r&&r.k==='vps')r.br=true;T.calc();T.autoUp();ok(st.cab[0].u>c0,'dolu kabin otomatik buyur '+c0+'->'+st.cab[0].u);
  S.cust=S.cust.filter(c=>c.id!=='ex2');T.switchSite(0);S=T.S;T.calc();}
 const S0n=T.S.sites.length;
 // save roundtrip
 const raw=T.ser();const s2=T.parse(raw);ok(s2.sites.length===S0n&&s2.racks===s2.sites[s2.cs].racks,'kayıt gidiş-dönüş');console.log('roundtrip sites',s2.sites.length,'racks alias',s2.racks===s2.sites[s2.cs].racks,'hasRacksTop',raw.includes('"racks":[')&&JSON.parse(raw).racks===undefined);
 T.S.run=1e9;T.doIPO();ok(T.S.shares>0,'halka arz hisse vermedi');console.log('ipo ok',T.S.shares,T.S.sites.length);
 }catch(e){console.log('EXC',e.stack);fail=1}
 const bad=errs.length||fail;console.log(errs.join('\n')||'no page errors');console.log(bad?'FAIL':'OK');process.exit(bad?1:0);},600);
