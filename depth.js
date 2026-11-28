/**
 * ECHO//SHIFT — DERİNLİK & ATMOSFER KATMANI v7 (depth.js)
 * ---------------------------------------------------------------------------
 * retro.js'ten SONRA yüklenir. Yalnızca GÖRÜNÜMÜ değiştirir; oyun mantığı,
 * hitbox'lar, hasar, dalga sistemi aynen kalır.
 *
 * Referans görsellerden alınan fikirler:
 *   • Dinamik aydınlatma: karanlık ortam + oyuncu/mermi/düşman ışıkları (bloom)
 *   • Sis katmanları, havada süzülen kıvılcım/yaprak parçacıkları
 *   • 3B hissi veren taş duvarlar, lamba direkleri, neon altıgen kalkan panelleri
 *   • Yerde kalıcı boya sıçramaları (düşman öldükçe birikir, yavaşça solar)
 *   • Mermi izleri (magenta piksel kuyruğu), karanlık çekirdekli düşman mermileri
 *   • Sprite kalınlığı (voxel yüzeyi), yerden yükselen yumuşak gölgeler
 *   • Sersemleyen düşmanlarda elektrik arkları, boss altında rün çemberi
 *
 * Eski görünüme dönmek için index.html'deki depth.js satırını silmen yeterli.
 */
(function () {
  'use strict';

  var R = window.RETRO;
  if (!R || typeof GameEngine === 'undefined') { return; }

  var PX = R.PX, PAL = R.PAL, L = R.L, bayer = R.bayer, hash2 = R.hash2;
  var rect = R.rect, dot = R.dot, line = R.line, ring = R.ring, disc = R.disc;
  var plotD = R.plotD, mix = R.mix, hexToRgb = R.hexToRgb, mk = R.makeCanvas;
  var sprite = R.sprite;

  // Duvar ölçüleri (düşük çözünürlük pikseli)
  var TW = 14;   // üst (arka) duvar yüksekliği
  var SW = 5;    // yan duvar kalınlığı
  var BW = 4;    // alt (ön) duvar kalınlığı
  var PS = 24;   // zemin plakası boyutu

  var MAP = {
    '#00f3ff': PAL.cyan, '#ff0077': PAL.mag, '#a82eff': PAL.purple,
    '#ffaa00': PAL.orange, '#ff2252': PAL.red, '#ffffff': PAL.white,
    '#b829ff': PAL.purple, '#78ff4f': PAL.acid, '#ff8a35': PAL.armor
  };
  function pc(c) { return MAP[c] || c; }

  // ==========================================================================
  // GÜRÜLTÜ YARDIMCILARI
  // ==========================================================================
  function sstep(t) { return t * t * (3 - 2 * t); }
  function vnoise(x, y) {
    var xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi;
    var a = hash2(xi, yi), b = hash2(xi + 1, yi), c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    var u = sstep(xf), v = sstep(yf);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  /** Periyodik (döşenebilir) gürültü — sis dokusu için */
  function pnoise(x, y, P, seed) {
    var xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi;
    function h(i, j) { return hash2(((i % P) + P) % P + seed, ((j % P) + P) % P + seed * 1.7); }
    var a = h(xi, yi), b = h(xi + 1, yi), c = h(xi, yi + 1), d = h(xi + 1, yi + 1);
    var u = sstep(xf), v = sstep(yf);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function clamp01(v) { return v < 0 ? 0 : (v > 1 ? 1 : v); }

  /** Altıgen kafes kenarı (sivri uçlu altıgen). true → kenar çizgisi */
  function hexEdge(px, py, s, th) {
    var q = (Math.sqrt(3) / 3 * px - py / 3) / s, r = (2 / 3 * py) / s;
    var x = q, z = r, y = -x - z;
    var rx = Math.round(x), ry = Math.round(y), rz = Math.round(z);
    var dx = Math.abs(rx - x), dy = Math.abs(ry - y), dz = Math.abs(rz - z);
    if (dx > dy && dx > dz) rx = -ry - rz; else if (dy > dz) ry = -rx - rz; else rz = -rx - ry;
    var cx = s * Math.sqrt(3) * (rx + rz / 2), cy = s * 1.5 * rz;
    var ax = Math.abs(px - cx), ay = Math.abs(py - cy);
    var d = Math.max(ax, ax * 0.5 + ay * 0.866);
    return d > s * 0.866 * th;
  }
  function hexId(px, py, s) {
    var q = (Math.sqrt(3) / 3 * px - py / 3) / s, r = (2 / 3 * py) / s;
    return hash2(Math.round(q) * 3.1, Math.round(r) * 5.7);
  }

  // ==========================================================================
  // IŞIK SPRITE'LARI (radyal gradyan, bir kez üretilir)
  // ==========================================================================
  var LIGHT_COLORS = {
    cyan:   [61, 245, 255],  mag:    [255, 45, 149],  purple: [180, 107, 255],
    orange: [255, 157, 31],  acid:   [120, 255, 79],  yellow: [255, 225, 77],
    white:  [255, 255, 255], red:    [255, 51, 85],   teal:   [40, 190, 200],
    violet: [120, 70, 255]
  };
  var LIGHT = {};
  function buildLightSprites() {
    for (var k in LIGHT_COLORS) {
      var c = LIGHT_COLORS[k], cv = mk(64, 64), x = cv.getContext('2d');
      var g = x.createRadialGradient(32, 32, 0, 32, 32, 32);
      var rgb = c[0] + ',' + c[1] + ',' + c[2];
      g.addColorStop(0.00, 'rgba(' + rgb + ',1)');
      g.addColorStop(0.20, 'rgba(' + rgb + ',0.70)');
      g.addColorStop(0.50, 'rgba(' + rgb + ',0.22)');
      g.addColorStop(0.80, 'rgba(' + rgb + ',0.05)');
      g.addColorStop(1.00, 'rgba(' + rgb + ',0)');
      x.fillStyle = g; x.fillRect(0, 0, 64, 64);
      LIGHT[k] = cv;
    }
  }
  buildLightSprites();

  function putLight(ctx, key, x, y, r, a) {
    if (a <= 0.01) return;
    ctx.globalAlpha = a > 1 ? 1 : a;
    ctx.drawImage(LIGHT[key], x - r, y - r, r * 2, r * 2);
  }

  // ==========================================================================
  // YERLEŞİM — dünya = ekran pikseli. Arena bir "çukur": dört duvarın iç yüzü
  // tek noktalı perspektifle görünür (ekran merkezinden bakılıyormuş gibi).
  // ==========================================================================
  var LS = 4;            // ışık haritası küçültme katsayısı (yumuşak ışık için)
  var LAY = null;        // geçerli yerleşim
  var ENG = null;        // motor referansı (update sarmalayıcısından alınır)

  function lerp(a, b, t) { return a + (b - a) * t; }
  function rgbs(c, k) {  // [r,g,b] * k  → css
    return 'rgb(' + Math.max(0, Math.min(255, Math.round(c[0] * k))) + ',' +
      Math.max(0, Math.min(255, Math.round(c[1] * k))) + ',' + Math.max(0, Math.min(255, Math.round(c[2] * k))) + ')';
  }

  function buildLayout(W, H) {
    var x0 = Math.round(W * 0.052), y0 = Math.round(H * 0.125);
    var x1 = W - x0, y1 = H - Math.round(H * 0.06);
    var m = Math.min(W, H), s = Math.max(22, Math.min(40, Math.round(m * 0.042)));
    var spots = [[0.25, 0.30], [0.75, 0.30], [0.25, 0.74], [0.75, 0.74]];
    var covers = spots.map(function (p) {
      return { x: Math.round(lerp(x0, x1, p[0])), y: Math.round(lerp(y0, y1, p[1])), s: s, r: s * 1.22, h: Math.round(s * 2.5) };
    });
    LAY = { W: W, H: H, x0: x0, y0: y0, x1: x1, y1: y1, covers: covers };
    return LAY;
  }

  /** Duvar yüzeyi noktası. side 0=üst 1=alt 2=sol 3=sağ; s: 0=ekran kenarı → 1=zemin; t: yan boyunca */
  function wallPt(side, s, t) {
    var A = LAY;
    switch (side) {
      case 0:  return [lerp(lerp(0, A.x0, s), lerp(A.W, A.x1, s), t), lerp(0, A.y0, s)];
      case 1:  return [lerp(lerp(0, A.x0, s), lerp(A.W, A.x1, s), t), lerp(A.H, A.y1, s)];
      case 2:  return [lerp(0, A.x0, s), lerp(lerp(0, A.y0, s), lerp(A.H, A.y1, s), t)];
      default: return [lerp(A.W, A.x1, s), lerp(lerp(0, A.y0, s), lerp(A.H, A.y1, s), t)];
    }
  }
  function wq(cx, side, s0, s1, t0, t1, fill) {
    var a = wallPt(side, s0, t0), b = wallPt(side, s0, t1), c = wallPt(side, s1, t1), d = wallPt(side, s1, t0);
    cx.beginPath(); cx.moveTo(a[0], a[1]); cx.lineTo(b[0], b[1]); cx.lineTo(c[0], c[1]); cx.lineTo(d[0], d[1]); cx.closePath();
    if (fill) { cx.fillStyle = fill; cx.fill(); }
  }
  function wline(cx, side, s0, t0, s1, t1) {
    var a = wallPt(side, s0, t0), b = wallPt(side, s1, t1);
    cx.beginPath(); cx.moveTo(a[0], a[1]); cx.lineTo(b[0], b[1]); cx.stroke();
  }

  // ==========================================================================
  // ZEMİN (tam çözünürlük): kayık plakalar, yükseltilmiş paneller, rünler,
  // pikselli yosun lekeleri, merkez platform
  // ==========================================================================
  function buildFloor(W, H) {
    var A = LAY, cv = mk(W, H), cx = cv.getContext('2d');
    var m = Math.min(W, H), TS = Math.max(64, Math.min(120, Math.round(m / 7.2)));
    var biome = document.body.dataset.dimension || 'neon';
    var palettes = {
      ocean: { tones:[[20,66,110],[22,82,130],[16,52,96],[28,97,139]], top:'#07547a', bottom:'#081c48', tint:'rgba(0,132,220,.20)', accent:'#42ddff' },
      virus: { tones:[[31,74,48],[43,89,48],[21,57,46],[51,104,55]], top:'#16472e', bottom:'#0b2028', tint:'rgba(65,190,45,.20)', accent:'#8dff54' },
      time:  { tones:[[82,39,104],[102,43,118],[62,32,92],[119,49,115]], top:'#5b2476', bottom:'#17143c', tint:'rgba(205,35,172,.18)', accent:'#ff62d0' },
      ash:   { tones:[[95,45,28],[119,50,23],[75,35,27],[137,56,24]], top:'#662b1d', bottom:'#1b1420', tint:'rgba(235,73,16,.22)', accent:'#ff873b' }
    };
    var theme = palettes[biome] || { tones:[[112,98,196],[124,108,210],[100,88,184],[134,118,220]], top:'#6a5cc0', bottom:'#5b4eb0', tint:'rgba(100,70,185,.06)', accent:'#5aeaff' };
    var tones = theme.tones;
    var g = cx.createLinearGradient(0, A.y0, 0, A.y1);
    g.addColorStop(0, theme.top); g.addColorStop(1, theme.bottom);
    cx.fillStyle = g; cx.fillRect(0, 0, W, H);

    var rows = Math.ceil(H / TS) + 1, cols = Math.ceil(W / TS) + 2, r, c;
    for (r = 0; r < rows; r++) {
      var off = (r & 1) ? TS * 0.5 : 0;
      for (c = -1; c < cols; c++) {
        var x = c * TS - off, y = r * TS, hs = hash2(c * 1.7 + 3, r * 2.3 + 1);
        var tone = tones[Math.floor(hs * 4) % 4];
        cx.fillStyle = rgbs(tone, 1); cx.fillRect(x, y, TS, TS);
        // kenar bevel
        cx.fillStyle = 'rgba(255,255,255,0.14)'; cx.fillRect(x + 1, y + 1, TS - 2, 3); cx.fillRect(x + 1, y + 1, 3, TS - 2);
        cx.fillStyle = 'rgba(10,5,40,0.32)'; cx.fillRect(x + 1, y + TS - 4, TS - 2, 3); cx.fillRect(x + TS - 4, y + 1, 3, TS - 2);
        cx.fillStyle = '#0c0828'; cx.fillRect(x, y, TS, 2); cx.fillRect(x, y, 2, TS);
        // yükseltilmiş / gömme panel
        if (hs > 0.45) {
          var inset = Math.round(TS * 0.16), raised = hs > 0.72;
          cx.fillStyle = raised ? 'rgba(255,255,255,0.07)' : 'rgba(5,0,30,0.18)';
          cx.fillRect(x + inset, y + inset, TS - inset * 2, TS - inset * 2);
          cx.fillStyle = raised ? 'rgba(255,255,255,0.22)' : 'rgba(5,0,30,0.4)';
          cx.fillRect(x + inset, y + inset, TS - inset * 2, 2); cx.fillRect(x + inset, y + inset, 2, TS - inset * 2);
          cx.fillStyle = raised ? 'rgba(5,0,30,0.4)' : 'rgba(255,255,255,0.18)';
          cx.fillRect(x + inset, y + TS - inset - 2, TS - inset * 2, 2); cx.fillRect(x + TS - inset - 2, y + inset, 2, TS - inset * 2);
        }
        // rün
        if (hs > 0.08 && hs < 0.2) {
          cx.strokeStyle = 'rgba(70,235,250,0.55)'; cx.lineWidth = 2;
          var mx = x + TS / 2, my = y + TS / 2, q = TS * 0.16;
          cx.beginPath(); cx.moveTo(mx, my - q * 1.6); cx.lineTo(mx + q, my); cx.lineTo(mx, my + q * 1.6); cx.lineTo(mx - q, my); cx.closePath();
          cx.moveTo(mx - q * 1.8, my); cx.lineTo(mx + q * 1.8, my); cx.stroke();
        }
        // havalandırma
        if (hs > 0.92) {
          cx.fillStyle = '#0a0624';
          for (var v = 0; v < 4; v++) cx.fillRect(x + TS * 0.28, y + TS * 0.3 + v * TS * 0.12, TS * 0.44, TS * 0.06);
        }
        // gösterge ışığı
        if (hs > 0.86 && hs <= 0.9) { cx.fillStyle = '#ff4fb0'; cx.fillRect(x + TS - 14, y + 10, 5, 5); }
        if (hs > 0.80 && hs <= 0.84) { cx.fillStyle = '#4af5ff'; cx.fillRect(x + 10, y + TS - 15, 5, 5); }
      }
    }
    // yeşil/cyan veri hatları (referans 2)
    cx.strokeStyle = 'rgba(120,255,120,0.30)'; cx.lineWidth = 2;
    cx.setLineDash([14, 8]);
    for (r = 0; r < 3; r++) {
      var yy = lerp(A.y0, A.y1, 0.2 + r * 0.3) + 0.5;
      cx.beginPath(); cx.moveTo(A.x0, yy); cx.lineTo(A.x1, yy); cx.stroke();
    }
    cx.setLineDash([]);

    // pikselli tane (voxel dokusu)
    var gN = mk(64, 64), gx = gN.getContext('2d'), gi = gx.createImageData(64, 64), n;
    for (n = 0; n < 64 * 64; n++) {
      var hv = hash2(n % 64, (n / 64) | 0), a = hv < 0.5 ? 0 : (hv - 0.5) * 0.5;
      var o = n * 4, dark = hv < 0.25;
      gi.data[o] = dark ? 5 : 255; gi.data[o + 1] = dark ? 0 : 255; gi.data[o + 2] = dark ? 30 : 255;
      gi.data[o + 3] = dark ? Math.round((0.25 - hv) * 190) : Math.round(a * 255 * 0.5);
    }
    gx.putImageData(gi, 0, 0);
    var gB = mk(256, 256), gbx = gB.getContext('2d'); gbx.imageSmoothingEnabled = false; gbx.drawImage(gN, 0, 0, 256, 256);
    cx.fillStyle = cx.createPattern(gB, 'repeat'); cx.fillRect(0, 0, W, H);

    // yosun / ıslak teal lekeler: 8px'lik bloklar (referans 1)
    var cell = 8, tealA = 'rgba(24,128,140,0.55)', tealB = 'rgba(10,64,84,0.62)';
    var cxc = W / 2, cyc = (A.y0 + A.y1) / 2, maxD = Math.hypot(W / 2, H / 2);
    for (var yy2 = A.y0 - 10; yy2 < A.y1 + 10; yy2 += cell) {
      for (var xx = A.x0 - 10; xx < A.x1 + 10; xx += cell) {
        var vd = Math.hypot(xx - cxc, yy2 - cyc) / maxD;
        var mm = vnoise(xx / 150 + 7, yy2 / 150) * 0.62 + vnoise(xx / 46, yy2 / 46) * 0.38 + (vd - 0.45) * 0.4;
        if (mm > 0.68) {
          var kk = clamp01((mm - 0.68) / 0.08);
          if (bayer(xx >> 3, yy2 >> 3) < kk) { cx.fillStyle = mm > 0.8 ? tealB : tealA; cx.fillRect(xx, yy2, cell, cell); }
        }
      }
    }

    // merkez arena platformu
    var pcx = W / 2, pcy = (A.y0 + A.y1) / 2, base = Math.min(A.x1 - A.x0, A.y1 - A.y0);
    var R1 = base * 0.18, R2 = base * 0.30;
    cx.fillStyle = 'rgba(20,8,60,0.22)'; cx.beginPath(); cx.arc(pcx, pcy, R2, 0, 6.2832); cx.fill();
    cx.lineWidth = 6; cx.strokeStyle = 'rgba(10,5,40,0.7)'; cx.beginPath(); cx.arc(pcx, pcy + 3, R2, 0, 6.2832); cx.stroke();
    cx.lineWidth = 4; cx.strokeStyle = 'rgba(190,175,255,0.55)'; cx.beginPath(); cx.arc(pcx, pcy, R2, 0, 6.2832); cx.stroke();
    cx.lineWidth = 3; cx.strokeStyle = 'rgba(190,175,255,0.4)'; cx.beginPath(); cx.arc(pcx, pcy, R1, 0, 6.2832); cx.stroke();
    cx.lineWidth = 3; cx.strokeStyle = 'rgba(70,235,250,0.5)'; cx.setLineDash([10, 14]);
    cx.beginPath(); cx.arc(pcx, pcy, (R1 + R2) / 2, 0, 6.2832); cx.stroke(); cx.setLineDash([]);
    cx.lineWidth = 2; cx.strokeStyle = 'rgba(190,175,255,0.3)';
    for (n = 0; n < 8; n++) {
      var an = n * Math.PI / 4 + Math.PI / 8;
      cx.beginPath(); cx.moveTo(pcx + Math.cos(an) * R1, pcy + Math.sin(an) * R1); cx.lineTo(pcx + Math.cos(an) * R2, pcy + Math.sin(an) * R2); cx.stroke();
    }

    // duvar dibi ortam kararması (AO)
    var ao = 70, gr;
    gr = cx.createLinearGradient(0, A.y0, 0, A.y0 + ao); gr.addColorStop(0, 'rgba(5,2,25,0.78)'); gr.addColorStop(1, 'rgba(5,2,25,0)');
    cx.fillStyle = gr; cx.fillRect(0, A.y0, W, ao);
    gr = cx.createLinearGradient(0, A.y1, 0, A.y1 - ao); gr.addColorStop(0, 'rgba(5,2,25,0.7)'); gr.addColorStop(1, 'rgba(5,2,25,0)');
    cx.fillStyle = gr; cx.fillRect(0, A.y1 - ao, W, ao);
    gr = cx.createLinearGradient(A.x0, 0, A.x0 + ao, 0); gr.addColorStop(0, 'rgba(5,2,25,0.7)'); gr.addColorStop(1, 'rgba(5,2,25,0)');
    cx.fillStyle = gr; cx.fillRect(A.x0, 0, ao, H);
    gr = cx.createLinearGradient(A.x1, 0, A.x1 - ao, 0); gr.addColorStop(0, 'rgba(5,2,25,0.7)'); gr.addColorStop(1, 'rgba(5,2,25,0)');
    cx.fillStyle = gr; cx.fillRect(A.x1 - ao, 0, ao, H);
    // Theme-specific pixel motifs layered over the shared arena architecture.
    cx.save(); cx.globalCompositeOperation = 'source-atop'; cx.fillStyle = theme.tint; cx.fillRect(A.x0, A.y0, A.x1-A.x0, A.y1-A.y0); cx.restore();
    cx.save(); cx.globalAlpha = 0.68; cx.strokeStyle = theme.accent; cx.lineWidth = 2;
    var centerX = W/2, centerY = (A.y0+A.y1)/2, baseR=Math.min(A.x1-A.x0,A.y1-A.y0)*.30;
    if (biome === 'ocean') {
      for (var oi=0; oi<5; oi++) { cx.globalAlpha=.24+(oi%2)*.12; cx.beginPath(); cx.ellipse(centerX,centerY,baseR*(.45+oi*.16),baseR*(.24+oi*.08),0,0,Math.PI*2); cx.stroke(); }
      for (var ob=0; ob<18; ob++) { var bx=A.x0+hash2(ob,7)*(A.x1-A.x0), by=A.y0+hash2(ob,29)*(A.y1-A.y0); cx.globalAlpha=.42; cx.beginPath(); cx.arc(bx,by,3+hash2(ob,2)*5,0,Math.PI*2); cx.stroke(); }
    } else if (biome === 'virus') {
      for (var vi=0; vi<17; vi++) { var vx=A.x0+hash2(vi,41)*(A.x1-A.x0), vy=A.y0+hash2(vi,17)*(A.y1-A.y0), vr=8+hash2(vi,13)*16; cx.globalAlpha=.3; cx.beginPath(); cx.arc(vx,vy,vr,0,Math.PI*2); cx.stroke(); cx.beginPath(); cx.arc(vx,vy,vr*.45,0,Math.PI*2); cx.stroke(); }
    } else if (biome === 'time') {
      cx.globalAlpha=.32; [0.18,.3,.43].forEach(function(k){cx.beginPath();cx.arc(centerX,centerY,baseR*k/.30,0,Math.PI*2);cx.stroke();});
      for(var ti=0;ti<16;ti++){var ta=ti*Math.PI/8, tr=baseR*.72;cx.globalAlpha=.46;cx.beginPath();cx.moveTo(centerX+Math.cos(ta)*tr,centerY+Math.sin(ta)*tr);cx.lineTo(centerX+Math.cos(ta)*(tr+12),centerY+Math.sin(ta)*(tr+12));cx.stroke();}
    } else if (biome === 'ash') {
      for(var ai=0;ai<14;ai++){var ax=A.x0+hash2(ai,71)*(A.x1-A.x0), ay=A.y0+hash2(ai,89)*(A.y1-A.y0);cx.globalAlpha=.34;cx.beginPath();cx.moveTo(ax,ay);cx.lineTo(ax+(hash2(ai,5)-.5)*34,ay+18);cx.lineTo(ax+(hash2(ai,9)-.5)*52,ay+42);cx.stroke();}
    }
    cx.restore();
    return cv;
  }

  // ==========================================================================
  // DUVARLAR (ön plan, tek noktalı perspektif) + lambalar + neon paneller
  // ==========================================================================
  function drawLamp(cx, x, y) {
    cx.fillStyle = '#0d0824'; cx.fillRect(x - 11, y - 5, 22, 9);
    cx.fillStyle = '#4a3d9a'; cx.fillRect(x - 11, y - 5, 22, 2);
    cx.fillStyle = '#0d0824'; cx.fillRect(x - 3, y - 56, 6, 52);
    cx.fillStyle = '#3a2f80'; cx.fillRect(x - 3, y - 56, 2, 52);
    // fener: üst yüz + ön yüz
    cx.fillStyle = '#2b2166'; cx.fillRect(x - 13, y - 86, 26, 6);
    cx.fillStyle = '#6a5cc0'; cx.fillRect(x - 13, y - 86, 26, 2);
    cx.fillStyle = '#120a30'; cx.fillRect(x - 11, y - 80, 22, 24);
    var g = cx.createLinearGradient(0, y - 78, 0, y - 58);
    g.addColorStop(0, '#f2ffff'); g.addColorStop(1, '#35d8ea');
    cx.fillStyle = g; cx.fillRect(x - 8, y - 77, 16, 18);
    cx.fillStyle = 'rgba(255,255,255,0.8)'; cx.fillRect(x - 6, y - 75, 3, 12);
  }

  function drawPylon(cx, side, t) {
    var p0 = wallPt(side, 0, t), p1 = wallPt(side, 1, t);
    var w0 = 13, w1 = 7;
    cx.fillStyle = '#0b0724';
    cx.beginPath(); cx.moveTo(p0[0] - w0, p0[1]); cx.lineTo(p0[0] + w0, p0[1]); cx.lineTo(p1[0] + w1, p1[1]); cx.lineTo(p1[0] - w1, p1[1]); cx.closePath(); cx.fill();
    cx.fillStyle = '#2c1c5a'; cx.fillRect(p0[0] - w0, p0[1], 2, p1[1] - p0[1]);
    var n = 8, k;
    for (k = 0; k < n; k++) {
      var s0 = (k + 0.15) / n, s1 = (k + 0.8) / n;
      var a = wallPt(side, s0, t), b = wallPt(side, s1, t), wa = lerp(w0, w1, s0) * 0.45, wb = lerp(w0, w1, s1) * 0.45;
      cx.fillStyle = '#ff3fa5';
      cx.beginPath(); cx.moveTo(a[0] - wa, a[1]); cx.lineTo(a[0] + wa, a[1]); cx.lineTo(b[0] + wb, b[1]); cx.lineTo(b[0] - wb, b[1]); cx.closePath(); cx.fill();
      cx.fillStyle = '#ffe3f4'; cx.fillRect(a[0] - 1, a[1], 2, b[1] - a[1]);
      // dikenler
      var sp = wallPt(side, (k + 0.5) / n, t), sw = lerp(w0, w1, (k + 0.5) / n);
      cx.fillStyle = '#ff3fa5';
      cx.beginPath(); cx.moveTo(sp[0] - sw, sp[1] - 2); cx.lineTo(sp[0] - sw - 9, sp[1] + 3); cx.lineTo(sp[0] - sw, sp[1] + 5); cx.fill();
      cx.beginPath(); cx.moveTo(sp[0] + sw, sp[1] - 2); cx.lineTo(sp[0] + sw + 9, sp[1] + 3); cx.lineTo(sp[0] + sw, sp[1] + 5); cx.fill();
    }
  }

  function hexPanel(cx, side, tA, tB, sA, sB) {
    var A = LAY;
    wq(cx, side, sA, sB, tA, tB, '#220a38');
    var pw = (tB - tA) * A.W, ph = (sB - sA) * (side === 0 ? A.y0 : A.H - A.y1);
    var R = Math.max(10, ph / 3.4), dx = R * 1.732, dy = R * 1.5, row, col, k;
    cx.save();
    wq(cx, side, sA, sB, tA, tB); cx.clip();
    for (row = -1; row * dy < ph + R; row++) {
      for (col = -1; col * dx < pw + R; col++) {
        var u = col * dx + ((row & 1) ? dx / 2 : 0), v = row * dy, hv = hash2(col * 3.3, row * 7.1);
        cx.beginPath();
        for (k = 0; k < 6; k++) {
          var an = Math.PI / 6 + k * Math.PI / 3;
          var p = wallPt(side, sA + (v + Math.sin(an) * R * 0.9) / ph * (sB - sA), tA + (u + Math.cos(an) * R * 0.9) / pw * (tB - tA));
          if (k === 0) cx.moveTo(p[0], p[1]); else cx.lineTo(p[0], p[1]);
        }
        cx.closePath();
        cx.fillStyle = hv > 0.62 ? 'rgba(255,70,170,0.45)' : (hv < 0.2 ? 'rgba(255,160,220,0.30)' : 'rgba(80,10,70,0.5)');
        cx.fill();
        cx.lineWidth = 2; cx.strokeStyle = hv > 0.85 ? '#ffe3f4' : '#ff5ab8'; cx.stroke();
      }
    }
    cx.restore();
    cx.lineWidth = 3; cx.strokeStyle = '#0a0620';
    wline(cx, side, sA, tA, sB, tA); wline(cx, side, sA, tB, sB, tB);
  }

  function buildWalls(W, H) {
    var A = LAY, cv = mk(W, H), cx = cv.getContext('2d');
    var cfg = [
      { id: 0, nS: 5, nT: Math.max(10, Math.round(W / 96)), tone: [104, 88, 196] },
      { id: 1, nS: 3, nT: Math.max(10, Math.round(W / 96)), tone: [84, 96, 176] },
      { id: 2, nS: 3, nT: Math.max(6, Math.round(H / 84)),  tone: [98, 84, 190] },
      { id: 3, nS: 3, nT: Math.max(6, Math.round(H / 84)),  tone: [98, 84, 190] }
    ];
    var i, j, f;
    cfg.forEach(function (sd) {
      for (i = 0; i < sd.nS; i++) {
        for (j = -1; j < sd.nT; j++) {
          var off = (i & 1) ? 0.5 : 0;
          var t0 = Math.max(0, (j + off) / sd.nT), t1 = Math.min(1, (j + 1 + off) / sd.nT);
          if (t1 <= t0) continue;
          var s0 = i / sd.nS, s1 = (i + 1) / sd.nS, h = hash2(i * 7.3 + sd.id * 3.1, j * 1.9 + sd.id);
          f = 1.22 - 0.72 * (s0 + s1) / 2 + (h - 0.5) * 0.22;
          wq(cx, sd.id, s0, s1, t0, t1, rgbs(sd.tone, f));
          cx.fill();
          // blok yüzü bevel (üst kenar açık, alt kenar koyu)
          cx.lineWidth = 2; cx.strokeStyle = 'rgba(205,190,255,0.30)'; wline(cx, sd.id, s0, t0, s0, t1);
          cx.strokeStyle = 'rgba(5,0,30,0.35)'; wline(cx, sd.id, s1, t0, s1, t1);
          wq(cx, sd.id, s0, s1, t0, t1); cx.lineWidth = 2; cx.strokeStyle = '#0d0824'; cx.stroke();
        }
      }
    });

    // üst duvar: neon altıgen kalkanlar + sivri direkler (referans 2)
    hexPanel(cx, 0, 0.215, 0.385, 0.10, 0.92);
    hexPanel(cx, 0, 0.615, 0.785, 0.10, 0.92);
    [0.20, 0.40, 0.60, 0.80].forEach(function (t) { drawPylon(cx, 0, t); });
    // yan duvarlar: cyan rün şeridi
    [2, 3].forEach(function (sd) {
      wq(cx, sd, 0.40, 0.52, 0.06, 0.94, 'rgba(6,3,28,0.8)');
      for (j = 0; j < 16; j++) {
        if (hash2(j * 2.7, sd) < 0.35) continue;
        wq(cx, sd, 0.43, 0.49, 0.08 + j * 0.052, 0.08 + j * 0.052 + 0.03, 'rgba(70,240,255,0.7)');
      }
    });
    // alt duvar: magenta şerit
    wq(cx, 1, 0.42, 0.50, 0.04, 0.96, 'rgba(6,3,28,0.8)');
    for (j = 0; j < 20; j++) {
      if (hash2(j * 1.7, 9) < 0.3) continue;
      wq(cx, 1, 0.44, 0.48, 0.05 + j * 0.045, 0.05 + j * 0.045 + 0.026, 'rgba(255,80,175,0.75)');
    }

    // zemin sınırı: cyan ışıma çizgisi + koyu taban
    [0, 1, 2, 3].forEach(function (sd) {
      for (i = 0; i < 6; i++) {
        var q = 0.84 + i * 0.027;
        wq(cx, sd, q, q + 0.027, 0, 1, 'rgba(5,2,22,' + (0.07 + i * 0.07) + ')');
      }
      cx.lineWidth = 8; cx.strokeStyle = 'rgba(60,230,240,0.13)'; wline(cx, sd, 1, 0, 1, 1);
      cx.lineWidth = 2; cx.strokeStyle = 'rgba(100,245,255,0.7)'; wline(cx, sd, 1, 0, 1, 1);
    });

    // yosun / sarmaşık kütleleri: yalnızca duvar piksellerinin üstüne (referans 1)
    cx.globalCompositeOperation = 'source-atop';
    for (i = 0; i < 26; i++) {
      var mx = hash2(i * 3.7, 1) * W, my = hash2(i * 5.1, 2) * H;
      var onEdge = Math.min(mx / A.x0, (W - mx) / A.x0, my / A.y0, (H - my) / (H - A.y1));
      if (onEdge > 1.6) continue;
      cx.globalAlpha = 0.34 + 0.2 * hash2(i, 3);
      var rr = 70 + hash2(i * 2.1, 4) * 90;
      cx.drawImage(LIGHT.teal, mx - rr, my - rr, rr * 2, rr * 2);
    }
    cx.globalAlpha = 1; cx.globalCompositeOperation = 'source-over';

    // lambalar (zemin kenarında)
    var lamps = [];
    [0.34, 0.56, 0.78].forEach(function (fy, k) {
      var ly = Math.round(lerp(A.y0, A.y1, fy));
      drawLamp(cx, A.x0 + 12, ly); drawLamp(cx, A.x1 - 12, ly);
      lamps.push({ x: A.x0 + 12, y: ly - 68, ph: k * 1.7 }, { x: A.x1 - 12, y: ly - 68, ph: k * 1.7 + 0.9 });
    });
    return { canvas: cv, lamps: lamps };
  }

  // ==========================================================================
  // SİPER BLOKLARI (3B taş sütunlar). Çarpışma: daire (c.r). Mermileri durdurur.
  // ==========================================================================
  function buildCover(c) {
    var A = LAY, s = c.s, h = c.h, f = 1.10, i, e;
    var camx = A.W / 2, camy = A.H / 2;
    var P = [[c.x - s, c.y - s], [c.x + s, c.y - s], [c.x + s, c.y + s], [c.x - s, c.y + s]];
    var T = P.map(function (p) { return [camx + (p[0] - camx) * f, camy + (p[1] - camy) * f - h * 0.95]; });
    var xs = P.concat(T).map(function (p) { return p[0]; }), ys = P.concat(T).map(function (p) { return p[1]; });
    var minX = Math.min.apply(null, xs) - 16, maxX = Math.max.apply(null, xs) + 16;
    var minY = Math.min.apply(null, ys) - 16, maxY = Math.max.apply(null, ys) + 16;
    var cv = mk(Math.ceil(maxX - minX), Math.ceil(maxY - minY)), cx = cv.getContext('2d');
    cx.translate(-minX, -minY);

    function bl(A0, B0, TA, TB, u, v) {
      var a = [lerp(A0[0], B0[0], u), lerp(A0[1], B0[1], u)], b = [lerp(TA[0], TB[0], u), lerp(TA[1], TB[1], u)];
      return [lerp(a[0], b[0], v), lerp(a[1], b[1], v)];
    }
    function area(q) { var a = 0, k; for (k = 0; k < q.length; k++) { var n = q[(k + 1) % q.length]; a += q[k][0] * n[1] - n[0] * q[k][1]; } return a; }
    var south = area([P[2], P[3], T[3], T[2]]);
    var shade = [0.80, 0.70, 1.0, 0.86];            // kuzey, doğu, güney, batı yüz parlaklığı
    var order = [0, 1, 3, 2];
    order.forEach(function (ed) {
      var a0 = P[ed], b0 = P[(ed + 1) % 4], ta = T[ed], tb = T[(ed + 1) % 4];
      var ar = area([a0, b0, tb, ta]);
      if (ar * south < 0) return;                    // arka yüz → görünmez
      var nu = 4, nv = 4, u, v;
      for (v = 0; v < nv; v++) {
        for (u = 0; u < nu; u++) {
          var off = (v & 1) ? 0.5 / nu : 0, uu0 = Math.max(0, u / nu - off), uu1 = Math.min(1, (u + 1) / nu - off);
          if (u === 0 && off) uu0 = 0;
          var p0 = bl(a0, b0, ta, tb, uu0, v / nv), p1 = bl(a0, b0, ta, tb, uu1, v / nv);
          var p2 = bl(a0, b0, ta, tb, uu1, (v + 1) / nv), p3 = bl(a0, b0, ta, tb, uu0, (v + 1) / nv);
          var hv = hash2(u * 3.1 + ed, v * 5.3 + c.x * 0.01);
          var k = shade[ed] * (0.72 + 0.42 * (v + 1) / nv) + (hv - 0.5) * 0.14;
          cx.fillStyle = rgbs([122, 108, 222], k);
          cx.beginPath(); cx.moveTo(p0[0], p0[1]); cx.lineTo(p1[0], p1[1]); cx.lineTo(p2[0], p2[1]); cx.lineTo(p3[0], p3[1]); cx.closePath(); cx.fill();
          cx.lineWidth = 2; cx.strokeStyle = '#0d0824'; cx.stroke();
        }
      }
      // üst kenar neon çizgisi
      cx.lineWidth = 3; cx.strokeStyle = 'rgba(80,245,255,0.85)';
      cx.beginPath(); cx.moveTo(ta[0], ta[1]); cx.lineTo(tb[0], tb[1]); cx.stroke();
      // rün pencere (yalnızca güney yüz)
      if (ed === 2) {
        var m0 = bl(a0, b0, ta, tb, 0.5, 0.5), rw = s * 0.35;
        cx.fillStyle = '#07041a'; cx.fillRect(m0[0] - rw * 0.5, m0[1] - rw * 0.9, rw, rw * 1.8);
        cx.fillStyle = '#46f0ff'; cx.fillRect(m0[0] - rw * 0.28, m0[1] - rw * 0.7, rw * 0.56, rw * 1.4);
        cx.fillStyle = '#ffffff'; cx.fillRect(m0[0] - rw * 0.28, m0[1] - rw * 0.7, rw * 0.14, rw * 1.4);
      }
    });
    // üst yüz
    var g = cx.createLinearGradient(T[0][0], T[0][1], T[2][0], T[2][1]);
    g.addColorStop(0, '#9b8cf0'); g.addColorStop(1, '#6558c4');
    cx.fillStyle = g; cx.beginPath(); cx.moveTo(T[0][0], T[0][1]); for (i = 1; i < 4; i++) cx.lineTo(T[i][0], T[i][1]); cx.closePath(); cx.fill();
    cx.lineWidth = 2; cx.strokeStyle = '#0d0824'; cx.stroke();
    cx.lineWidth = 2; cx.strokeStyle = 'rgba(210,200,255,0.55)'; cx.beginPath(); cx.moveTo(T[0][0], T[0][1]); cx.lineTo(T[1][0], T[1][1]); cx.stroke();
    // gömme plaka + parlayan çekirdek
    var tc = [(T[0][0] + T[2][0]) / 2, (T[0][1] + T[2][1]) / 2], k2 = 0.55;
    var Q = T.map(function (p) { return [lerp(tc[0], p[0], k2), lerp(tc[1], p[1], k2)]; });
    cx.fillStyle = '#2b2166'; cx.beginPath(); cx.moveTo(Q[0][0], Q[0][1]); for (i = 1; i < 4; i++) cx.lineTo(Q[i][0], Q[i][1]); cx.closePath(); cx.fill();
    cx.lineWidth = 2; cx.strokeStyle = '#0d0824'; cx.stroke();
    cx.fillStyle = 'rgba(70,240,255,0.9)'; cx.beginPath(); cx.arc(tc[0], tc[1], s * 0.2, 0, 6.2832); cx.fill();
    cx.fillStyle = '#fff'; cx.beginPath(); cx.arc(tc[0], tc[1], s * 0.08, 0, 6.2832); cx.fill();

    // zemin gölgesi: sağ-alta uzanan yumuşak gölge
    var sx = h * 0.55, sy = h * 0.32;
    var shp = [[Math.min(minX, c.x - s - 10), Math.min(minY, c.y - s - 10)]];
    var sw = Math.ceil(2 * s + sx + 70), shh = Math.ceil(2 * s + sy + 70);
    var sc = mk(sw, shh), sx2 = sc.getContext('2d'), bx = 35 + s, by = 35 + s;
    sx2.shadowColor = 'rgba(4,1,20,0.85)'; sx2.shadowBlur = 16; sx2.shadowOffsetX = 5000;
    sx2.fillStyle = '#000';
    function poly(dx, dy) {
      sx2.beginPath(); for (var k = 0; k < 4; k++) { var px = P[k][0] - c.x + bx + dx - 5000, py = P[k][1] - c.y + by + dy; if (k === 0) sx2.moveTo(px, py); else sx2.lineTo(px, py); } sx2.closePath(); sx2.fill();
    }
    for (i = 0; i <= 8; i++) poly(sx * i / 8, sy * i / 8);
    return { body: { canvas: cv, ox: minX, oy: minY }, shadow: { canvas: sc, ox: c.x - bx, oy: c.y - by } };
  }

  // ==========================================================================
  // STATİK IŞIK HARİTASI (küçük çözünürlük → doğal yumuşaklık)
  // ==========================================================================
  var AMBIENT = [114, 102, 174];
  function buildStaticLight(W, H, walls) {
    var A = LAY, lw = Math.ceil(W / LS), lh = Math.ceil(H / LS);
    var lc = mk(lw, lh), lx = lc.getContext('2d'), gc = mk(lw, lh), gx = gc.getContext('2d');
    lx.fillStyle = 'rgb(' + AMBIENT.join(',') + ')'; lx.fillRect(0, 0, lw, lh);
    gx.fillStyle = '#000'; gx.fillRect(0, 0, lw, lh);
    lx.globalCompositeOperation = 'lighter'; gx.globalCompositeOperation = 'lighter';
    function L2(key, x, y, r, a, ga) { putLight(lx, key, x / LS, y / LS, r / LS, a); if (ga) putLight(gx, key, x / LS, y / LS, r * 0.7 / LS, ga); }

    L2('violet', W / 2, (A.y0 + A.y1) / 2, Math.min(W, H) * 0.62, 0.55, 0.05);
    L2('teal', 0, H, H * 0.6, 0.55, 0.06); L2('teal', W, H, H * 0.6, 0.55, 0.06);
    L2('teal', W / 2, H, W * 0.3, 0.30, 0);
    // neon direkler + panel ışıması (üst duvar)
    [0.20, 0.40, 0.60, 0.80].forEach(function (t) { var p = wallPt(0, 0.5, t); L2('mag', p[0], p[1] + 20, 190, 0.95, 0.30); });
    [0.30, 0.70].forEach(function (t) { var p = wallPt(0, 0.5, t); L2('mag', p[0], p[1] + 70, 300, 0.55, 0.10); });
    // yan duvar rünleri + alt şerit
    [2, 3].forEach(function (sd) { var p = wallPt(sd, 0.46, 0.5); L2('cyan', p[0], p[1], 240, 0.35, 0.05); });
    // lambalar
    walls.lamps.forEach(function (lp) { L2('cyan', lp.x, lp.y + 6, 220, 0.9, 0.5); });
    // siper tepe ışıkları
    A.covers.forEach(function (c) { L2('violet', c.x, c.y - c.h * 0.4, 150, 0.55, 0); L2('cyan', c.x, c.y - c.h * 0.9, 70, 0.7, 0.35); });
    return { light: lc, glow: gc, lw: lw, lh: lh };
  }

  // ==========================================================================
  // SİS, VİNYET, PARÇACIKLAR
  // ==========================================================================
  function buildFogTexture(rgb, seed, maxA) {
    var N = 256, cv = mk(N, N), cx = cv.getContext('2d');
    var img = cx.createImageData(N, N), d = img.data;
    for (var y = 0; y < N; y++) {
      for (var x = 0; x < N; x++) {
        var v = pnoise(x / 64, y / 64, 4, seed) * 0.55 + pnoise(x / 32, y / 32, 8, seed + 9) * 0.32 + pnoise(x / 16, y / 16, 16, seed + 3) * 0.13;
        var a = clamp01((v - 0.46) * 2.6);
        var o = (y * N + x) * 4;
        d[o] = rgb[0]; d[o + 1] = rgb[1]; d[o + 2] = rgb[2]; d[o + 3] = Math.round(a * a * maxA * 255);
      }
    }
    cx.putImageData(img, 0, 0);
    return cv;
  }

  function buildVignette(w, h) {
    var cv = mk(w, h), cx = cv.getContext('2d');
    var g = cx.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.28, w / 2, h / 2, Math.hypot(w, h) * 0.58);
    g.addColorStop(0, 'rgba(2,6,20,0)'); g.addColorStop(0.7, 'rgba(2,6,20,0.25)'); g.addColorStop(1, 'rgba(2,4,16,0.7)');
    cx.fillStyle = g; cx.fillRect(0, 0, w, h);
    return cv;
  }

  function buildMotes(w, h) {
    var out = [], cols = ['#6af7ff', '#b8fbff', '#ff8fd0', '#ff2d95', '#b46bff'];
    var n = Math.max(30, Math.min(90, Math.round(w * h / 12000)));
    for (var i = 0; i < n; i++) {
      out.push({ x: Math.random() * w, y: Math.random() * h, vy: 6 + Math.random() * 16, ph: Math.random() * 6.28,
        sw: 8 + Math.random() * 18, col: cols[(Math.random() * cols.length) | 0], sz: 2 + Math.floor(Math.random() * 3), big: Math.random() < 0.2 });
    }
    return out;
  }

  var SHSPR = (function () {
    var cv = mk(64, 64), x = cv.getContext('2d'), g = x.createRadialGradient(32, 32, 0, 32, 32, 32);
    g.addColorStop(0, 'rgba(3,0,16,0.85)'); g.addColorStop(0.55, 'rgba(3,0,16,0.45)'); g.addColorStop(1, 'rgba(3,0,16,0)');
    x.fillStyle = g; x.fillRect(0, 0, 64, 64); return cv;
  })();

  // ==========================================================================
  // MOTOR BAĞLANTISI
  // ==========================================================================
  GameEngine.prototype._retroResize = function () {
    var W = this.width, H = this.height;
    var w = Math.ceil(W / PX), h = Math.ceil(H / PX);
    var cv = mk(w, h), ctx = cv.getContext('2d');
    ctx.imageSmoothingEnabled = false;

    buildLayout(W, H);
    var walls = buildWalls(W, H);
    var st = buildStaticLight(W, H, walls);
    var dec = mk(W, H), lig = mk(st.lw, st.lh), glo = mk(st.lw, st.lh);
    var fogA = buildFogTexture([60, 210, 220], 11, 0.30);
    var fogB = buildFogTexture([170, 100, 240], 53, 0.26);
    var covers = LAY.covers.map(buildCover);

    this._lo = {
      fx3: true, canvas: cv, ctx: ctx, w: w, h: h,
      bg: buildFloor(W, H), fg: walls.canvas, lamps: walls.lamps, covers: covers,
      lowhp: R.buildLowHealthOverlays(w, h),
      decal: dec, dctx: dec.getContext('2d'), hasDecal: false,
      light: lig, lctx: lig.getContext('2d'), glow: glo, gctx: glo.getContext('2d'), lw: st.lw, lh: st.lh,
      lightStatic: st.light, glowStatic: st.glow,
      vignette: buildVignette(W, H),
      patA: mk(1, 1).getContext('2d').createPattern(fogA, 'repeat'),
      patB: mk(1, 1).getContext('2d').createPattern(fogB, 'repeat'),
      motes: buildMotes(W, H), lastT: 0, lastFade: 0, lastKills: 0
    };
  };


  // ==========================================================================
  // YARDIMCI ÇİZİMLER
  // ==========================================================================
  /** Yumuşak, kademeli zemin gölgesi (gerçek alfa) */
  function softShadow(c, cx, cy, rx, ry, a) {
    return; // gölgeler artık tam çözünürlükte, draw() içinde çiziliyor
    c.fillStyle = '#04020d';
    var layers = [[1.0, 0.16], [0.72, 0.20], [0.44, 0.24]];
    for (var li = 0; li < layers.length; li++) {
      var rrx = Math.max(1, Math.round(rx * layers[li][0]));
      var rry = Math.max(1, Math.round(ry * layers[li][0]));
      c.globalAlpha = (a === undefined ? 1 : a) * layers[li][1];
      for (var dy = -rry; dy <= rry; dy++) {
        var half = Math.floor(rrx * Math.sqrt(Math.max(0, 1 - (dy * dy) / (rry * rry + 0.01))));
        c.fillRect(cx - half, cy + dy, half * 2 + 1, 1);
      }
    }
    c.globalAlpha = 1;
  }

  /** Elektrik arkı: iki nokta arası titreyen çizgi */
  function arc(c, x0, y0, x1, y1, seed, col, core) {
    var segs = 5, px = x0, py = y0;
    for (var i = 1; i <= segs; i++) {
      var k = i / segs;
      var nx = Math.round(x0 + (x1 - x0) * k + (i < segs ? (hash2(seed, i) - 0.5) * 7 : 0));
      var ny = Math.round(y0 + (y1 - y0) * k + (i < segs ? (hash2(i, seed) - 0.5) * 7 : 0));
      c.fillStyle = col; line(c, px, py, nx, ny, 0);
      if (core && i % 2 === 0) { c.fillStyle = core; dot(c, nx, ny, core); }
      px = nx; py = ny;
    }
  }

  function hexOutline(c, cx, cy, r, col) {
    var pts = [], i;
    for (i = 0; i < 6; i++) {
      var a = Math.PI / 6 + i * Math.PI / 3;
      pts.push([cx + Math.round(Math.cos(a) * r), cy + Math.round(Math.sin(a) * r)]);
    }
    c.fillStyle = col;
    for (i = 0; i < 6; i++) line(c, pts[i][0], pts[i][1], pts[(i + 1) % 6][0], pts[(i + 1) % 6][1], 0);
  }

  // ==========================================================================
  // VARLIK ÇİZİMİ SARMALAYICILARI
  // ==========================================================================
  function withDepth(proto, extrude, pre, post) {
    var orig = proto.draw;
    proto.draw = function (c) {
      var info = pre.call(this, c);
      R.noShadow = true; R.extrude = (typeof extrude === 'function') ? extrude.call(this) : extrude;
      c.save(); c.translate(0, -info.lift);
      try { orig.call(this, c); } finally {
        c.restore(); R.noShadow = false; R.extrude = 0;
      }
      if (post) post.call(this, c, info);
    };
  }

  // ---- Oyuncu ----
  withDepth(Player.prototype, 2, function (c) {
    var cx = L(this.x), cy = L(this.y);
    var lift = this.isDashing ? 1 : 2;
    softShadow(c, cx, cy + 7, 6, 2, this.isDashing ? 0.6 : 1);
    // zemine vuran cyan taban ışığı (dither halkası)
    ring(c, cx, cy + 7, 7, PAL.cyanD, 0.18);
    return { lift: lift };
  });

  // ---- Düşmanlar ----
  withDepth(Enemy.prototype,
    function () { return this.type === 'bulwark' ? 3 : 2; },
    function (c) {
      var t = performance.now() / 1000;
      var cx = L(this.x), cy = L(this.y), rr = Math.max(4, L(this.radius));
      var heavy = this.type === 'bulwark';
      var lift = heavy ? 1 : (this.type === 'jumper' ? 1 : 2 + (Math.sin(t * 3 + this.pulsePhase) > 0.3 ? 1 : 0));
      softShadow(c, cx, cy + Math.round(rr * 0.85) + 2, Math.round(rr * 0.95), 2, heavy ? 1 : 0.85);
      return { lift: lift, cx: cx, cy: cy, rr: rr, t: t };
    },
    function (c, info) {
      var cx = info.cx, cy = info.cy, rr = info.rr, t = info.t;
      // Bulwark: altıgen enerji kalkanı (referans 2)
      if (this.type === 'bulwark') {
        var spin = t * 0.8;
        for (var i = 0; i < 6; i++) {
          var a = spin + i * Math.PI / 3;
          var hx = cx + Math.round(Math.cos(a) * (rr + 4)), hy = cy - 1 + Math.round(Math.sin(a) * (rr + 4));
          hexOutline(c, hx, hy, 3, (i % 2) ? PAL.armor : PAL.armorL);
        }
      }
      // Sersemlemiş düşman: elektrik arkları (referans 2)
      if (this.stunTimer > 0) {
        var fr = Math.floor(t * 14), seedBase = fr * 3.17 + (this.pulsePhase || 0) * 9;
        for (var k = 0; k < 3; k++) {
          var ang = hash2(seedBase, k) * 6.283;
          arc(c, cx, cy - 2,
              cx + Math.round(Math.cos(ang) * (rr + 6)), cy - 2 + Math.round(Math.sin(ang) * (rr + 6)),
              seedBase + k, PAL.cyan, PAL.white);
        }
      }
    });

  // ---- Boss ----
  withDepth(BossEnemy.prototype, 0, function (c) {
    var t = performance.now() / 1000;
    var cx = L(this.x), cy = L(this.y), r = this.radius / PX;
    var rot = this.rotation || 0;
    softShadow(c, cx, cy + Math.round(r * 1.1), Math.round(r * 1.05), Math.max(4, Math.round(r * 0.3)), 1);
    // zeminde rün/çağırma çemberi (referans 1'deki platform)
    var R1 = Math.round(r * 1.75);
    ring(c, cx, cy + 2, R1, PAL.mag, 0.55);
    ring(c, cx, cy + 2, R1 - 3, PAL.purpleD, 0.5);
    for (var i = 0; i < 16; i++) {
      var a = rot * 0.5 + i * Math.PI / 8;
      var x0 = cx + Math.round(Math.cos(a) * R1), y0 = cy + 2 + Math.round(Math.sin(a) * R1);
      var x1 = cx + Math.round(Math.cos(a) * (R1 + 3)), y1 = cy + 2 + Math.round(Math.sin(a) * (R1 + 3));
      c.fillStyle = (i % 4 === 0) ? PAL.white : PAL.magL; line(c, x0, y0, x1, y1, 0);
    }
    return { lift: 3 + (Math.sin(t * 2) > 0 ? 1 : 0), cx: cx, cy: cy, r: r, t: t };
  }, function (c, info) {
    // boss çevresinde dönen elektrik arkları
    var fr = Math.floor(info.t * 10);
    for (var k = 0; k < 4; k++) {
      var a = hash2(fr, k) * 6.283, rr2 = info.r * 1.3;
      arc(c, info.cx, info.cy - 3,
          info.cx + Math.round(Math.cos(a) * rr2), info.cy - 3 + Math.round(Math.sin(a) * rr2),
          fr * 1.3 + k, PAL.magL, PAL.white);
    }
  });

  // ---- Kristal ----
  withDepth(EnergyCrystal.prototype, 1, function (c) {
    var cx = L(this.x), cy = L(this.y);
    softShadow(c, cx, cy + 7, 3, 1, 0.9);
    return { lift: 1 };
  });

  // ---- Mermi izleri ----
  function trailOf(o, x, y) {
    var tr = o._tr || (o._tr = []);
    if (o._tl !== undefined && o.lifetime > o._tl + 0.01) tr.length = 0;
    o._tl = o.lifetime;
    var last = tr[tr.length - 1];
    if (last && Math.abs(last[0] - x) + Math.abs(last[1] - y) > 40) tr.length = 0;
    last = tr[tr.length - 1];
    if (!last || last[0] !== x || last[1] !== y) { tr.push([x, y]); if (tr.length > 11) tr.shift(); }
    return tr;
  }

  Projectile.prototype.draw = function (c) {
    var cx = L(this.x), cy = L(this.y), t = Math.floor(performance.now() / 70);
    var sp = Math.hypot(this.vx, this.vy) || 1, ux = this.vx / sp, uy = this.vy / sp;
    var tr = trailOf(this, cx, cy), n = tr.length, i;
    for (i = 0; i < n - 1; i++) {
      var f = (i + 1) / n;
      var jx = Math.round((hash2(i, t) - 0.5) * 2.4), jy = Math.round((hash2(t, i) - 0.5) * 2.4);
      c.fillStyle = f < 0.4 ? PAL.purpleD : (f < 0.75 ? PAL.cyanD : PAL.cyan);
      plotD(c, tr[i][0] + jx, tr[i][1] + jy, f * 1.1);
      if (f > 0.5) { c.fillStyle = PAL.cyanL; plotD(c, tr[i][0], tr[i][1], f * 0.8); }
    }
    // çekirdek: uzun mermi
    for (i = 3; i >= 0; i--) {
      c.fillStyle = i === 0 ? PAL.white : (i < 3 ? PAL.cyanL : PAL.cyan);
      c.fillRect(cx - Math.round(ux * i * 1.4), cy - Math.round(uy * i * 1.4), 1, 1);
    }
    rect(c, cx - 1, cy, 3, 1, PAL.cyan); rect(c, cx, cy - 1, 1, 3, PAL.cyan);
    dot(c, cx, cy, PAL.white);
  };

  EnemyProjectile.prototype.draw = function (c) {
    var cx = L(this.x), cy = L(this.y), col = pc(this.color), t = Math.floor(performance.now() / 80);
    var rr = Math.max(2, L(this.radius));
    var tr = trailOf(this, cx, cy), n = tr.length, i;
    // magenta piksel kuyruğu (referans 1)
    for (i = 0; i < n - 1; i++) {
      var f = (i + 1) / n;
      for (var j = 0; j < 2; j++) {
        var jx = Math.round((hash2(i + j * 7, t) - 0.5) * (4 - f * 2));
        var jy = Math.round((hash2(t + j * 3, i) - 0.5) * (4 - f * 2));
        c.fillStyle = (j === 0) ? col : PAL.white;
        plotD(c, tr[i][0] + jx, tr[i][1] + jy, f * (j === 0 ? 1.0 : 0.25));
      }
    }
    // karanlık çekirdek + parlak halka
    disc(c, cx, cy, rr + 1, col);
    disc(c, cx, cy, rr, '#0a0620');
    ring(c, cx, cy, rr, (t & 1) ? PAL.white : col, 1);
    dot(c, cx - 1, cy - 1, PAL.white);
  };

  // ---- Ses dalgası: elektrik arkları ----
  var _swDraw = SoundWave.prototype.draw;
  SoundWave.prototype.draw = function (c) {
    _swDraw.call(this, c);
    if (!this.active || this.alpha <= 0.15) return;
    var cx = L(this.x), cy = L(this.y), Rr = L(this.radius), fr = Math.floor(performance.now() / 60);
    if (Rr < 6) return;
    for (var k = 0; k < 9; k++) {
      var a = hash2(fr, k) * 6.283;
      var x0 = cx + Math.round(Math.cos(a) * Rr), y0 = cy + Math.round(Math.sin(a) * Rr);
      var a2 = a + 0.12;
      var x1 = cx + Math.round(Math.cos(a2) * (Rr + 5)), y1 = cy + Math.round(Math.sin(a2) * (Rr + 5));
      arc(c, x0, y0, x1, y1, fr + k, PAL.cyanL, PAL.white);
    }
  };

  // ==========================================================================
  // YERDE KALICI BOYA SIÇRAMALARI (tam çözünürlük, referans 2)
  // ==========================================================================
  var SPLAT_COLORS = {
    hunter:   { m: '#ff2d95', d: '#8a1259', l: '#ffc2e6' },
    jumper:   { m: '#ff9d1f', d: '#9a4a00', l: '#ffe99a' },
    watcher:  { m: '#b46bff', d: '#5527b8', l: '#ead9ff' },
    poisoner: { m: '#78ff4f', d: '#1f7a2a', l: '#d8ffb8' },
    bulwark:  { m: '#ff8a35', d: '#8a3d0c', l: '#ffe0aa' },
    boss:     { m: '#ff2d95', d: '#4a1286', l: '#3df5ff' }
  };

  function splat(lo, wx, wy, kind, big) {
    var d = lo.dctx, pal = SPLAT_COLORS[kind] || SPLAT_COLORS.hunter, k = big ? 2.1 : 1, i, pass;
    var rays = Math.round((9 + Math.random() * 6) * (big ? 1.4 : 1)), data = [];
    for (i = 0; i < rays; i++) data.push({ a: Math.random() * 6.283, len: (28 + Math.random() * 62) * k, w: 4 + Math.random() * 7 });
    var blobs = [];
    for (i = 0; i < 7; i++) blobs.push({ x: (Math.random() - 0.5) * 18 * k, y: (Math.random() - 0.5) * 12 * k, r: (8 + Math.random() * 9) * k });
    var drops = [];
    for (i = 0; i < Math.round(18 * k); i++) drops.push({ a: Math.random() * 6.283, r: (30 + Math.random() * 85) * k, s: 1 + Math.random() * 3.2 });

    for (pass = 0; pass < 2; pass++) {
      var oy = pass === 0 ? 3 : 0;
      d.globalAlpha = pass === 0 ? 0.8 : 0.95;
      d.fillStyle = pass === 0 ? pal.d : pal.m;
      blobs.forEach(function (b) { d.beginPath(); d.arc(wx + b.x, wy + b.y + oy, b.r, 0, 6.2832); d.fill(); });
      data.forEach(function (r) {
        var cx2 = Math.cos(r.a), sy2 = Math.sin(r.a), nx = -sy2, ny = cx2;
        d.beginPath();
        d.moveTo(wx + nx * r.w * 0.5, wy + oy + ny * r.w * 0.5);
        d.lineTo(wx + cx2 * r.len, wy + oy + sy2 * r.len);
        d.lineTo(wx - nx * r.w * 0.5, wy + oy - ny * r.w * 0.5);
        d.closePath(); d.fill();
        d.beginPath(); d.arc(wx + cx2 * (r.len + 5), wy + oy + sy2 * (r.len + 5), r.w * 0.38, 0, 6.2832); d.fill();
      });
      drops.forEach(function (p) {
        d.beginPath(); d.arc(wx + Math.cos(p.a) * p.r, wy + oy + Math.sin(p.a) * p.r, p.s, 0, 6.2832); d.fill();
      });
    }
    d.globalAlpha = 0.85; d.fillStyle = pal.l;
    for (i = 0; i < 4; i++) { d.beginPath(); d.ellipse(wx + (Math.random() - 0.5) * 14 * k, wy + (Math.random() - 0.5) * 8 * k - 2, 4 * k, 2 * k, 0, 0, 6.2832); d.fill(); }
    d.globalAlpha = 1;
    lo.hasDecal = true;
  }

  var _onKill = GameEngine.prototype.onEnemyKilled;
  GameEngine.prototype.onEnemyKilled = function (enemy) {
    if (this._lo && this._lo.dctx && enemy) splat(this._lo, enemy.x, enemy.y, enemy.type || 'hunter', enemy.type === 'bulwark');
    return _onKill.call(this, enemy);
  };
  var _onBoss = GameEngine.prototype.onBossKilled;
  GameEngine.prototype.onBossKilled = function () {
    var b = this.boss;
    if (b && this._lo && this._lo.dctx) {
      splat(this._lo, b.x, b.y, 'boss', true);
      for (var i = 0; i < 4; i++) splat(this._lo, b.x + (Math.random() - 0.5) * 240, b.y + (Math.random() - 0.5) * 200, 'hunter', true);
    }
    return _onBoss.call(this);
  };

  // ==========================================================================
  // SİPER / DUVAR ÇARPIŞMASI (yalnızca arena yerleşimi; oyun kuralları aynı)
  // ==========================================================================
  function pushOut(o, rad) {
    if (!LAY) return;
    for (var i = 0; i < LAY.covers.length; i++) {
      var c = LAY.covers[i], dx = o.x - c.x, dy = o.y - c.y, dd = Math.hypot(dx, dy), mn = c.r + rad;
      if (dd < mn) {
        if (dd < 0.001) { dx = 1; dy = 0; dd = 1; }
        o.x = c.x + dx / dd * mn; o.y = c.y + dy / dd * mn;
      }
    }
  }
  function hitsCover(x, y, rad) {
    if (!LAY) return false;
    for (var i = 0; i < LAY.covers.length; i++) {
      var c = LAY.covers[i];
      if (Math.abs(x - c.x) < c.s + rad && Math.abs(y - c.y) < c.s + rad) return true;
    }
    return false;
  }
  function blockProjectile(pr, col) {
    if (!LAY || !pr.active) return;
    var out = pr.x < LAY.x0 || pr.x > LAY.x1 || pr.y < LAY.y0 || pr.y > LAY.y1;
    if (out || hitsCover(pr.x, pr.y, pr.radius * 0.5)) {
      pr.active = false;
      if (ENG && ENG._spawnParticles) ENG._spawnParticles(pr.x, pr.y, col || '#00f3ff', 90, 0.25, 5);
    }
  }

  var _pUpd = Player.prototype.update;
  Player.prototype.update = function (dt, input, aw, ah) {
    _pUpd.call(this, dt, input, aw, ah);
    if (!LAY) return;
    var r = this.radius;
    if (this.x < LAY.x0 + r + 4) { this.x = LAY.x0 + r + 4; this.vx = 0; }
    if (this.x > LAY.x1 - r - 4) { this.x = LAY.x1 - r - 4; this.vx = 0; }
    if (this.y < LAY.y0 + r + 12) { this.y = LAY.y0 + r + 12; this.vy = 0; }
    if (this.y > LAY.y1 - r - 2) { this.y = LAY.y1 - r - 2; this.vy = 0; }
    if (!this.isDashing) pushOut(this, r);
  };

  var _eUpd = Enemy.prototype.update;
  Enemy.prototype.update = function () {
    var res = _eUpd.apply(this, arguments);
    if (this.active) pushOut(this, this.radius * 0.8);
    return res;
  };

  var _prUpd = Projectile.prototype.update;
  Projectile.prototype.update = function () {
    var res = _prUpd.apply(this, arguments);
    blockProjectile(this, '#00f3ff');
    return res;
  };
  var _epUpd = EnemyProjectile.prototype.update;
  EnemyProjectile.prototype.update = function () {
    var res = _epUpd.apply(this, arguments);
    blockProjectile(this, this.color);
    return res;
  };

  var _gUpd = GameEngine.prototype.update;
  GameEngine.prototype.update = function (dt) { ENG = this; return _gUpd.call(this, dt); };

  var _spawnBoss = GameEngine.prototype.spawnBoss;
  GameEngine.prototype.spawnBoss = function () {
    var r = _spawnBoss.apply(this, arguments);
    if (this.boss && LAY) this.boss.y = Math.max(this.boss.y, LAY.y0 + this.boss.radius + 14);
    return r;
  };


  // ==========================================================================
  // CEPHANE PAKETİ (retro.js'te hiç çizilmiyordu)
  // ==========================================================================
  var AMMO = {
    w: 7, h: 7,
    rows: ['KKKKKKK', 'KYYYYYK', 'KYKWKYK', 'KYWWWYK', 'KYKWKYK', 'KyyyyyK', 'KKKKKKK'],
    map: { K: PAL.deep, Y: PAL.yellow, y: '#c98a10', W: '#fff7c2' }
  };
  function drawAmmo(c, ap, t) {
    if (ap.life < 4 && Math.floor(t * 8) % 2 === 0) return;
    var cx = L(ap.x), cy = L(ap.y) + Math.round(Math.sin(ap.phase));
    softShadow(c, cx, L(ap.y) + 6, 4, 1, 0.9);
    R.extrude = 1; sprite(c, AMMO, cx, cy - 1, false); R.extrude = 0;
    if (Math.sin(t * 5 + ap.x) > 0.9) { dot(c, cx + 4, cy - 5, PAL.white); dot(c, cx + 4, cy - 4, PAL.yellow); dot(c, cx + 4, cy - 6, PAL.yellow); }
  }

  // ==========================================================================
  // IŞIKLANDIRMA (dünya piksel koordinatları; ışık haritası LS kat küçük)
  // ==========================================================================
  var ENEMY_LIGHT = { hunter: 'mag', jumper: 'orange', watcher: 'purple', poisoner: 'acid', bulwark: 'orange' };

  GameEngine.prototype._fxLights = function (t) {
    var lo = this._lo, lc = lo.lctx, gc = lo.gctx, i;
    lc.globalCompositeOperation = 'source-over'; lc.globalAlpha = 1;
    lc.drawImage(lo.lightStatic, 0, 0);
    gc.globalCompositeOperation = 'source-over'; gc.globalAlpha = 1;
    gc.drawImage(lo.glowStatic, 0, 0);
    lc.globalCompositeOperation = 'lighter'; gc.globalCompositeOperation = 'lighter';

    var bossOn = this.boss && this.boss.active;
    if (bossOn) { lc.globalAlpha = 1; lc.fillStyle = 'rgb(34,0,26)'; lc.fillRect(0, 0, lo.lw, lo.lh); }

    function both(key, x, y, r, a, ga) {
      putLight(lc, key, x / LS, y / LS, r / LS, a);
      if (ga) putLight(gc, key, x / LS, y / LS, r * 0.75 / LS, ga);
    }

    for (i = 0; i < lo.lamps.length; i++) {
      var lp = lo.lamps[i], fl = 0.5 + 0.5 * Math.sin(t * 7 + lp.ph) * Math.sin(t * 2.3 + lp.ph * 2);
      both('cyan', lp.x, lp.y + 6, 200, 0.08 + 0.14 * fl, 0.08 + 0.12 * fl);
    }

    var p = this.player;
    if (p && (this.state === 'PLAYING' || this.state === 'PAUSED')) {
      var pulse = 0.92 + 0.08 * Math.sin(t * 6);
      both('cyan', p.x, p.y, p.isDashing ? 250 : 200, 1.0 * pulse, 0.30);
      both('mag', p.x, p.y, 48, 0.5, 0.18);
      both('yellow', p.x, p.y - 15, 48, 0.45 * pulse, 0.14);
    }
    this.crystals.forEach(function (cr) { both('cyan', cr.x, cr.y, 50, 0.9, 0.45); });
    this.ammoPickups.forEach(function (ap) { if (ap.active) both('yellow', ap.x, ap.y, 50, 0.9, 0.45); });
    this.enemies.forEach(function (e) {
      var key = e.stunTimer > 0 ? 'cyan' : (ENEMY_LIGHT[e.type] || 'mag');
      var r = e.type === 'bulwark' ? 110 : (e.type === 'poisoner' ? 95 : 78);
      both(key, e.x, e.y, r, 0.85, 0.30);
    });
    if (bossOn) {
      var b = this.boss, tele = b.telegraphTimer > 0;
      both(tele ? 'red' : 'mag', b.x, b.y, b.radius * 3.2, 0.95, 0.34);
      both('cyan', b.x, b.y, b.radius * 1.3, 0.5, 0.2);
    }
    this.projPool.active.forEach(function (pr) { if (pr.active) both('cyan', pr.x, pr.y, 52, 1.0, 0.6); });
    this.eprojPool.active.forEach(function (ep) {
      if (ep.active) both(({ '#78ff4f': 'acid', '#a82eff': 'purple', '#ff2252': 'red', '#ffaa00': 'orange' })[ep.color] || 'mag', ep.x, ep.y, 56, 1.0, 0.6);
    });
    this.soundWaves.forEach(function (w) {
      if (w.active && w.alpha > 0) both('cyan', w.x, w.y, Math.max(30, w.radius * 1.05), w.alpha * 0.55, w.alpha * 0.14);
    });
    this.spawnWarnings.forEach(function (w) {
      if (!w.active) return;
      both(w.type === 'watcher' ? 'purple' : (w.type === 'jumper' ? 'orange' : 'mag'), w.x, w.y, 70, 0.6, 0.22);
    });
    lc.globalCompositeOperation = 'source-over'; gc.globalCompositeOperation = 'source-over';
    lc.globalAlpha = 1; gc.globalAlpha = 1;
  };

  // ==========================================================================
  // ANA ÇİZİM
  // ==========================================================================
  function flush(self, batch) {
    if (!batch.length) return;
    var lo = self._lo, m = self.ctx;
    lo.ctx.clearRect(0, 0, lo.w, lo.h);
    for (var i = 0; i < batch.length; i++) batch[i](lo.ctx);
    m.imageSmoothingEnabled = false;
    m.drawImage(lo.canvas, 0, 0, lo.w, lo.h, 0, 0, lo.w * PX, lo.h * PX);
    m.imageSmoothingEnabled = true;
    batch.length = 0;
  }

  function fogLayer(m, pat, W, H, ox, oy, sc) {
    var N = 256;
    m.save();
    m.translate(((ox % (N * sc)) + N * sc) % (N * sc), ((oy % (N * sc)) + N * sc) % (N * sc));
    m.scale(sc, sc);
    m.fillStyle = pat;
    m.fillRect(-N, -N, W / sc + N * 2, H / sc + N * 2);
    m.restore();
  }

  var _drawOriginalBoss = BossEnemy.prototype.draw;
  function bossPolygon(c, pts, fill, stroke) {
    c.beginPath(); c.moveTo(pts[0][0],pts[0][1]);
    for(var i=1;i<pts.length;i++) c.lineTo(pts[i][0],pts[i][1]);
    c.closePath(); if(fill){c.fillStyle=fill;c.fill();} if(stroke){c.strokeStyle=stroke;c.stroke();}
  }
  BossEnemy.prototype.draw = function (c) {
    if (!this.empowered) return _drawOriginalBoss.call(this,c);
    var theme=this.dimension||'neon', x=L(this.x), y=L(this.y), r=Math.max(5,L(this.radius)), rot=this.rotation, accent='#43eaff', deep='#07162a';
    if(theme==='virus'){accent='#8dff54';deep='#102b19';} else if(theme==='time'){accent='#ff58d2';deep='#260b39';} else if(theme==='ash'){accent='#ff7b32';deep='#35130d';} else if(theme==='ocean'){accent='#38dcff';deep='#082647';}
    c.save();
    // Düşük çözünürlüklü çizimde net piksel kenarları ve okunaklı siluet.
    c.lineJoin='miter'; c.lineCap='square';
    softShadow(c,x,y+Math.round(r*1.1),Math.round(r*1.05),Math.max(3,Math.round(r*.3)),1);
    ring(c,x,y+2,Math.round(r*1.75),theme==='ash'?PAL.orange:theme==='virus'?PAL.acid:PAL.mag,.5);
    if(this.telegraphTimer>0){c.globalAlpha=.38+Math.sin(rot*8)*.18;c.strokeStyle=theme==='ash'?'#ff6b27':accent;c.lineWidth=2;c.beginPath();c.arc(x,y,r*(1.35+Math.sin(rot*5)*.12),0,Math.PI*2);c.stroke();c.globalAlpha=1;}
    c.translate(x,y-3);
    c.save();c.rotate(rot*.35);c.strokeStyle=accent;c.lineWidth=3;c.shadowBlur=18;c.shadowColor=accent;c.beginPath();c.ellipse(0,0,r*1.7,r*.66,0,0,Math.PI*2);c.stroke();c.restore();
    if(theme==='ocean'){
      c.lineCap='square';c.lineWidth=Math.max(6,Math.round(r*.18));c.shadowBlur=7;c.shadowColor=accent;
      for(var t=0;t<6;t++){var a=t*Math.PI/3+rot*.2, sx=Math.cos(a)*r*.48, sy=Math.sin(a)*r*.42, mx=Math.cos(a-.2)*r*.96, my=Math.sin(a-.2)*r*.96, ex=Math.cos(a+.15)*r*1.9, ey=Math.sin(a+.15)*r*1.9;c.beginPath();c.moveTo(sx,sy);c.lineTo(mx,my);c.lineTo(ex,ey);c.strokeStyle=t%2?'#168dc4':accent;c.stroke();c.fillStyle='#b6fbff';c.fillRect(Math.round(ex-3),Math.round(ey-3),7,7);}
      c.fillStyle=deep;c.strokeStyle=accent;c.lineWidth=5;c.beginPath();c.arc(0,0,r*.82,0,Math.PI*2);c.fill();c.stroke();c.fillStyle='#bfffff';c.shadowBlur=8;c.beginPath();c.arc(0,0,r*.38,0,Math.PI*2);c.fill();c.fillStyle='#0878ad';c.beginPath();c.arc(0,0,r*.19,0,Math.PI*2);c.fill();
    } else if(theme==='virus'){
      for(var v=0;v<9;v++){var va=v*Math.PI*2/9+rot*.28, vr=r*1.23;c.strokeStyle='#4ca83a';c.lineWidth=4;c.beginPath();c.moveTo(Math.cos(va)*r*.7,Math.sin(va)*r*.7);c.lineTo(Math.cos(va)*vr,Math.sin(va)*vr);c.stroke();c.fillStyle=v%2?'#1b612a':'#49cc38';c.beginPath();c.arc(Math.cos(va)*vr,Math.sin(va)*vr,r*.19,0,Math.PI*2);c.fill();c.strokeStyle=accent;c.stroke();c.fillStyle='#c5ff8b';c.beginPath();c.arc(Math.cos(va)*vr,Math.sin(va)*vr,3,0,Math.PI*2);c.fill();}
      c.fillStyle=deep;c.strokeStyle=accent;c.lineWidth=5;c.shadowBlur=8;c.shadowColor=accent;c.beginPath();for(var h=0;h<8;h++){var ha=h*Math.PI/4;c.lineTo(Math.cos(ha)*r*.82,Math.sin(ha)*r*.82);}c.closePath();c.fill();c.stroke();c.fillStyle='#baff4e';c.beginPath();c.arc(0,0,r*.38,0,Math.PI*2);c.fill();c.fillStyle='#112411';c.beginPath();c.arc(0,0,r*.16,0,Math.PI*2);c.fill();
    } else if(theme==='time'){
      c.strokeStyle=accent;c.lineWidth=3;c.shadowBlur=17;c.shadowColor=accent;for(var q=0;q<3;q++){c.save();c.rotate(rot*(q%2?-.4:.35)+q);c.beginPath();c.ellipse(0,0,r*(.92+q*.19),r*(.6+q*.15),q*.7,0,Math.PI*2);c.stroke();c.restore();}
      for(var s=0;s<8;s++){var sa=s*Math.PI/4-rot*.3;c.save();c.rotate(sa);bossPolygon(c,[[r*.9,-5],[r*1.22,0],[r*.9,5]],'#ff9bea',accent);c.restore();}
      c.fillStyle=deep;c.strokeStyle=accent;c.lineWidth=4;c.beginPath();c.arc(0,0,r*.7,0,Math.PI*2);c.fill();c.stroke();c.strokeStyle='#fff0ff';c.lineWidth=5;c.beginPath();c.moveTo(0,0);c.lineTo(0,-r*.42);c.moveTo(0,0);c.lineTo(r*.34,r*.15);c.stroke();c.fillStyle='#ffb3eb';c.beginPath();c.arc(0,0,7,0,Math.PI*2);c.fill();
    } else if(theme==='ash'){
      c.shadowBlur=8;c.shadowColor=accent;
      bossPolygon(c,[[-r*.72,-r*.25],[-r*.45,-r*.86],[-r*.18,-r*.56],[0,-r*.94],[r*.22,-r*.58],[r*.52,-r*.82],[r*.76,-r*.22],[r*.65,r*.48],[r*.34,r*.84],[-r*.35,r*.84],[-r*.68,r*.42]],'#25120e',accent);c.lineWidth=4;c.stroke();
      bossPolygon(c,[[-r*.5,-r*.1],[-r*.25,-r*.46],[0,-r*.25],[r*.27,-r*.46],[r*.5,-r*.08],[r*.34,r*.5],[0,r*.68],[-r*.35,r*.5]],'#542116','#ff9b3e');c.lineWidth=3;c.stroke();
      bossPolygon(c,[[-r*.55,0],[-r*1.15,r*.13],[-r*.98,r*.65],[-r*.57,r*.54]],'#30140d','#e85b23');bossPolygon(c,[[r*.55,0],[r*1.15,r*.13],[r*.98,r*.65],[r*.57,r*.54]],'#30140d','#e85b23');
      // İki belirgin kor gözü ve göğüs çatlağı, küçük ölçekte de seçilir.
      c.fillStyle='#fff1a1';c.fillRect(-Math.round(r*.38),-Math.round(r*.2),Math.max(5,Math.round(r*.22)),Math.max(4,Math.round(r*.1)));c.fillRect(Math.round(r*.16),-Math.round(r*.2),Math.max(5,Math.round(r*.22)),Math.max(4,Math.round(r*.1)));
      c.fillStyle='#ff3d19';c.fillRect(-Math.round(r*.31),-Math.round(r*.18),Math.max(3,Math.round(r*.1)),Math.max(2,Math.round(r*.05)));c.fillRect(Math.round(r*.23),-Math.round(r*.18),Math.max(3,Math.round(r*.1)),Math.max(2,Math.round(r*.05)));
      c.strokeStyle='#ffbd54';c.lineWidth=5;c.beginPath();c.moveTo(-r*.12,-r*.12);c.lineTo(0,r*.18);c.lineTo(r*.13,r*.43);c.moveTo(r*.2,-r*.2);c.lineTo(r*.07,r*.06);c.stroke();c.fillStyle='#fff1a1';c.fillRect(-4,-4,8,8);
    } else {
      // Neon Sentinel: mechanical judge with a luminous central eye and twin cannons.
      c.shadowBlur=8;c.shadowColor=accent;bossPolygon(c,[[-r*.82,-r*.3],[-r*.5,-r*.76],[r*.5,-r*.76],[r*.82,-r*.3],[r*.65,r*.55],[0,r*.84],[-r*.65,r*.55]],'#111432',accent);c.lineWidth=5;c.stroke();
      bossPolygon(c,[[-r*.44,-r*.28],[0,-r*.56],[r*.44,-r*.28],[r*.35,r*.32],[0,r*.52],[-r*.35,r*.32]],'#211950','#e450ff');c.lineWidth=3;c.stroke();
      for(var arm=-1;arm<=1;arm+=2){c.fillStyle='#172342';c.strokeStyle=accent;c.lineWidth=3;c.beginPath();c.arc(arm*r*.95,r*.12,r*.31,0,Math.PI*2);c.fill();c.stroke();c.fillStyle='#ff62eb';c.beginPath();c.arc(arm*r*.95,r*.12,r*.11,0,Math.PI*2);c.fill();c.fillStyle='#172342';c.fillRect(arm*r*1.22-r*.1,r*.02,r*.34,r*.18);}
      c.fillStyle='#6ffaff';c.shadowBlur=8;c.beginPath();c.arc(0,-r*.12,r*.22,0,Math.PI*2);c.fill();c.fillStyle='#ec5cff';c.beginPath();c.arc(0,-r*.12,r*.09,0,Math.PI*2);c.fill();
    }
    c.restore();
    var hp=Math.max(0,this.health/this.maxHealth), bw=r*2.6,bh=3;
    c.save(); c.fillStyle='rgba(0,0,0,.82)';c.fillRect(x-bw/2,y-r-12,bw,bh);
    c.fillStyle=accent;c.shadowBlur=7;c.shadowColor=accent;c.fillRect(x-bw/2,y-r-12,bw*hp,bh);c.restore();
  };

  GameEngine.prototype.draw = function () {
    if (!this._lo || !this._lo.fx3) this._retroResize();
    var lo = this._lo, m = this.ctx, self = this, W = this.width, H = this.height, i;
    var tStart = performance.now(), t = tStart / 1000;
    var dt = lo.lastT ? Math.min(0.1, t - lo.lastT) : 0.016; lo.lastT = t;
    var playing = (this.state === 'PLAYING' || this.state === 'PAUSED');

    if (this.enemiesKilled < lo.lastKills) { lo.dctx.clearRect(0, 0, W, H); lo.hasDecal = false; }
    lo.lastKills = this.enemiesKilled || 0;
    if (this.state === 'PLAYING' && t - lo.lastFade > 3.0) {
      lo.lastFade = t;
      lo.dctx.globalCompositeOperation = 'destination-out';
      lo.dctx.globalAlpha = 0.06; lo.dctx.fillRect(0, 0, W, H);
      lo.dctx.globalAlpha = 1; lo.dctx.globalCompositeOperation = 'source-over';
    }

    m.setTransform(1, 0, 0, 1, 0, 0);
    m.globalAlpha = 1; m.globalCompositeOperation = 'source-over';
    m.imageSmoothingEnabled = true;
    m.fillStyle = PAL.ink; m.fillRect(0, 0, W, H);

    this._fxLights(t);

    m.save();
    if (this.screenShakeTime > 0) {
      var k = this.screenShakeIntensity * (this.screenShakeTime / 0.5);
      m.translate((Math.random() - 0.5) * k * 2, (Math.random() - 0.5) * k * 2);
    }

    // --- zemin + lekeler ---
    m.drawImage(lo.bg, 0, 0);
    if (lo.hasDecal) { m.globalAlpha = 0.92; m.drawImage(lo.decal, 0, 0); m.globalAlpha = 1; }

    // --- yumuşak zemin gölgeleri (tam çözünürlük) ---
    function sh(x, y, rx, ry, a) { m.globalAlpha = a; m.drawImage(SHSPR, x - rx, y - ry, rx * 2, ry * 2); }
    m.globalAlpha = 0.9;
    for (i = 0; i < lo.covers.length; i++) m.drawImage(lo.covers[i].shadow.canvas, lo.covers[i].shadow.ox, lo.covers[i].shadow.oy);
    this.crystals.forEach(function (cr) { sh(cr.x, cr.y + 16, 15, 6, 0.7); });
    this.ammoPickups.forEach(function (ap) { if (ap.active) sh(ap.x, ap.y + 16, 15, 6, 0.7); });
    this.enemies.forEach(function (e) { sh(e.x, e.y + e.radius * 0.7, e.radius * 1.3, e.radius * 0.5, 0.85); });
    if (this.boss && this.boss.active) sh(this.boss.x, this.boss.y + this.boss.radius * 0.8, this.boss.radius * 1.4, this.boss.radius * 0.5, 0.9);
    if (playing) sh(this.player.x, this.player.y + this.player.radius * 0.8, this.player.radius * 1.5, this.player.radius * 0.55, this.player.isDashing ? 0.5 : 0.9);
    m.globalAlpha = 1;

    // --- alçak sis ---
    if (!lo.slow2) fogLayer(m, lo.patA, W, H, t * 14, t * 4, 2.6);

    // --- varlıklar (derinlik sıralı; siperler araya girer) ---
    var batch = [];
    this.spawnWarnings.forEach(function (w) { batch.push(function (c) { w.draw(c); }); });
    this.crystals.forEach(function (cr) { batch.push(function (c) { cr.draw(c); }); });
    this.ammoPickups.forEach(function (ap) { if (ap.active) batch.push(function (c) { drawAmmo(c, ap, t); }); });
    flush(this, batch);

    var items = [];
    this.enemies.forEach(function (e) { items.push([e.y + (e.radius || 0) * 0.5, 0, e]); });
    if (this.boss && this.boss.active) items.push([this.boss.y + this.boss.radius * 0.5, 0, this.boss]);
    if (playing) items.push([this.player.y + this.player.radius * 0.5, 0, this.player]);
    for (i = 0; i < LAY.covers.length; i++) items.push([LAY.covers[i].y + LAY.covers[i].s, 1, i]);
    items.sort(function (a, b) { return a[0] - b[0]; });
    items.forEach(function (it) {
      if (it[1] === 1) {
        flush(self, batch);
        var cb = lo.covers[it[2]].body; m.drawImage(cb.canvas, cb.ox, cb.oy);
      } else {
        batch.push(function (c) { it[2].draw(c); });
      }
    });
    this.eprojPool.active.forEach(function (ep) { if (ep.active) batch.push(function (c) { ep.draw(c); }); });
    this.projPool.active.forEach(function (p) { if (p.active) batch.push(function (c) { p.draw(c); }); });
    this.soundWaves.forEach(function (w) { batch.push(function (c) { w.draw(c); }); });
    this.particlePool.active.forEach(function (p) { if (p.active) batch.push(function (c) { p.draw(c); }); });
    flush(this, batch);

    // --- ön plan: perspektifli duvarlar (düşmanlar duvarın ardından gelir) ---
    m.drawImage(lo.fg, 0, 0);

    // --- dinamik ışıklandırma (çarpma) ---
    m.globalCompositeOperation = 'multiply';
    m.drawImage(lo.light, 0, 0, lo.lw, lo.lh, 0, 0, W, H);
    m.globalCompositeOperation = 'source-over';

    // --- üst sis (mor, ters yönde) ---
    if (!lo.slow1) fogLayer(m, lo.patB, W, H, -t * 18, t * 6, 3.2);

    // --- bloom ---
    m.globalCompositeOperation = 'lighter';
    m.globalAlpha = 1; m.drawImage(lo.glow, 0, 0, lo.lw, lo.lh, 0, 0, W, H);

    // --- kıvılcım / kor parçacıkları ---
    var motes = lo.motes;
    for (i = 0; i < motes.length; i++) {
      var mo = motes[i];
      if (this.state === 'PLAYING') {
        mo.y -= mo.vy * dt; mo.x += Math.sin(t * 0.8 + mo.ph) * 0.3;
        if (mo.y < -4) { mo.y = H + 4; mo.x = Math.random() * W; }
      }
      var mx = mo.x + Math.sin(t * 1.1 + mo.ph) * mo.sw, my = mo.y, al = 0.35 + 0.4 * Math.sin(t * 2 + mo.ph);
      if (mo.big) { m.globalAlpha = al * 0.35; m.drawImage(LIGHT.cyan, mx - 9, my - 9, 18, 18); }
      m.globalAlpha = al; m.fillStyle = mo.col; m.fillRect(Math.round(mx), Math.round(my), mo.sz, mo.sz);
    }
    m.globalAlpha = 1; m.globalCompositeOperation = 'source-over';

    // --- hasar sayıları ---
    this.dmgNumPool.active.forEach(function (n) { batch.push(function (c) { n.draw(c); }); });
    flush(this, batch);
    m.restore();

    // --- vinyet ---
    m.drawImage(lo.vignette, 0, 0);

    // --- düşük can: nabız gibi atan kırmızı kenar ---
    if (this.state === 'PLAYING') {
      var hpR = this.player.health / this.player.maxHealth;
      if (hpR < CONFIG.FX_LOWHEALTH_THRESHOLD) {
        var strength = 1 - hpR / CONFIG.FX_LOWHEALTH_THRESHOLD;
        var pls = 0.5 + 0.5 * Math.sin(t * 6), kk = strength * (0.45 + 0.55 * pls);
        if (kk > 0.05) m.drawImage(lo.lowhp[Math.min(3, Math.floor(kk * 4))], 0, 0, lo.w, lo.h, 0, 0, W, H);
      }
    }

    // --- uyarlanabilir kalite: yavaş cihazda sis katmanları otomatik kapanır ---
    lo.ema = (lo.ema === undefined ? 8 : lo.ema) * 0.96 + (performance.now() - tStart) * 0.04;
    if (lo.ema > 26) lo.slow1 = true; else if (lo.ema < 12) lo.slow1 = false;
    if (lo.ema > 42) lo.slow2 = true; else if (lo.ema < 20) lo.slow2 = false;
  };

  window.DEPTH = { version: 2, layout: function () { return LAY; } };
})();
