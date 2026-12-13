/* Rafa takılan cihaz ön yüzleri */
const { Art, W, UH, FX, FW, num, f } = require('./art-lib.js');

const bayInfo = sp => {
  const nv = num(sp, /(\d+)x\s*NVMe/i), hdd = num(sp, /(\d+)x\s*3\.5/i) || num(sp, /(\d+)x\s*HDD/i), ssd = num(sp, /(\d+)x\s*2\.5/i) || num(sp, /(\d+)x\s*SAS SSD/i);
  return { nv, hdd, ssd };
};

// Genel sunucu (srv, edge)
function server(d) {
  const u = d.u, H = u * UH, a = new Art(d, H).chassis();
  const bi = bayInfo(d.sp), id = d.id;
  const pad = 14;
  if (id === 's6') return blade(a, d);
  if (id === 's5' || id === 'h2' || id === 'd11') return fourNode(a, d);
  if (id === 's14') return micro(a, d);
  if (id === 's12' || id === 'e5') return telco(a, d);
  // sol: sürücüler, orta: kontrol, sağ: havalandırma ve etiket
  const bx = FX + pad + 10, by = 12, bw = 560, bh = H - 24;
  let ty = 'nvme', cnt = bi.nv || bi.ssd;
  if (bi.hdd) { ty = 'hdd'; cnt = bi.hdd; }
  if (!cnt) cnt = u === 1 ? 4 : 8;
  let tw = bw;
  if (bi.hdd && (bi.nv || bi.ssd)) { // karma: HDD + NVMe
    a.bays(bx, by, bw * .72, bh, bi.hdd, 'hdd'); a.bays(bx + bw * .76, by, bw * .24, bh, bi.nv || bi.ssd, 'nvme');
  } else a.bays(bx, by, tw, bh, cnt, ty);
  a.ctrl(bx + bw + 24, by + (bh > 100 ? bh / 2 - 50 : 0), Math.min(bh, 100));
  a.grille(bx + bw + 150, 16, 300, H - 32, 0);
  for (let i = 1; i < 9; i++) a.line(bx + bw + 150 + i * 30, 18, bx + bw + 150 + i * 30, H - 18, '#04060a', 2);
  a.logo(FX + FW - 250, H - 20, 20); if (H >= 180) a.model(FX + FW - 30, 40, 22, 'end');
  if (u >= 4) { a.psu(bx + bw + 24, H - 80, 120, 62); a.psu(bx + bw + 24, H - 160, 120, 62); }
  return a;
}
function blade(a, d) { // 10U blade şasi
  const H = a.H, n = 14, x0 = FX + 24, w = (FW - 48 - (n - 1) * 5) / n, hh = H * .72;
  for (let i = 0; i < n; i++) {
    const x = x0 + i * (w + 5); a.rect(x, 22, w, hh, '#10161d', 3, 'stroke="#53647a" stroke-width="1.5"'); a.rect(x + 5, 40, w - 10, hh - 40, '#18212b', 2);
    for (let k = 0; k < 7; k++) a.line(x + 9, 60 + k * (hh - 100) / 6, x + w - 9, 60 + k * (hh - 100) / 6, '#28364a', 2);
    a.rect(x + w * .3, 28, w * .4, 8, a.acc, 2, 'opacity=".85"'); a.led(x + w / 2, hh + 2, i % 5 === 3 ? '#ffb020' : '#43e08a', 4);
  }
  for (let i = 0; i < 8; i++) a.psu(x0 + i * 112, H * .8, 104, H * .16);
  a.logo(FX + FW - 260, 20, 18);
  return a;
}
function fourNode(a, d) { // 2U dört düğümlü
  const H = a.H, nx = 2, w = (FW - 80) / nx, h = (H - 36) / 2;
  const dr = d.id === 'd11' ? 6 : 6;
  for (let i = 0; i < 4; i++) {
    const c = i % nx, r = Math.floor(i / nx), x = FX + 20 + c * (w + 16), y = 14 + r * (h + 8);
    a.rect(x, y, w, h, '#0d1218', 4, 'stroke="#53647a" stroke-width="1.5"'); a.bays(x + 10, y + 8, w * .55, h - 16, dr, 'nvme');
    a.rect(x + w * .62, y + 10, w * .34, h - 20, '#151c25', 3); a.led(x + w * .68, y + h / 2, '#43e08a', 4); a.led(x + w * .74, y + h / 2, '#4aa3ff', 4);
    a.circ(x + w * .85, y + h / 2, 11, '#0b1015', `stroke="${a.acc}" stroke-width="2"`);
    a.ports(x + w * .62, y + h - 28, w * .32, 16, 2, 'sfp');
  }
  a.logo(FX + FW - 250, H - 4, 14);
  return a;
}
function micro(a, d) { // 1U içinde 40 düğüm
  const H = a.H, cols = 20, rows = 2, w = (FW - 60) / cols, h = (H - 24) / rows;
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    const x = FX + 30 + c * w, y = 12 + r * h; a.rect(x + 1, y, w - 3, h - 4, '#10161d', 2, 'stroke="#4a5a6c"'); a.rect(x + 5, y + 5, w - 11, h * .35, '#1c2630', 1);
    a.led(x + w / 2 - 1, y + h - 14, (r + c) % 6 === 0 ? '#ffb020' : '#43e08a', 3);
  }
  return a;
}
function telco(a, d) { // kısa derinlikli telekom / hücre kutusu
  const H = a.H; a.grille(FX + 30, 16, 430, H - 32, 0);
  for (let i = 1; i < 14; i++) a.line(FX + 30 + i * 31, 18, FX + 30 + i * 31, H - 18, '#04060a', 2);
  a.rect(FX + 490, 16, 120, H - 32, '#0e141b', 3, 'stroke="#53647a"'); a.text(FX + 550, 42, '-48V DC', 18, '#ffb020', 'middle', 700);
  a.rect(FX + 505, 54, 90, 26, '#2a1a10', 3, 'stroke="#ff8a3d"'); a.led(FX + 520, 67, '#43e08a', 4); a.led(FX + 550, 67, '#ffb020', 4); a.led(FX + 580, 67, '#4aa3ff', 4);
  a.ports(FX + 640, 24, 180, 28, 4, 'sfp', 1); a.ctrl(FX + 840, 8, H - 12);
  a.logo(FX + FW - 250, H - 18, 18); return a;
}

// GPU sunucuları
function gpu(d) {
  const u = d.u, H = u * UH, a = new Art(d, H).chassis(), id = d.id;
  if (id === 'g4') return rackScale(a, d, 18, '#76d13c', true);
  const liquid = id === 'g3';
  const fansPerRow = u >= 8 ? 8 : u >= 4 ? 6 : u >= 2 ? 4 : 3, rows = u >= 8 ? 2 : u >= 4 ? 2 : 1;
  const x0 = FX + 30, w = 700, h = H - 36;
  if (liquid) {
    a.rect(x0, 18, w, h, '#0c1218', 6, 'stroke="#53647a" stroke-width="2"');
    for (let i = 0; i < 8; i++) { const x = x0 + 40 + i * 80; a.circ(x, 18 + h * .3, 17, '#0b1015', 'stroke="#4aa3ff" stroke-width="4"'); a.circ(x, 18 + h * .3, 7, '#4aa3ff'); a.circ(x, 18 + h * .72, 17, '#0b1015', 'stroke="#ff5a4a" stroke-width="4"'); a.circ(x, 18 + h * .72, 7, '#ff5a4a'); }
    a.text(x0 + 20, 50 + h * .5, 'DIRECT-TO-CHIP LIQUID', 22, '#8fa3b8', 'start', 700, 3);
  } else {
    a.mesh(x0, 18, w, h, 6);
    const cw = w / fansPerRow, ch = h / rows;
    for (let r = 0; r < rows; r++) for (let c = 0; c < fansPerRow; c++) a.fan(x0 + cw * (c + .5), 18 + ch * (r + .5), Math.min(cw, ch) * .44, 9, 0.35 + ((r + c) % 3) * .08);
  }
  const bx = x0 + w + 20;
  a.bays(bx, 18, 150, H >= 200 ? h * .55 : h, u >= 8 ? 8 : u >= 4 ? 4 : 2, 'nvme'); a.ctrl(bx + 170, 14, Math.min(h, 100)); a.logo(bx + 20, H - 20, 20);
  if (u >= 2) { const np = u >= 8 ? 6 : 4; for (let i = 0; i < np; i++) a.psu(bx + 175, H - 40 - (i % 3) * 62 - (i < 3 ? 0 : 0), 130, 52); }
  a.rect(bx, H * .62 > H - 80 ? H - 80 : 18 + (H >= 200 ? h * .6 : 0), 150, 22, a.acc, 3, 'opacity=".9"'); a.text(bx + 75, (H >= 200 ? 18 + h * .6 : H - 80) + 16, d.m.replace(/^ZG-/, 'ZG '), 15, '#05110a', 'middle', 800);
  return a;
}
// rack ölçekli sistemler (g4, h3, q-benzeri): tepsi yığını
function rackScale(a, d, nodes, color, gpuMode) {
  const H = a.H, x = FX + 60, w = FW - 120, n = nodes, top = 90, hh = (H - top - 60) / (n + (gpuMode ? 5 : 3)), pipes = [x - 34, x + w + 16];
  a.rect(FX + 30, 14, FW - 60, 64, '#10161d', 4, 'stroke="#53647a"'); a.logo(FX + 60, 58, 28); a.text(FX + FW - 60, 56, d.m, 28, '#9fb4c8', 'end', 700, 2);
  a.rect(pipes[0], top, 18, H - top - 40, '#1d4f8a', 6); a.rect(pipes[1], top, 18, H - top - 40, '#8a2a22', 6);
  a.rect(pipes[0] + 4, top, 5, H - top - 40, '#6cb6ff', 2, 'opacity=".7"'); a.rect(pipes[1] + 4, top, 5, H - top - 40, '#ff8a7a', 2, 'opacity=".7"');
  let y = top;
  for (let i = 0; i < n + (gpuMode ? 5 : 3); i++) {
    const sw = gpuMode && i >= 9 && i < 14; const col = sw ? '#4a90d9' : color;
    a.rect(x, y, w, hh - 4, '#0d1218', 3, 'stroke="#46566b"');
    if (sw) { a.ports(x + 40, y + hh * .2, w * .5, hh * .5, 16, 'sfp', 1); }
    else { for (let g = 0; g < 4; g++) a.rect(x + 40 + g * 150, y + 6, 130, hh - 16, '#16202a', 2, `stroke="${col}" stroke-opacity=".7"`); a.rect(x + w * .75, y + 6, w * .2, hh - 16, '#101820', 2); }
    a.led(x + w - 26, y + hh / 2 - 2, i % 7 === 4 ? '#ffb020' : '#43e08a', Math.min(6, hh * .12));
    y += hh;
  }
  return a;
}
function hpc(d) {
  const u = d.u, H = u * UH, a = new Art(d, H).chassis(), id = d.id;
  if (id === 'h3') return rackScale(a, d, 24, '#e8b64a', false);
  if (id === 'h2') return fourNode(a, d);
  if (id === 'h6') { a.ports(FX + 40, 14, FW - 80, H - 28, 64, 'sfp', 2); a.logo(FX + FW - 260, H - 6, 14); return a; }
  a.grille(FX + 30, 14, 400, H - 28, 0); for (let i = 1; i < 13; i++) a.line(FX + 30 + i * 31, 16, FX + 30 + i * 31, H - 16, '#04060a', 2);
  const np = id === 'h5' ? 4 : 2;
  for (let i = 0; i < np; i++) { a.rect(FX + 460 + i * 95, 20, 82, H - 40, '#0c1218', 3, 'stroke="#53647a"'); a.rect(FX + 470 + i * 95, 30, 62, 20, '#05070a', 2, 'stroke="#e8b64a"'); a.rect(FX + 470 + i * 95, 56, 62, H - 100 > 8 ? Math.max(8, H - 100) : 8, '#141c25', 2); a.led(FX + 540 + i * 95 - 22, H - 24, '#43e08a', 4); }
  a.ctrl(FX + 460 + np * 95 + 20, 8, H - 12); a.logo(FX + FW - 240, H - 20, 18); a.model(FX + FW - 20, 34, 18, 'end');
  return a;
}
// ASIC madenciler
function asic(d) {
  const u = d.u, H = u * UH, a = new Art(d, H).chassis({ ears: false }), id = d.id;
  const w = FW, x0 = FX;
  a.rect(x0, 2, w, H - 4, 'url(#m)', 6, 'stroke="#10151b" stroke-width="2"');
  if (id === 'a2') { // su soğutmalı
    for (let i = 0; i < 6; i++) { const x = x0 + 60 + i * 150; a.circ(x, H * .35, 20, '#0b1015', 'stroke="#4aa3ff" stroke-width="5"'); a.circ(x, H * .35, 8, '#4aa3ff'); a.circ(x + 60, H * .7, 20, '#0b1015', 'stroke="#ff5a4a" stroke-width="5"'); a.circ(x + 60, H * .7, 8, '#ff5a4a'); }
    a.rect(x0 + 40, H - 54, 380, 36, '#0a0e13', 4, 'stroke="#3a4655"'); a.text(x0 + 60, H - 28, 'LIQUID COOLED 335 TH/s', 22, '#ffb020', 'start', 700, 1);
  } else if (id === 'a3' || id === 'a5') { // daldırma
    a.rect(x0 + 24, 14, w - 48, H - 28, '#0b1a2a', 8, 'stroke="#2a4a6a" stroke-width="2"');
    for (let i = 0; i < 28; i++) a.line(x0 + 50 + i * 34, 28, x0 + 50 + i * 34, H - 28, '#12385a', 5);
    a.rect(x0 + 24, H * .45, w - 48, H * .45, '#134a7a', 6, 'opacity=".55"');
    a.circ(x0 + 90, H * .5, 22, '#0b1015', 'stroke="#4aa3ff" stroke-width="5"'); a.circ(x0 + w - 90, H * .5, 22, '#0b1015', 'stroke="#ff5a4a" stroke-width="5"');
    a.text(x0 + w / 2, H * .55, 'IMMERSION  ' + (id === 'a3' ? '860' : '1200') + ' TH/s', 34, '#cfe6ff', 'middle', 800, 4);
  } else { // hava soğutmalı: iki büyük fan
    a.fan(x0 + 150, H / 2, H * .43, 11, 0.3); a.fan(x0 + w - 150, H / 2, H * .43, 11, 0.32);
    a.rect(x0 + 330, 18, w - 660, H - 36, '#0c1218', 5, 'stroke="#46566b"'); for (let i = 0; i < 9; i++) a.line(x0 + 350, 30 + i * ((H - 60) / 8), x0 + w - 350, 30 + i * ((H - 60) / 8), '#1c2733', 3);
    a.rect(x0 + 380, H / 2 - 24, w - 760, 48, '#05090d', 4, 'stroke="#ffb020"'); a.text(x0 + w / 2, H / 2 + 8, (d.sp.match(/~(\d+) TH\/s/) || [0, ''])[1] + ' TH/s', 28, '#ffb020', 'middle', 800, 2);
  }
  a.logo(x0 + 40, 36, 16); a.led(x0 + w - 40, 30, '#43e08a', 5); a.led(x0 + w - 70, 30, '#ffb020', 5);
  for (const sx of [x0 + 14, x0 + w - 14]) for (const sy of [14, H - 14]) a.screw(sx, sy, 5);
  return a;
}
// depolama
function storage(d) {
  const u = d.u, H = u * UH, a = new Art(d, H).chassis(), id = d.id;
  if (id === 'd4' || id === 'd10') return tape(a, d);
  if (id === 'd3' || id === 'd7') return topLoad(a, d);
  if (id === 'd11') return fourNode(a, d);
  const bi = bayInfo(d.sp); let cnt = bi.hdd || bi.nv || bi.ssd || 12, ty = bi.hdd ? 'hdd' : 'nvme';
  if (id === 'd5') { cnt = 60; ty = 'hdd'; }
  if (id === 'd9') { a.bays(FX + 24, 12, 560, H - 24, 12, 'hdd'); a.bays(FX + 600, 12, 140, H - 24, 4, 'nvme'); } else a.bays(FX + 24, 12, id === 'd12' ? 600 : 720, H - 24, cnt, ty);
  const cx = FX + (id === 'd12' ? 660 : 770); a.ctrl(cx, 4, Math.min(H - 8, 100)); a.lcd(cx + 130, 14, 90, Math.min(H - 28, 60), 2);
  a.logo(FX + FW - 250, H - 18, 18); a.led(FX + FW - 40, 22, '#43e08a', 5);
  return a;
}
function topLoad(a, d) { // üstten yüklemeli yoğun JBOD
  const H = a.H; a.grille(FX + 30, 16, 600, H - 32, 0); for (let i = 1; i < 20; i++) a.line(FX + 30 + i * 30, 18, FX + 30 + i * 30, H - 18, '#04060a', 2);
  for (let i = 0; i < 2; i++) a.fan(FX + 180 + i * 260, H / 2, Math.min(H / 2 - 24, 80), 9, 0.4);
  a.rect(FX + 660, 16, 300, H - 32, '#0e141b', 4, 'stroke="#53647a"'); a.lcd(FX + 680, 30, 140, 56, 2); a.ctrl(FX + 840, 20, 60);
  a.text(FX + 680, H - 40, d.sp.split(',')[0], 18, '#9fb4c8', 'start', 600); a.logo(FX + 680, H - 14, 16);
  return a;
}
function tape(a, d) { // bant kütüphanesi
  const H = a.H, big = d.id === 'd10';
  a.rect(FX + 24, 14, 480, H - 28, '#0b1015', 4, 'stroke="#53647a" stroke-width="2"');
  const cols = big ? 28 : 16, rows = big ? 12 : 3, cw = 470 / cols, rh = (H - 40) / rows, pal = ['#3a6a9a', '#9a3a3a', '#3a9a6a', '#9a8a3a', '#7a4a9a'];
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) { const x = FX + 30 + c * cw, y = 20 + r * rh; if ((r * 7 + c * 3) % 11 === 0) continue; a.rect(x + 1, y + 1, cw - 3, rh - 3, pal[(r + c) % pal.length], 1, 'opacity=".85"'); a.rect(x + 2, y + 2, cw - 5, Math.min(6, rh * .3), '#e8e8e8', 0, 'opacity=".6"'); }
  const nd = big ? 6 : 3; for (let i = 0; i < nd; i++) { const y = 18 + i * (H - 36) / nd; a.rect(FX + 540, y, 260, (H - 36) / nd - 8, '#10161d', 3, 'stroke="#53647a"'); a.rect(FX + 560, y + 8, 170, (H - 36) / nd - 28 > 6 ? (H - 36) / nd - 28 : 6, '#05070a', 2); a.led(FX + 770, y + ((H - 36) / nd - 8) / 2, '#43e08a', 5); }
  a.lcd(FX + 830, 24, 150, Math.min(110, H * .4), 3); a.logo(FX + 830, H - 18, 18);
  return a;
}
// ağ
function net(d) {
  const u = d.u, H = u * UH, a = new Art(d, H).chassis(), id = d.id;
  if (id === 'n9') return chassisLC(a, d, 8);
  const sp = d.sp, rj = /1G|PoE/.test(sp) && !/10G/.test(sp.replace(/4x10G/, '')) || id === 'n6' || id === 'n5';
  let n1 = num(sp, /^(\d+)x/), n2 = num(sp, /\+\s*(\d+)x/);
  if (!n1) n1 = 24; const rows = u >= 2 ? 2 : (n1 > 24 ? 2 : 1);
  const kind = id === 'n5' || id === 'n6' ? 'rj45' : 'sfp';
  const area = n2 ? 640 : 800, ph = H - 48;
  a.ports(FX + 36, 20, area, Math.min(ph, rows === 2 ? ph : ph * .7), Math.min(n1, 64), kind, rows);
  if (n2) a.ports(FX + 36 + area + 30, 20, 160, Math.min(ph, ph * .8), n2, 'sfp', rows >= 2 ? 2 : 1);
  a.lcd(FX + FW - 210, 18, 80, 30, 1); a.logo(FX + FW - 250, H - 12, 14); a.led(FX + FW - 36, 26, '#43e08a', 5); a.led(FX + FW - 36, 50, '#ffb020', 5);
  if (id === 'n4') for (let i = 0; i < 4; i++) a.fan(FX + 860 + i * 40, H - 16, 14, 6, 0.3);
  return a;
}
function chassisLC(a, d, n) { // 16U modüler şasi
  const H = a.H, ch = (H - 40) / n;
  for (let i = 0; i < n; i++) { const y = 18 + i * ch; a.rect(FX + 20, y, FW - 40, ch - 6, '#0c1218', 3, 'stroke="#46566b"'); a.ports(FX + 60, y + 8, FW - 400, ch - 22, 36, 'sfp', 2); a.led(FX + 40, y + ch / 2, '#43e08a', 4); a.text(FX + FW - 250, y + ch / 2 + 6, 'LC-' + (i + 1), 16, '#7f93a8', 'start', 600); a.fan(FX + FW - 100, y + ch / 2 - 3, Math.min(ch / 2 - 6, 26), 7, 0.4); }
  a.logo(FX + FW - 250, H - 10, 14);
  return a;
}
function sec(d) {
  const u = d.u, H = u * UH, a = new Art(d, H).chassis(), id = d.id;
  if (id === 'f8') return chassisLC(a, d, 4);
  const cx = FX + 24;
  if (id === 'f9') { a.ports(cx, 18, 640, H - 40, 16, 'rj45', 2); a.rect(cx + 680, 20, 110, H - 40, '#0d1218', 3, 'stroke="#53647a"'); a.text(cx + 735, 60, 'OSD', 18, '#9fb4c8', 'middle', 700); a.ctrl(cx + 800, 8, H - 12); a.logo(cx + 780, H - 6, 12); return a; }
  if (id === 'f6') { a.rect(cx, 16, 220, H - 32, '#0a0e13', 3, 'stroke="#53647a"'); a.rect(cx + 20, H / 2 - 6, 150, 12, '#000', 2, 'stroke="#ffb020"'); a.text(cx + 110, H / 2 - 18, 'SMART CARD', 14, '#ffb020', 'middle', 700, 2); a.lcd(cx + 250, 18, 200, H - 36, 2); a.ports(cx + 480, 24, 160, H - 48, 4, 'rj45', 1); a.ctrl(cx + 680, 6, H - 12); a.logo(cx + 780, H - 18, 18); return a; }
  const np = u >= 2 ? 16 : 8, kind = id === 'f1' || id === 'f4' || id === 'f5' ? 'sfp' : 'sfp';
  a.ports(cx, 20, 520, H - 44 > 8 ? H - 44 : 8, np, kind, u >= 2 ? 2 : 1); a.lcd(cx + 560, 18, 130, Math.min(H - 36, 70), 2); a.ctrl(cx + 720, 8, H - 12); a.logo(cx + 810, H - 14, 18);
  if (u >= 2) for (let i = 0; i < 2; i++) a.psu(cx + 500 + 0, 0, 0, 0);
  return a;
}
// güç rafları
function pwr(d) {
  const u = d.u, H = Math.max(1, u) * UH, a = new Art(d, H).chassis(), id = d.id;
  if (id === 'p1' || id === 'p5') { a.lcd(FX + 40, 18, 220, Math.min(H - 36, 100), 3); a.rect(FX + 300, 18, 560, H - 36, '#0c1218', 4, 'stroke="#46566b"'); if (H > 120) for (let i = 0; i < 4; i++) a.psu(FX + 320, 30 + i * ((H - 50) / 4), 520, (H - 50) / 4 - 10); else a.grille(FX + 320, 24, 520, H - 48, 0); a.logo(FX + 880, H - 14, 16); a.led(FX + 960, 24, '#43e08a', 5); return a; }
  if (id === 'p2') { a.lcd(FX + 40, 20, 260, 120, 3); for (let i = 0; i < 8; i++) a.psu(FX + 330, 30 + i * ((H - 60) / 8), 640, (H - 60) / 8 - 10); a.logo(FX + 40, H - 20, 24); return a; }
  if (id === 'p4') { a.rect(FX + 40, 20, 200, H - 40, '#0c1218', 4, 'stroke="#46566b"'); a.text(FX + 140, 56, 'SOURCE A', 18, '#43e08a', 'middle', 700); a.rect(FX + 260, 20, 200, H - 40, '#0c1218', 4, 'stroke="#46566b"'); a.text(FX + 360, 56, 'SOURCE B', 18, '#ffb020', 'middle', 700); a.rect(FX + 520, 30, 160, 40, '#1a232d', 6, 'stroke="#8a96a4"'); a.rect(FX + 590, 36, 20, 28, '#ffd23f', 3); a.lcd(FX + 720, 22, 150, H - 44, 2); a.logo(FX + 890, H - 12, 14); return a; }
  if (id === 'p7') { const n = 14; for (let i = 0; i < n; i++) { const y = 70 + i * ((H - 110) / n); a.rect(FX + 60, y, FW - 120, (H - 110) / n - 6, '#0d1218', 3, 'stroke="#46566b"'); a.rect(FX + 80, y + 8, 520, (H - 110) / n - 22, '#17323a', 2); a.led(FX + FW - 100, y + ((H - 110) / n - 6) / 2, '#43e08a', 5); a.text(FX + 640, y + ((H - 110) / n - 6) / 2 + 6, 'Li-ion  ' + (90 + (i * 3) % 9) + '%', 16, '#8fb4a8', 'start', 600); } a.logo(FX + 70, 48, 26); return a; }
  if (id === 'p8') { for (let i = 0; i < 6; i++) a.psu(FX + 30 + i * 163, 10, 150, H - 20); a.logo(FX + 330, H - 4, 10); return a; }
  if (id === 'p11') { for (let i = 0; i < 8; i++) { const x = FX + 60 + i * 108; a.rect(x, 22, 82, H - 44, '#0a0d11', 6, 'stroke="#6a7a8c" stroke-width="2"'); a.rect(x + 14, 32, 10, 18, '#000', 1); a.rect(x + 58, 32, 10, 18, '#000', 1); a.rect(x + 32, H - 54, 18, 18, '#000', 1); } a.lcd(FX + 960 - 90, 24, 90, 44, 1); a.logo(FX + 60, H - 6, 12); return a; }
  return a;
}
function sensor(d) { // 1U küçük izleme/ağ cihazları (z1, z5, o4, o5)
  const H = d.u * UH, a = new Art(d, H).chassis(), id = d.id;
  if (id === 'z1') { for (let z = 0; z < 4; z++) { a.rect(FX + 40 + z * 150, 22, 130, H - 44, '#0d1218', 4, 'stroke="#53647a"'); a.text(FX + 105 + z * 150, 46, 'ZONE ' + (z + 1), 14, '#9fb4c8', 'middle', 700); a.led(FX + 75 + z * 150, 70, '#43e08a', 6); a.led(FX + 135 + z * 150, 70, z === 2 ? '#ffb020' : '#35404c', 6, z === 2); } a.lcd(FX + 700, 20, 180, H - 40, 2); a.logo(FX + 900, H - 14, 14); return a; }
  if (id === 'z5') { a.bays(FX + 40, 12, 400, H - 24, 4, 'hdd'); a.lcd(FX + 480, 20, 240, H - 40, 3); a.ctrl(FX + 760, 8, H - 12); a.logo(FX + 880, H - 14, 16); return a; }
  if (id === 'o4') { for (let i = 0; i < 6; i++) { const x = FX + 40 + i * 160; a.rect(x, 18, 146, H - 36, '#101820', 4, 'stroke="#53647a"'); for (let k = 0; k < 3; k++) { a.rect(x + 12 + k * 42, 30, 36, 20, '#05070a', 2, `stroke="${k === 1 ? '#2ed6e6' : '#7a8a9c'}"`); } a.rect(x + 12, 62, 120, 10, '#1b2530', 2); } a.logo(FX + 800, H - 6, 12); return a; }
  if (id === 'o5') { a.ports(FX + 40, 20, FW - 80, H - 40, 48, 'rj45', 2); a.logo(FX + 40, H - 4, 12); return a; }
  return a;
}
module.exports = { server, gpu, hpc, asic, storage, net, sec, pwr, sensor, rackScale };
