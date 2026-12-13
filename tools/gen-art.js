/* Katalogdaki her cihaz için assets/dev/<id>.svg ve assets/art.js üretir.  Kullanım: node tools/gen-art.js */
const fs = require('fs'), path = require('path');
const L = require('./art-lib.js'), R = require('./art-rack.js'), M = require('./art-misc.js');
const { OUT } = L;
const cat = {
  srv: R.server, edge: R.server, gpu: R.gpu, hpc: R.hpc, asic: R.asic, sto: R.storage, net: R.net, sec: R.sec, pwr: R.pwr
};
const missing = [], ART = {};
for (const d of CAT.list) {
  let a = null;
  try {
    if (M.X[d.id]) a = M.X[d.id](d);
    else if (d.id === 'z1' || d.id === 'z5' || d.id === 'o4' || d.id === 'o5') a = R.sensor(d);
    else if (cat[d.cat] && d.u > 0) a = cat[d.cat](d);
    else if (d.u > 0 && cat[d.cat]) a = cat[d.cat](d);
  } catch (e) { console.error('HATA', d.id, e.message); }
  if (!a) { missing.push(d.id + '(' + d.cat + ',' + d.u + ')'); continue; }
  fs.writeFileSync(path.join(OUT, 'dev', d.id + '.svg'), a.toString());
  ART[d.id] = { h: a.H / 1100, leds: a.leds.slice(0, 24) };
}
fs.writeFileSync(path.join(OUT, 'art.js'), 'window.ART=' + JSON.stringify(ART) + ';\n');
console.log('yazılan', Object.keys(ART).length, 'eksik', missing.join(' '));
