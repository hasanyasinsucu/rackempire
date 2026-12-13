/* Denge simülasyonu: otomasyonla oynayan basit bir botla oyunu hızlandırıp ekonomi eğrisini çıkarır.
   Kullanım: node tools/sim.js [saat=6] [seed] */
const {JSDOM}=require('jsdom');const fs=require('fs');const root=require('path').join(__dirname,'..');
let h=fs.readFileSync(root+'/index.html','utf8');
h=h.replace('<link rel="stylesheet" href="style.css">','').replace('<script src="catalog.js"></script>',()=>'<script>'+fs.readFileSync(root+'/catalog.js','utf8')+'</script>').replace('<script src="assets/art.js"></script>','').replace('<script src="game.js"></script>',()=>'<script>'+fs.readFileSync(root+'/game.js','utf8')+'</script>');
const hours=+process.argv[2]||6;
let seed=+process.argv[3]||7;const rnd=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;};
const dom=new JSDOM(h,{runScripts:'dangerously',pretendToBeVisual:true,url:'https://x.test/',beforeParse(w){w.__RACK_TEST=true;w.__NOIMG=true;Math.random=rnd;
 w.HTMLCanvasElement.prototype.getContext=()=>new Proxy({},{get:(t,k)=>k==='measureText'?()=>({width:5}):(k==='createLinearGradient'||k==='createRadialGradient')?()=>({addColorStop(){}}):()=>{},set:()=>true});}});
const w=dom.window;
setTimeout(()=>{
 const T=w.__T;let S=T.S;S.onb=99;
 const log=[];const t0=Date.now();
 const report=(sec)=>{S=T.S;const C=T.C;let dev=0,br=0,cabs=0;for(const st of S.sites){dev+=st.racks.filter(Boolean).length;br+=st.racks.filter(r=>r&&r.br).length;cabs+=st.cab.filter(Boolean).length;}
  const sv=C.svc||{};let ov=0,n=0;for(const k in sv){if(sv[k].cap>0){n++;if(sv[k].load>1.05)ov++;}}
  log.push({min:Math.round(sec/60),cash:S.cash,net:C.net,gross:C.gross,cost:C.cost,cust:(S.cust||[]).length,rep:S.rep,dev,cabs,sites:S.sites.length,br,ov,n,rp:S.rp});};
 // bot: boş kare varsa kabin kur, yoksa otomasyona bırak; para birikirse araştırma/altyapı
 const bot=()=>{S=T.S;const C=T.C;const st=S.sites[S.cs];
  try{T.repairAll();}catch(e){}
  // araştırma: en ucuzdan
  try{const av=T.RES.filter(r=>!S.r[r[0]]&&T.RESM[r[0]].req.every(x=>S.r[x])).sort((a,b)=>a[3]-b[3]);for(const r of av){if(S.rp>=r[3])T.doRes(r[0]);else break;}}catch(e){}
  // kadro
  try{const need=C.broken>0?'tech':null;if(need){T.hire('tech');}
   if(S.cash>6000)T.hire('eng');if(S.cash>12000)T.hire('sales');if(S.cash>20000)T.hire('tech');}catch(e){}
  // kabin: tüm kabinler doluysa yeni kabin
  let free=0;for(const c of st.cab)if(c){let used=0;for(const r of st.racks)0;}
  for(let i=0;i<60;i++){if(!st.cab[i]){const full=st.cab.every((c,j)=>!c||(T.cabUsed?T.cabUsed(st,j):0)>=c.u);if((full||st.cab.filter(Boolean).length===0)&&S.cash>3000){try{T.buyCab(i,0);}catch(e){}}break;}}
  // müşteri imzala
  try{for(const o of S.offers.slice()){const lock=T.offerLock?T.offerLock(o):[];T.signOffer(o.id);}}catch(e){}
  // eksik hizmet için rack ekle
  try{for(const o of S.offers){if(C.svc&&!(C.svc[o.k]&&C.svc[o.k].cap>0)&&S.cash>5000){T.prepInfra(o.k);for(let i=0;i<60;i++){if(st.cab[i]&&T.placeDev(i,o.k))break;}}}}catch(e){}
  // tesis: salon, tier, pazarlama, yeni salon, güvenlik
  try{for(const id of ['hall','mkt','tier','sec1','sec2','sec3','site','spare']){const b=T.BUY.find(x=>x.id===id);const n=T.nb?T.nb(id):0;if(!b)continue;const cst=typeof b.c==='function'?b.c(n):b.c;if(S.cash>cst*1.5&&!(b.lock&&b.lock())&&n<b.max){T.buyItem(id);}}}catch(e){}
  try{T.autoUp();}catch(e){}
 };
 let sec=0;const total=hours*3600;
 while(sec<total){T.step(1);sec++;if(sec%20===0)bot();if(sec%600===0)report(sec);if(process.env.DBG&&sec%(+process.env.DBG*60)===0){const C=T.C;console.log('--- dk',sec/60,JSON.stringify(C.svc).slice(0,900));console.log(JSON.stringify(T.S.cust).slice(0,700));console.log(Object.keys(T.S.r).filter(k=>T.S.r[k]).join(','));}}
 report(sec);
 const f=n=>n>=1e9?(n/1e9).toFixed(1)+'B':n>=1e6?(n/1e6).toFixed(1)+'M':n>=1e3?(n/1e3).toFixed(1)+'K':(n||0).toFixed(1);
 console.log('dk   nakit    net/s   gelir/s  gider/s  müşt  itibar  cihaz kabin salon bozuk aşırı/hizmet');
 for(const r of log)console.log(String(r.min).padStart(4),f(r.cash).padStart(8),f(r.net).padStart(8),f(r.gross).padStart(8),f(r.cost).padStart(8),String(r.cust).padStart(5),String(Math.round(r.rep)).padStart(6),String(r.dev).padStart(6),String(r.cabs).padStart(5),String(r.sites).padStart(5),String(r.br).padStart(5),(r.ov+'/'+r.n).padStart(6));
 console.log('süre ms',Date.now()-t0);process.exit(0);
},300);
