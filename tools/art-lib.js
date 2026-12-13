/* Cihaz görselleri için ortak çizim yardımcıları (tools/gen-art.js kullanır). */
const fs = require('fs'), path = require('path');
global.window = global; require('../catalog.js');
const OUT = path.join(__dirname, '..', 'assets');
fs.mkdirSync(path.join(OUT, 'dev'), { recursive: true });
const W = 1100, UH = 100, FX = 40, FW = 1020; // yüz plakası x ve genişlik

const ACC = { Orvanta: '#27c4b0', Helion: '#ff8a3d', Brontix: '#9a7bf5', Zephra: '#76d13c', Aurelian: '#e8b64a', Qubitra: '#b48cff', Hashora: '#ffb020', Kryvault: '#3d8bff', Silvane: '#7fd3e8', Cobaltis: '#4a6cff', Lumenet: '#2ed6e6', Pathwave: '#e84fa8', Vantryx: '#9bd83d', Bastion: '#e2483d', Voltara: '#ffd23f', Cryora: '#6cc8ff', Glacio: '#4aa3ff', Ferrox: '#ff6a3d', Fluxon: '#46e0a0', Lumina: '#58c7ff', Pyrion: '#ff4b3a', Sensora: '#5fd68a', Rackwell: '#9aa8b8', Atomis: '#9be15d', Helioz: '#5aa8ff' };
const CATM = { // gövde tonu: [üst, orta, alt]
  srv: ['#4a525e', '#2d343d', '#1d232a'], gpu: ['#3f4a46', '#262f2c', '#171e1c'], hpc: ['#4d4a40', '#2f2d26', '#1e1c17'], asic: ['#4a4f55', '#30353a', '#1f2327'],
  sto: ['#505a68', '#313a47', '#1f2630'], edge: ['#46525c', '#2a343c', '#1b2228'], net: ['#3b4a5e', '#25303f', '#171f2b'], sec: ['#52424a', '#33282d', '#201a1d'],
  pwr: ['#5a5a52', '#3a3a34', '#25251f'], cool: ['#46586a', '#2b3a49', '#1b2631'], qnt: ['#3d3a5a', '#262440', '#171629'], nic: ['#1d3d2e', '#14291f', '#0d1a14'],
  cab: ['#4a4f55', '#30353a', '#1f2327'], mon: ['#5a4a4a', '#3a2e2e', '#251e1e'], enc: ['#3c4046', '#25282c', '#16181b']
};
const num = (s, re) => { const m = s.match(re); return m ? +m[1] : 0; };
const rid = (() => { let n = 0; return () => 'a' + (++n); })();

class Art {
  constructor(d, H) {
    this.d = d; this.H = H; this.acc = ACC[d.br] || '#8aa'; this.p = CATM[d.cat] || CATM.srv; this.s = []; this.leds = []; this.t = 0; this.defs = '';
  }
  add(x) { this.s.push(x); return this; }
  rect(x, y, w, h, fill, rx = 0, extra = '') { return this.add(`<rect x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${f(h)}" rx="${rx}" fill="${fill}" ${extra}/>`); }
  line(x1, y1, x2, y2, stroke, w = 1, extra = '') { return this.add(`<line x1="${f(x1)}" y1="${f(y1)}" x2="${f(x2)}" y2="${f(y2)}" stroke="${stroke}" stroke-width="${w}" ${extra}/>`); }
  circ(cx, cy, r, fill, extra = '') { return this.add(`<circle cx="${f(cx)}" cy="${f(cy)}" r="${f(r)}" fill="${fill}" ${extra}/>`); }
  text(x, y, t, size, fill, anchor = 'start', w = 600, ls = 0) { return this.add(`<text x="${f(x)}" y="${f(y)}" font-family="IBM Plex Mono,Consolas,monospace" font-size="${size}" font-weight="${w}" fill="${fill}" text-anchor="${anchor}" letter-spacing="${ls}">${esc(t)}</text>`); }
  led(cx, cy, color, r = 5, blink = true) {
    const dur = (0.9 + (this.t++ % 7) * 0.23).toFixed(2), beg = ((this.t * 0.37) % 1.7).toFixed(2);
    this.leds.push([+(cx / W).toFixed(4), +(cy / this.H).toFixed(4), color]);
    return this.add(`<circle cx="${f(cx)}" cy="${f(cy)}" r="${r + 3}" fill="${color}" opacity=".18"/><circle cx="${f(cx)}" cy="${f(cy)}" r="${r}" fill="${color}">${blink ? `<animate attributeName="opacity" values="1;.2;1;1" keyTimes="0;.45;.55;1" dur="${dur}s" begin="${beg}s" repeatCount="indefinite"/>` : ''}</circle><circle cx="${f(cx - r * .3)}" cy="${f(cy - r * .3)}" r="${f(r * .3)}" fill="#fff" opacity=".7"/>`);
  }
  fan(cx, cy, r, blades = 7, spin = 0.5, rim = '#10151b') {
    const id = rid(); let b = '';
    for (let i = 0; i < blades; i++) {
      const a = i * 2 * Math.PI / blades;
      const x1 = cx + Math.cos(a) * r * .25, y1 = cy + Math.sin(a) * r * .25, x2 = cx + Math.cos(a + .55) * r * .86, y2 = cy + Math.sin(a + .55) * r * .86, x3 = cx + Math.cos(a + 1.05) * r * .78, y3 = cy + Math.sin(a + 1.05) * r * .78;
      b += `<path d="M${f(x1)} ${f(y1)} Q${f(x2)} ${f(y2)} ${f(x3)} ${f(y3)} Q${f(cx + Math.cos(a + .6) * r * .5)} ${f(cy + Math.sin(a + .6) * r * .5)} ${f(x1)} ${f(y1)}Z" fill="#2c3744" stroke="#445366" stroke-width="1"/>`;
    }
    return this.add(`<circle cx="${f(cx)}" cy="${f(cy)}" r="${f(r)}" fill="${rim}" stroke="#3a4655" stroke-width="2"/><circle cx="${f(cx)}" cy="${f(cy)}" r="${f(r * .93)}" fill="#05080b"/><g id="${id}">${b}<circle cx="${f(cx)}" cy="${f(cy)}" r="${f(r * .22)}" fill="#1a222c" stroke="#53657a" stroke-width="1.5"/>${spin ? `<animateTransform attributeName="transform" type="rotate" from="0 ${f(cx)} ${f(cy)}" to="360 ${f(cx)} ${f(cy)}" dur="${spin}s" repeatCount="indefinite"/>` : ''}</g><circle cx="${f(cx)}" cy="${f(cy)}" r="${f(r * .05)}" fill="#8aa0b8"/>`);
  }
  mesh(x, y, w, h, rx = 4) { return this.add(`<rect x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${f(h)}" rx="${rx}" fill="url(#mesh)" stroke="#06090c" stroke-width="2"/>`); }
  screw(x, y, r = 5) { return this.add(`<circle cx="${f(x)}" cy="${f(y)}" r="${r}" fill="#171c22" stroke="#667587" stroke-width="1"/><line x1="${f(x - r * .7)}" y1="${f(y)}" x2="${f(x + r * .7)}" y2="${f(y)}" stroke="#667587"/>`); }
  logo(x, y, size = 22) { // marka etiketi
    this.rect(x, y - size, this.d.br.length * size * .72 + 34, size + 10, '#0a0e13', 4, 'stroke="#27313d"');
    this.rect(x + 8, y - size + 8, 10, size - 6, this.acc, 2);
    return this.text(x + 26, y - 2, this.d.br.toUpperCase(), size * .82, '#dbe7f3', 'start', 700, 1.5);
  }
  model(x, y, size = 18, anchor = 'start') { return this.text(x, y, this.d.m, size, '#8fa3b8', anchor, 600, .5); }
  // 19" raf yüzü: kulaklar ve ön plaka
  chassis(opts = {}) {
    const H = this.H, [a, b, c] = this.p;
    this.defs += `<linearGradient id="m" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset=".08" stop-color="${b}"/><stop offset=".92" stop-color="${b}"/><stop offset="1" stop-color="${c}"/></linearGradient>`
      + `<linearGradient id="ear" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#8a96a4"/><stop offset=".5" stop-color="#5b6673"/><stop offset="1" stop-color="#3b434d"/></linearGradient>`
      + `<pattern id="mesh" width="12" height="12" patternUnits="userSpaceOnUse"><rect width="12" height="12" fill="#07090c"/><circle cx="6" cy="6" r="3.2" fill="#18202a"/></pattern>`
      + `<linearGradient id="sheen" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff" stop-opacity=".0"/><stop offset=".5" stop-color="#fff" stop-opacity=".05"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>`
      + `<linearGradient id="gl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".16"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/></linearGradient>`;
    this.rect(0, 0, W, H, '#0b0e12');
    if (opts.ears !== false) {
      this.rect(0, 2, FX + 4, H - 4, 'url(#ear)', 3); this.rect(W - FX - 4, 2, FX + 4, H - 4, 'url(#ear)', 3);
      for (let u = 0; u < Math.max(1, H / UH); u++) for (const sx of [20, W - 20]) { this.add(`<rect x="${sx - 7}" y="${u * UH + 18}" width="14" height="22" rx="7" fill="#0b0e12" stroke="#2a323b"/><rect x="${sx - 7}" y="${u * UH + 60}" width="14" height="22" rx="7" fill="#0b0e12" stroke="#2a323b"/>`); }
      if (H >= 180) for (const sx of [20, W - 20]) this.rect(sx - 8, H / 2 - 40, 16, 80, '#1b2128', 7, 'stroke="#778597"');
    }
    this.rect(FX, 2, FW, H - 4, 'url(#m)', 3, 'stroke="#10151b" stroke-width="2"');
    this.rect(FX + 2, 3, FW - 4, 4, '#ffffff', 0, 'opacity=".12"');
    this.rect(FX, 2, FW, H - 4, 'url(#sheen)', 3);
    this.rect(FX, H - 8, FW, 6, '#000', 0, 'opacity=".35"');
    return this;
  }
  psu(x, y, w, h, color = '#19212a') { // güç modülü
    this.rect(x, y, w, h, color, 4, 'stroke="#5f6f82" stroke-width="1.5"'); this.rect(x + w * .08, y + h * .18, w * .5, h * .64, '#0c1117', 3);
    for (let i = 0; i < 6; i++) this.line(x + w * .1, y + h * (.28 + i * .09), x + w * .54, y + h * (.28 + i * .09), '#2d3a48', 1.5);
    this.rect(x + w * .66, y + h * .25, w * .24, h * .5, '#101820', 3, 'stroke="#5f6f82"');
    return this.led(x + w * .72, y + h * .82, '#43e08a', Math.max(3, h * .06));
  }
  bays(x, y, w, h, count, type = 'nvme') { // sürücü yuvaları
    if (!count) return this;
    const sled = type === 'hdd' ? 1 : 0;
    const rows = type === 'hdd' ? Math.max(1, Math.round(this.H / UH * (this.H / UH > 6 ? 3.5 : 1.5))) : Math.max(1, Math.round(this.H / UH * (this.H / UH > 6 ? 3 : 1)));
    let rr = Math.min(rows, count); if (this.H <= UH) rr = 1;
    const cols = Math.ceil(count / rr), gx = 6, gy = 6, bw = (w - gx * (cols - 1)) / cols, bh = (h - gy * (rr - 1)) / rr;
    for (let i = 0; i < count; i++) {
      const c = i % cols, r = Math.floor(i / cols), bx = x + c * (bw + gx), by = y + r * (bh + gy);
      this.rect(bx, by, bw, bh, '#10161d', 3, 'stroke="#4a5767" stroke-width="1.5"');
      this.rect(bx + 3, by + 3, bw - 6, bh - 6, type === 'hdd' ? '#1a222b' : '#141b23', 2);
      const gl = Math.min(8, Math.floor((bh - 14) / 6));
      for (let k = 0; k < gl; k++) this.line(bx + 7, by + 8 + k * ((bh - 18) / Math.max(1, gl - 1)), bx + bw - 7 - (type === 'hdd' ? 18 : 0), by + 8 + k * ((bh - 18) / Math.max(1, gl - 1)), '#2a3644', 2);
      this.rect(bx + bw - 8 - (bw > 30 ? 4 : 0), by + bh * .2, Math.min(7, bw * .22), bh * .6, '#5a6a7c', 1.5);
      if (bw > 20 && (i % 3 === 0 || count <= 12)) this.led(bx + Math.min(10, bw * .3), by + bh - 8, i % 5 === 4 ? '#ffb020' : '#43e08a', Math.min(3.5, bw * .09), true);
    }
    return this;
  }
  ctrl(x, y, h) { // güç düğmesi, LED, USB
    this.circ(x + 22, y + h / 2, 17, '#0e1319', 'stroke="#6a7a8c" stroke-width="2"');
    this.circ(x + 22, y + h / 2, 9, 'none', `stroke="${this.acc}" stroke-width="3"`); this.line(x + 22, y + h / 2 - 12, x + 22, y + h / 2 - 3, this.acc, 3);
    this.led(x + 62, y + h / 2 - 10, '#43e08a', 5); this.led(x + 62, y + h / 2 + 10, '#4aa3ff', 5);
    this.rect(x + 82, y + h / 2 - 8, 28, 16, '#0b1015', 2, 'stroke="#6a7a8c"'); return this;
  }
  grille(x, y, w, h, n = 0) { this.mesh(x, y, w, h); if (n) for (let i = 1; i < n; i++) this.line(x + i * w / n, y, x + i * w / n, y + h, '#05070a', 3); return this; }
  ports(x, y, w, h, n, kind = 'sfp', rows = 1) { // anahtar portları
    const cols = Math.ceil(n / rows), gx = 4, pw = (w - gx * (cols - 1)) / cols, ph = (h - 6 * (rows - 1)) / rows;
    for (let i = 0; i < n; i++) {
      const c = i % cols, r = Math.floor(i / cols), px = x + c * (pw + gx), py = y + r * (ph + 6);
      if (kind === 'rj45') { this.rect(px, py, pw, ph, '#0b0f14', 2, 'stroke="#5b6b7d"'); this.rect(px + pw * .2, py + ph * .55, pw * .6, ph * .3, '#c9a24a', 0, 'opacity=".85"'); }
      else { this.rect(px, py, pw, ph, '#0a0d11', 2, 'stroke="#7a8a9c" stroke-width="1.5"'); this.rect(px + 3, py + 3, pw - 6, ph - 6, '#161d26', 1); this.rect(px + pw * .25, py + ph * .35, pw * .5, ph * .3, '#05070a', 1); }
      if (pw > 16 && (i % 2 === 0)) this.led(px + pw / 2, py - 2 + (r ? ph + 6 : -0), i % 7 === 3 ? '#ffb020' : '#43e08a', 2.2, true);
    }
    return this;
  }
  lcd(x, y, w, h, lines = 2) {
    this.rect(x, y, w, h, '#05090d', 4, 'stroke="#5b6b7d" stroke-width="2"'); this.rect(x + 4, y + 4, w - 8, h - 8, '#0f2a26', 2);
    for (let i = 0; i < lines; i++) this.rect(x + 12, y + 12 + i * (h - 24) / lines, (w - 24) * (0.9 - i * .25), Math.max(4, (h - 24) / lines * .45), '#46e8c4', 1, 'opacity=".75"');
    return this;
  }
  toString() {
    const vb = `0 0 ${W} ${this.H}`;
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}" width="${W}" height="${this.H}" preserveAspectRatio="none"><defs>${this.defs}</defs>${this.s.join('')}<rect x="0" y="0" width="${W}" height="${this.H}" fill="url(#gl)" opacity=".5"/></svg>`;
  }
}
const f = n => Math.round(n * 10) / 10;
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

module.exports = { Art, W, UH, FX, FW, ACC, CATM, num, f, esc, OUT };
