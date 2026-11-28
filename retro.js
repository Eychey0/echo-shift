/**
 * ECHO//SHIFT — RETRO ÇİZİM KATMANI (retro.js)
 * ---------------------------------------------------------------------------
 * Bu dosya game.js'ten SONRA yüklenir ve yalnızca GÖRÜNÜMÜ değiştirir:
 *   • Oyun, küçük bir gizli tuvale (düşük çözünürlük) çizilir ve
 *     tam sayı katsayısıyla büyütülür  →  gerçek piksel-sanat görünümü
 *   • Sınırlı mor / magenta / cyan neon paleti
 *   • Piksel sprite'lar (oyuncu, düşmanlar, kristal), pikselli halkalar ve parçacıklar
 *   • Bayer dither ile solma, gölge ve vinyet (yumuşak parlama / blur YOK)
 *
 * Oyun mantığı (hasar, çarpışma, dalga…) hiç değişmez.
 * Eski görünüme dönmek için index.html'deki retro.js satırını silmen yeterli.
 */
(function () {
  'use strict';

  // 1 "retro piksel" = PX dünya birimi. Hitbox'lar değişmediği için sabit tutulur.
  var PX = 3;

  // ==========================================================================
  // PALET
  // ==========================================================================
  var PAL = {
    ink:     '#0b0817',
    deep:    '#120a26',
    white:   '#ffffff',
    cyan:    '#3df5ff',
    cyanD:   '#1a8fb0',
    cyanL:   '#b8fbff',
    mag:     '#ff2d95',
    magD:    '#a3166a',
    magL:    '#ff8fd0',
    purple:  '#b46bff',
    purpleD: '#6b2fd6',
    orange:  '#ff9d1f',
    orangeD: '#b85a00',
    acid:    '#78ff4f',
    acidD:   '#278f33',
    acidL:   '#d8ffb8',
    armor:   '#ff8a35',
    armorD:  '#a64c15',
    armorL:  '#ffe0aa',
    yellow:  '#ffe14d',
    red:     '#ff3355',
    ghost:   '#4d3b94',
    floor0:  '#1a1340',
    floor1:  '#211850',
    floor2:  '#271d5c',
    floorHi: '#3d2f86',
    seam:    '#0e0924',
    shade:   '#160f36'
  };

  // Oyunun eski renklerini palete eşle
  var MAP = {
    '#00f3ff': PAL.cyan,   '#ff0077': PAL.mag,    '#a82eff': PAL.purple,
    '#ffaa00': PAL.orange, '#ff2252': PAL.red,    '#ffffff': PAL.white,
    '#b829ff': PAL.purple, '#78ff4f': PAL.acid,   '#ff8a35': PAL.armor
  };
  function pal(c) { return MAP[c] || c; }

  // ==========================================================================
  // YARDIMCILAR (hepsi düşük çözünürlük / "lo" koordinatlarında çalışır)
  // ==========================================================================
  function L(v) { return Math.round(v / PX); }

  var BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return BAYER[((y & 3) << 2) | (x & 3)] / 16; }

  function hash2(x, y) {
    var n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
    return n - Math.floor(n);
  }

  function rect(c, x, y, w, h, col) { c.fillStyle = col; c.fillRect(x, y, w, h); }
  function dot(c, x, y, col)        { c.fillStyle = col; c.fillRect(x, y, 1, 1); }

  /** Bresenham çizgisi. step>1 ise noktalı çizgi. fillStyle önceden ayarlanır. */
  function line(c, x0, y0, x1, y1, step) {
    var dx = Math.abs(x1 - x0), sx = x0 < x1 ? 1 : -1;
    var dy = -Math.abs(y1 - y0), sy = y0 < y1 ? 1 : -1;
    var err = dx + dy, n = 0, guard = 0;
    while (guard++ < 3000) {
      if (!step || n % step === 0) c.fillRect(x0, y0, 1, 1);
      n++;
      if (x0 === x1 && y0 === y1) break;
      var e2 = 2 * err;
      if (e2 >= dy) { err += dy; x0 += sx; }
      if (e2 <= dx) { err += dx; y0 += sy; }
    }
  }

  function plotD(c, x, y, dens) {
    if (dens >= 1 || bayer(x, y) < dens) c.fillRect(x, y, 1, 1);
  }

  /** Piksel halka (orta nokta algoritması). dens<1 → dither ile seyrekleşir. */
  function ring(c, cx, cy, r, col, dens) {
    if (r < 1) return;
    if (dens === undefined) dens = 1;
    c.fillStyle = col;
    var x = r, y = 0, err = 1 - r;
    while (x >= y) {
      plotD(c, cx + x, cy + y, dens); plotD(c, cx - x, cy + y, dens);
      plotD(c, cx + x, cy - y, dens); plotD(c, cx - x, cy - y, dens);
      plotD(c, cx + y, cy + x, dens); plotD(c, cx - y, cy + x, dens);
      plotD(c, cx + y, cy - x, dens); plotD(c, cx - y, cy - x, dens);
      y++;
      if (err < 0) { err += 2 * y + 1; }
      else { x--; err += 2 * (y - x) + 1; }
    }
  }

  function disc(c, cx, cy, r, col) {
    c.fillStyle = col;
    for (var y = -r; y <= r; y++) {
      var half = Math.floor(Math.sqrt(r * r - y * y) + 0.5);
      c.fillRect(cx - half, cy + y, half * 2 + 1, 1);
    }
  }

  /** Dama (checker) desenli gölge elipsi */
  function shadow(c, cx, cy, rx, ry) {
    if (window.RETRO && window.RETRO.noShadow) return;   // depth.js kendi yumuşak gölgesini çizer
    c.fillStyle = PAL.ink;
    for (var dy = -ry; dy <= ry; dy++) {
      var half = Math.floor(rx * Math.sqrt(Math.max(0, 1 - (dy * dy) / (ry * ry + 0.01))));
      for (var dx = -half; dx <= half; dx++) {
        if (((cx + dx + cy + dy) & 1) === 0) c.fillRect(cx + dx, cy + dy, 1, 1);
      }
    }
  }

  /** Dışbükey çokgen doldurma (tarama çizgisi) */
  function polyFill(c, pts, col) {
    var minY = 1e9, maxY = -1e9, i;
    for (i = 0; i < pts.length; i++) {
      if (pts[i][1] < minY) minY = pts[i][1];
      if (pts[i][1] > maxY) maxY = pts[i][1];
    }
    c.fillStyle = col;
    for (var y = minY; y <= maxY; y++) {
      var lo = 1e9, hi = -1e9;
      for (i = 0; i < pts.length; i++) {
        var a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= y && b[1] > y) || (b[1] <= y && a[1] > y)) {
          var x = a[0] + (y - a[1]) * (b[0] - a[0]) / (b[1] - a[1]);
          if (x < lo) lo = x;
          if (x > hi) hi = x;
        }
      }
      if (hi >= lo) c.fillRect(Math.round(lo), y, Math.round(hi) - Math.round(lo) + 1, 1);
    }
  }

  // ==========================================================================
  // SPRITE'LAR  ('.' = saydam)
  // ==========================================================================
  function mk(rows, map) { return { rows: rows, map: map, w: rows[0].length, h: rows.length }; }

  var S = {};

  S.player = mk([
    '....K....',
    '...KOK...',
    '..KOYOK..',
    '.KOYWYOK.',
    '..KOWOK..',
    '...KOK...',
    '....L....',
    '....c....',
    '...KKK...',
    '..KcccK..',
    '.KcccccK.',
    'KccLPLccK',
    'KccPPPccK',
    'KccLPLccK',
    '.KccLccK.',
    '..KcccK..'
  ], {
    K: PAL.deep,
    O: PAL.orange,
    Y: PAL.yellow,
    W: '#fff4c4',
    L: PAL.cyanL,
    c: PAL.cyan,
    P: PAL.mag
  });
  S.hunterA = mk([
    'K.........K',
    '.K.......K.',
    '..KKKKKKK..',
    '.KMMMMMMMK.',
    'KMMHHMMMMMK',
    'KMWWMMWWMMK',
    'KMWKMMWKMMK',
    'KMMMmmmMMMK',
    '.KmmmmmmmK.',
    '.K.KKKKK.K.',
    'K.........K'
  ], { K: PAL.deep, M: PAL.mag, m: PAL.magD, H: PAL.magL, W: PAL.white });

  S.hunterB = mk([
    '.K.......K.',
    'K.........K',
    '..KKKKKKK..',
    '.KMMMMMMMK.',
    'KMMHHMMMMMK',
    'KMWWMMWWMMK',
    'KMWKMMWKMMK',
    'KMMMmmmMMMK',
    '.KmmmmmmmK.',
    'K.KKKKKKK.K',
    '.K.......K.'
  ], S.hunterA.map);

  S.jumperA = mk([
    'K........K',
    'KK..KK..KK',
    'KOKKOOKKOK',
    '.KOOYYOOK.',
    '.KOWKKWOK.',
    '.KOOOOOOK.',
    '..KOooOK..',
    '..KooooK..',
    '...KKKK...'
  ], { K: PAL.deep, O: PAL.orange, o: PAL.orangeD, Y: PAL.yellow, W: PAL.white });

  S.jumperB = mk([
    '.K......K.',
    'KK.KKKK.KK',
    'KOKOOOOKOK',
    '.KOOYYOOK.',
    '.KOWKKWOK.',
    '.KOOOOOOK.',
    '..KOooOK..',
    '..KooooK..',
    '..K.KK.K..'
  ], S.jumperA.map);

  S.watcher = mk([
    '...KKKKK...',
    '..KVVVVVK..',
    '.KVVHHVVVvK',
    'KVVVWWWVVvK',
    'KVVWWPWWVvK',
    'KVVWWWWWVvK',
    'KVVVWWWVVvK',
    '.KVVVVVVvvK',
    '..KvvvvvvK.',
    '...KKKKK...'
  ], { K: PAL.deep, V: PAL.purple, v: PAL.purpleD, H: '#e0c4ff', W: PAL.white, P: PAL.white });

  // Zehirci: asit kesecikleri, açık renkli toksik gözler ve damlayan gövde.
  // Bu sprite ayrı bir çizim dalında kullanılır; normal Avcı sprite'ına düşmez.
  S.poisonerA = mk([
    '....K.K....',
    '...KGGGK...',
    '..KGGGGGK..',
    '.KGGYGGYGK.',
    'KGGGWWGGGGK',
    'KGGGWGGGWGK',
    'KGGGGGGGGGK',
    '.KGGGGGGGK.',
    '..KGGGGGK..',
    '...KGGGK...',
    '....K.K....'
  ], { K: PAL.deep, G: PAL.acid, g: PAL.acidD, Y: PAL.acidL, W: '#f3ffe5' });

  S.poisonerB = mk([
    '....K.K....',
    '...KGGGK...',
    '..KGGGGGK..',
    '.KGGGGGGGK.',
    'KGGYWWYGGGK',
    'KGGGWGGGWGK',
    'KGGGGGGGGGK',
    '.KGGYGGYGK.',
    '..KGGGGGK..',
    '...KGGGK...',
    '....K.K....'
  ], S.poisonerA.map);

  // Bulwark: ağır, köşeli zırh plakaları ve turuncu enerji çekirdeği.
  S.bulwark = mk([
    '....KKKKK....',
    '...KOOOOOK...',
    '..KOOOKOOOK..',
    '.KOOOOOOOOOK.',
    'KOOOYYOYYOOOK',
    'KOOOOOWOOOOOK',
    'KOOOKKKKKOOOK',
    '.KOOOKKKOOOK.',
    '..KOOOOOOOK..',
    '...KKKKKKK...',
    '....KKKKK....'
  ], { K: PAL.deep, O: PAL.armor, o: PAL.armorD, Y: PAL.armorL, W: PAL.white });

  S.crystalA = mk([
    '..W..',
    '.CWC.',
    'CCWcC',
    'CCCcc',
    '.CCc.',
    '..c..'
  ], { W: PAL.white, C: PAL.cyan, c: PAL.cyanD });

  S.crystalB = mk([
    '.W.',
    'CWc',
    'CWc',
    'CCc',
    'CCc',
    '.c.'
  ], S.crystalA.map);

  /** Sprite çiz (merkezli). override: tüm piksellere tek renk. dens: dither yoğunluğu. */
  function sprite(c, spr, cx, cy, flip, override, dens) {
    var RX = window.RETRO;
    if (RX && RX.extrude > 0 && !RX._inExt && (dens === undefined || dens >= 1) && override !== PAL.ghost) {
      // Voxel hissi: sprite'ın altına koyulaşan siluet katmanları (kalınlık)
      RX._inExt = true;
      for (var k = RX.extrude; k >= 1; k--) {
        sprite(c, spr, cx, cy + k, flip, k === RX.extrude ? '#0a0620' : '#170d3a', 1);
      }
      RX._inExt = false;
    }
    var ox = cx - (spr.w >> 1), oy = cy - (spr.h >> 1);
    var full = (dens === undefined || dens >= 1);
    for (var y = 0; y < spr.h; y++) {
      var row = spr.rows[y];
      var x = 0;
      while (x < spr.w) {
        var sx = flip ? (spr.w - 1 - x) : x;
        var ch = row.charAt(sx);
        if (ch === '.') { x++; continue; }
        if (full) {
          // aynı karakterden oluşan seriyi tek dikdörtgende çiz
          var run = 1;
          while (x + run < spr.w) {
            var nx = flip ? (spr.w - 1 - (x + run)) : (x + run);
            if (row.charAt(nx) !== ch) break;
            run++;
          }
          c.fillStyle = override || spr.map[ch];
          c.fillRect(ox + x, oy + y, run, 1);
          x += run;
        } else {
          if (bayer(ox + x, oy + y) < dens) {
            c.fillStyle = override || spr.map[ch];
            c.fillRect(ox + x, oy + y, 1, 1);
          }
          x++;
        }
      }
    }
  }

  // ==========================================================================
  // 3x5 PİKSEL FONT (hasar sayıları)
  // ==========================================================================
  var FONT = {
    '0': '111101101101111', '1': '010110010010111', '2': '111001111100111',
    '3': '111001111001111', '4': '101101111001001', '5': '111100111001111',
    '6': '111100111101111', '7': '111001001001001', '8': '111101111101111',
    '9': '111101111001111'
  };
  // yıldız 5x5 ayrı tutulur
  var STAR = ['00100', '00100', '11111', '01110', '01010'];

  function drawNumber(c, str, x, y, scale, col, alpha) {
    var cursor = x, i, ch, g, px, py, gx, gy;
    var glyphs = [];
    for (i = 0; i < str.length; i++) {
      ch = str.charAt(i);
      if (ch === '*') glyphs.push({ star: true });
      else if (FONT[ch]) glyphs.push({ bits: FONT[ch] });
    }
    // geçiş 0: dış çizgi, geçiş 1: renk
    for (var pass = 0; pass < 2; pass++) {
      cursor = x;
      for (i = 0; i < glyphs.length; i++) {
        g = glyphs[i];
        var gw = g.star ? 5 : 3, gh = g.star ? 5 : 5;
        for (gy = 0; gy < gh; gy++) {
          for (gx = 0; gx < gw; gx++) {
            var on = g.star ? STAR[gy].charAt(gx) === '1' : g.bits.charAt(gy * 3 + gx) === '1';
            if (!on) continue;
            px = cursor + gx * scale; py = y + gy * scale;
            if (alpha < 1 && bayer(px, py) >= alpha) continue;
            if (pass === 0) {
              c.fillStyle = PAL.ink;
              c.fillRect(px - 1, py - 1, scale + 2, scale + 2);
            } else {
              c.fillStyle = col;
              c.fillRect(px, py, scale, scale);
            }
          }
        }
        cursor += (gw + 1) * scale;
      }
    }
  }

  // ==========================================================================
  // VARLIK ÇİZİMLERİ (game.js'teki draw() metotlarının yerine geçer)
  // ==========================================================================

  // ---- Oyuncu ----
  Player.prototype.draw = function (c) {
    var t = performance.now();
    var cx = L(this.x), cy = L(this.y), i;

    // Faz atılması hayalet izi
    for (i = 0; i < this.trail.length; i++) {
      var tr = this.trail[i];
      if (tr.alpha < 0.1) continue;
      sprite(c, S.player, L(tr.x), L(tr.y), Math.cos(tr.angle) < 0, PAL.cyanD, Math.min(1, tr.alpha * 0.9));
    }

    shadow(c, cx, cy + 6, 5, 2);

    var moving = Math.hypot(this.vx, this.vy) > 30;
    var bob = (moving && Math.floor(t / 90) % 2 === 0) ? -1 : 0;
    var blink = this.invulnerableTimer > 0 && Math.floor(Date.now() / 80) % 2 === 0;
    var flip = Math.cos(this.facingAngle) < 0;

    // Dash parlaması depth.js ışık katmanından gelir; karakterin altın başlığı
    // ve magenta çekirdeği hareket sırasında da görünür kalır.
    sprite(c, S.player, cx, cy + bob, flip, null, blink ? 0.4 : 1);

    // Silah namlusu
    var ux = Math.cos(this.facingAngle), uy = Math.sin(this.facingAngle);
    var x0 = cx + Math.round(ux * 5), y0 = cy + bob + Math.round(uy * 5);
    var x1 = cx + Math.round(ux * 9), y1 = cy + bob + Math.round(uy * 9);
    c.fillStyle = PAL.ink;
    c.fillRect(x0 - 1, y0 - 1, 3, 3);
    c.fillStyle = '#e8e8ff';
    line(c, x0, y0, x1, y1, 0);
    dot(c, x1, y1, PAL.mag);
  };

  // ---- Düşman (Hunter / Jumper / Watcher) ----
  Enemy.prototype.draw = function (c) {
    var t = performance.now() / 1000;
    var rev = this.revealedTimer > 0, stun = this.stunTimer > 0;
    var cx = L(this.x), cy = L(this.y), rr = Math.max(4, L(this.radius));
    var col = pal(this.color);
    var anim = Math.floor(t * 6 + this.pulsePhase) % 2 === 0;

    if (this._lh === undefined) this._lh = this.health;
    if (this.health < this._lh) this._hf = t + 0.09;
    this._lh = this.health;
    var flash = t < (this._hf || 0);

    // Gözcü nişan çizgisi
    if (this.type === 'watcher' && this.chargeTimer > 0) {
      var cr = 1 - (this.chargeTimer / CONFIG.WATCHER_TELEGRAPH_TIME);
      c.fillStyle = cr > 0.7 ? PAL.white : PAL.purple;
      line(c, cx, cy,
        cx + Math.round(Math.cos(this.targetAimAngle) * 120),
        cy + Math.round(Math.sin(this.targetAimAngle) * 120), 2);
    }

    // Sıçrayıcı şarj halkası + ünlem
    if (this.type === 'jumper' && this.jumperState === 'WINDUP') {
      var wr = 1 - (this.windupTimer / CONFIG.JUMPER_WINDUP_TIME);
      ring(c, cx, cy, rr + 1 + Math.round(wr * 5), PAL.orange, 1);
      if (Math.floor(t * 14) % 2 === 0) {
        rect(c, cx, cy - rr - 9, 1, 4, PAL.yellow);
        rect(c, cx, cy - rr - 4, 1, 1, PAL.yellow);
      }
    }
    // Sıçrayıcı hücum izi
    if (this.type === 'jumper' && this.jumperState === 'LUNGE') {
      var ang = Math.atan2(this.lungeDirY, this.lungeDirX);
      c.fillStyle = PAL.orange;
      for (var k = -3; k <= 3; k += 3) {
        var ox = Math.round(-Math.sin(ang) * k), oy = Math.round(Math.cos(ang) * k);
        line(c, cx + ox - Math.round(Math.cos(ang) * 4), cy + oy - Math.round(Math.sin(ang) * 4),
                cx + ox - Math.round(Math.cos(ang) * 14), cy + oy - Math.round(Math.sin(ang) * 14), 2);
      }
    }

    // Gizli (ECHO ile açığa çıkmamış) düşman → dither'lı karanlık siluet
    var hidden = false; // Enemies are always fully visible, even before first hit.
    var override = flash ? PAL.white : (stun ? PAL.cyan : (hidden ? PAL.ghost : null));
    var dens = hidden ? (0.42 + Math.sin(this.pulsePhase) * 0.12) : 1;

    if (!hidden) shadow(c, cx, cy + Math.round(rr * 0.8) + 1, Math.round(rr * 0.8), 2);

    if (this.type === 'jumper') {
      sprite(c, anim ? S.jumperA : S.jumperB, cx, cy, this.vx < 0, override, dens);
    } else if (this.type === 'watcher') {
      sprite(c, S.watcher, cx, cy, false, override, dens);
      if (!hidden && !flash && !stun && window.game && window.game.player) {
        var p = window.game.player;
        var sx = Math.sign(Math.abs(p.x - this.x) > 12 ? p.x - this.x : 0);
        var sy = Math.sign(Math.abs(p.y - this.y) > 12 ? p.y - this.y : 0);
        // göz merkezi: sprite (5,4) → ekran (cx-5+5, cy-5+4)
        dot(c, cx + sx, cy - 1 + sy, PAL.mag);
      }
    } else if (this.type === 'poisoner') {
      // Yeşil aura ve kabarcıklar Zehirciyi diğer düşmanlardan ilk bakışta ayırır.
      var acidPulse = Math.floor((Math.sin(t * 5 + this.pulsePhase) + 1) * 1.5);
      ring(c, cx, cy, rr + 2 + acidPulse, PAL.acid, 0.75);
      sprite(c, anim ? S.poisonerA : S.poisonerB, cx, cy, false, flash ? PAL.white : (stun ? PAL.cyan : null), dens);
      if (this.chargeTimer > 0 || this.shootCooldown < 0.35) {
        dot(c, cx - 3, cy - rr - 3, PAL.acidL);
        dot(c, cx, cy - rr - 5, PAL.acid);
        dot(c, cx + 3, cy - rr - 3, PAL.acidL);
      }
    } else if (this.type === 'bulwark') {
      // Büyük zırhlı gövde; normal Avcı sprite'ı kullanılmaz.
      ring(c, cx, cy, rr + 2, PAL.armor, 0.55);
      sprite(c, S.bulwark, cx, cy, false, flash ? PAL.white : (stun ? PAL.cyan : null), dens);
    } else {
      sprite(c, anim ? S.hunterA : S.hunterB, cx, cy, false, override, dens);
    }

    // Dondurma işareti
    if (stun) {
      var by = cy - rr - 5 + (Math.floor(t * 8) % 2);
      ring(c, cx, by, 2, PAL.cyan, 1);
    }

    // Can çubuğu
    if (rev && this.health < this.maxHealth) {
      var hp = Math.max(0, this.health / this.maxHealth);
      var y = cy + rr + 3;
      rect(c, cx - 6, y - 1, 13, 4, PAL.ink);
      rect(c, cx - 5, y, 11, 2, '#3a1a4a');
      rect(c, cx - 5, y, Math.max(1, Math.round(11 * hp)), 2, col);
    }
  };

  // ---- Boss ----
  BossEnemy.prototype.draw = function (c) {
    var t = performance.now() / 1000, i;
    var cx = L(this.x), cy = L(this.y), r = this.radius / PX;
    var rot = this.rotation || 0;

    if (this._lh === undefined) this._lh = this.health;
    if (this.health < this._lh) this._hf = t + 0.08;
    this._lh = this.health;
    var flash = t < (this._hf || 0), stun = this.stunTimer > 0;
    var cMain = flash ? PAL.white : (stun ? PAL.cyan : PAL.mag);

    shadow(c, cx, cy + Math.round(r * 1.05), Math.round(r), Math.max(3, Math.round(r * 0.28)));

    // Saldırı uyarıları
    if (this.currentAttack === 'NOVA_PULSE' && this.telegraphTimer > 0) {
      var nr = 1 - (this.telegraphTimer / CONFIG.BOSS_NOVA_TELEGRAPH);
      var R = Math.round(r * (1 + nr * 2.2));
      ring(c, cx, cy, R, PAL.red, 1);
      ring(c, cx, cy, Math.max(2, Math.round(R * 0.7)), PAL.red, 0.5);
    } else if (this.currentAttack === 'HEAVY_CHARGE' && this.telegraphTimer > 0) {
      var a2 = Math.atan2(this.chargeDirY, this.chargeDirX);
      var dxu = Math.cos(a2), dyu = Math.sin(a2);
      var len = Math.round(340 / PX), half = Math.round(r * 0.8);
      var nx = -dyu, ny = dxu;
      c.fillStyle = PAL.red;
      for (var s = -half; s <= half; s += 3) {
        var edge = (s === -half || s + 3 > half);
        line(c, Math.round(cx + nx * s), Math.round(cy + ny * s),
                Math.round(cx + nx * s + dxu * len), Math.round(cy + ny * s + dyu * len), edge ? 0 : 3);
      }
    }

    // Seviye halkası (kesikli turuncu)
    if (this.level > 1) ring(c, cx, cy, Math.round(r * 1.4), PAL.orange, 0.5);

    // Dış altıgen
    var pts = [];
    for (i = 0; i < 6; i++) {
      var a = rot + i * Math.PI / 3;
      pts.push([cx + Math.round(Math.cos(a) * r * 1.15), cy + Math.round(Math.sin(a) * r * 1.15)]);
    }
    polyFill(c, pts, '#2a0f45');
    c.fillStyle = cMain;
    for (i = 0; i < 6; i++) {
      var p0 = pts[i], p1 = pts[(i + 1) % 6];
      line(c, p0[0], p0[1], p1[0], p1[1], 0);
      line(c, p0[0] + 1, p0[1], p1[0] + 1, p1[1], 0);
    }
    for (i = 0; i < 6; i++) rect(c, pts[i][0] - 1, pts[i][1] - 1, 3, 3, PAL.white);

    // İç elmas
    var pts2 = [];
    for (i = 0; i < 4; i++) {
      var b = -rot * 0.6 + i * Math.PI / 2;
      pts2.push([cx + Math.round(Math.cos(b) * r * 0.7), cy + Math.round(Math.sin(b) * r * 0.7)]);
    }
    polyFill(c, pts2, PAL.deep);
    c.fillStyle = flash ? PAL.white : PAL.cyan;
    for (i = 0; i < 4; i++) {
      var q0 = pts2[i], q1 = pts2[(i + 1) % 4];
      line(c, q0[0], q0[1], q1[0], q1[1], 0);
    }

    // Çekirdek (nabız gibi atar)
    var big = Math.sin(t * 7) > 0;
    rect(c, cx - 1, cy - 1, 3, 3, PAL.red);
    if (big) { rect(c, cx - 2, cy, 5, 1, PAL.red); rect(c, cx, cy - 2, 1, 5, PAL.red); }
    dot(c, cx, cy, PAL.white);
  };

  // ---- Enerji kristali ----
  EnergyCrystal.prototype.draw = function (c) {
    var t = performance.now() / 1000;
    if (this.lifetime < 4 && Math.floor(t * 8) % 2 === 0) return; // süresi bitmek üzere → yanıp söner
    var cx = L(this.x), cy = L(this.y) + Math.round(Math.sin(t * 4 + this.x) * 1);
    shadow(c, cx, L(this.y) + 5, 3, 1);
    sprite(c, Math.abs(Math.sin(this.rotation)) > 0.45 ? S.crystalA : S.crystalB, cx, cy, false);
    if (Math.sin(this.rotation * 2) > 0.92) {
      dot(c, cx + 3, cy - 3, PAL.white); dot(c, cx + 2, cy - 3, PAL.cyanL); dot(c, cx + 4, cy - 3, PAL.cyanL);
      dot(c, cx + 3, cy - 4, PAL.cyanL); dot(c, cx + 3, cy - 2, PAL.cyanL);
    }
  };

  // ---- Oyuncu mermisi ----
  Projectile.prototype.draw = function (c) {
    var cx = L(this.x), cy = L(this.y);
    var sp = Math.hypot(this.vx, this.vy) || 1;
    var ux = this.vx / sp, uy = this.vy / sp;
    dot(c, cx - Math.round(ux * 7), cy - Math.round(uy * 7), PAL.cyanD);
    dot(c, cx - Math.round(ux * 5), cy - Math.round(uy * 5), PAL.cyan);
    dot(c, cx - Math.round(ux * 3), cy - Math.round(uy * 3), PAL.cyan);
    rect(c, cx - 1, cy, 3, 1, PAL.cyan);
    rect(c, cx, cy - 1, 1, 3, PAL.cyan);
    dot(c, cx, cy, PAL.white);
  };

  // ---- Düşman mermisi ----
  EnemyProjectile.prototype.draw = function (c) {
    var cx = L(this.x), cy = L(this.y), col = pal(this.color);
    var rr = Math.max(1, L(this.radius));
    var sp = Math.hypot(this.vx, this.vy) || 1;
    var ux = this.vx / sp, uy = this.vy / sp;
    c.fillStyle = col;
    plotD(c, cx - Math.round(ux * (rr + 3)), cy - Math.round(uy * (rr + 3)), 0.6);
    plotD(c, cx - Math.round(ux * (rr + 5)), cy - Math.round(uy * (rr + 5)), 0.35);
    if (rr <= 1) {
      rect(c, cx - 1, cy - 1, 3, 3, PAL.ink);
      rect(c, cx - 1, cy, 3, 1, col);
      rect(c, cx, cy - 1, 1, 3, col);
      dot(c, cx, cy, PAL.white);
    } else {
      disc(c, cx, cy, rr + 1, PAL.ink);
      disc(c, cx, cy, rr, col);
      disc(c, cx, cy, Math.max(1, Math.round(rr * 0.45)), PAL.white);
    }
  };

  // ---- Ses dalgası (ECHO) ----
  SoundWave.prototype.draw = function (c) {
    if (!this.active || this.alpha <= 0) return;
    var cx = L(this.x), cy = L(this.y), R = L(this.radius);
    var dens = Math.min(1, this.alpha * 1.7);
    ring(c, cx, cy, R, PAL.cyan, dens);
    if (this.alpha > 0.5) ring(c, cx, cy, R - 1, PAL.cyanD, dens);
    if (this.radius > 30) ring(c, cx, cy, Math.max(2, R - L(CONFIG.ECHO_SECONDARY_OFFSET)), PAL.purple, Math.min(1, this.alpha * 1.2));
  };

  // ---- Parçacık ----
  Particle.prototype.draw = function (c) {
    var ratio = Math.max(0, this.life / this.maxLife);
    var x = L(this.x), y = L(this.y);
    var s = (this.size > 3 && ratio > 0.35) ? 2 : 1;
    if (ratio < 0.3 && bayer(x, y) > ratio * 3) return;
    c.fillStyle = pal(this.color);
    c.fillRect(x, y, s, s);
  };

  // ---- Hasar sayısı ----
  DamageNumber.prototype.draw = function (c) {
    if (!this.active) return;
    var alpha = Math.min(1, this.life / this.maxLife * 2);
    var str = String(Math.round(this.value));
    var scale = this.isCrit ? 2 : 1;
    var w = (str.length * 4 - 1) * scale + (this.isCrit ? 6 * scale : 0);
    var x = L(this.x) - Math.round(w / 2), y = L(this.y) - 3 * scale;
    var col = this.isCrit ? PAL.yellow : pal(this.color);
    drawNumber(c, (this.isCrit ? '*' : '') + str, x, y, scale, col, alpha);
  };

  // ---- Spawn uyarısı ----
  SpawnWarning.prototype.draw = function (c) {
    if (!this.active) return;
    if (Math.floor(this.timer * 16) % 2 === 0) return;
    var ratio = 1 - (this.timer / this.maxTimer);
    var cx = L(this.x), cy = L(this.y);
    var col = this.type === 'watcher' ? PAL.purple : (this.type === 'jumper' ? PAL.orange : PAL.mag);
    var R = Math.max(2, L(CONFIG.FX_SPAWN_WARN_RADIUS * (0.4 + ratio * 0.6)));
    ring(c, cx, cy, R, col, 1);
    c.fillStyle = col;
    c.fillRect(cx - 2, cy, 5, 1);
    c.fillRect(cx, cy - 2, 1, 5);
  };

  // ==========================================================================
  // ARKA PLAN, VİNYET VE ARENA DUVARLARI (bir kez üretilir)
  // ==========================================================================
  function hexToRgb(h) {
    return [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
  }
  function mix(a, b, k) {
    return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
  }

  var TILE = 24;           // 24 piksel = 72 dünya birimi
  var WALL = 4;            // 4 piksel = 12 dünya birimi

  function makeCanvas(w, h) {
    var cv = document.createElement('canvas');
    cv.width = w; cv.height = h;
    return cv;
  }

  function buildBackground(w, h) {
    var cv = makeCanvas(w, h), cx = cv.getContext('2d');
    var img = cx.createImageData(w, h), d = img.data;

    var tones = [hexToRgb(PAL.floor0), hexToRgb(PAL.floor1), hexToRgb(PAL.floor2)];
    var seam = hexToRgb(PAL.seam), hi = hexToRgb(PAL.floorHi), shade = hexToRgb(PAL.shade);
    var magC = hexToRgb(PAL.mag), cyanC = hexToRgb(PAL.cyan), white = [255, 255, 255];
    var darkC = hexToRgb(PAL.ink);
    var wallBase = hexToRgb('#2a1f66'), wallDark = hexToRgb('#1a1245'), wallEdge = hexToRgb(PAL.deep);

    var ccx = w / 2, ccy = h / 2;
    var glowM = { x: w * 0.08, y: h * 0.06, r: Math.max(w, h) * 0.30 };
    var glowC = { x: w * 0.94, y: h * 0.96, r: Math.max(w, h) * 0.26 };
    var maxD = Math.hypot(ccx, ccy);

    for (var y = 0; y < h; y++) {
      for (var x = 0; x < w; x++) {
        var col;
        var dxw = Math.min(x, w - 1 - x), dyw = Math.min(y, h - 1 - y), dw = Math.min(dxw, dyw);

        if (dw < WALL) {
          // ---- DUVAR ----
          if (dw === 0)               col = wallEdge;
          else if (dw === WALL - 1)   col = ((x + y) % 16 === 0) ? magC : mix(cyanC, darkC, 0.45); // neon şerit
          else {
            var horiz = (dyw < dxw);
            var seg = horiz ? x : y;
            var brick = ((seg + (dw === 2 ? 4 : 0)) % 8 === 0);
            col = brick ? wallDark : wallBase;
          }
        } else {
          // ---- ZEMİN ----
          var tx = Math.floor(x / TILE), ty = Math.floor(y / TILE);
          var lx = x % TILE, ly = y % TILE;
          var hs = hash2(tx, ty);
          col = tones[hs < 0.5 ? 1 : (hs < 0.8 ? 0 : 2)];

          if (lx === 0 || ly === 0)                         col = seam;
          else if (lx === 1 || ly === 1)                    col = mix(col, hi, 0.55);
          else if (lx === TILE - 1 || ly === TILE - 1)      col = mix(col, shade, 0.6);

          // iç panel çerçevesi
          if (hs > 0.55 && lx >= 4 && lx <= TILE - 5 && ly >= 4 && ly <= TILE - 5 &&
              (lx === 4 || lx === TILE - 5 || ly === 4 || ly === TILE - 5)) {
            col = mix(col, hi, 0.28);
          }
          // havalandırma ızgarası
          if (hs > 0.94 && lx >= 6 && lx <= TILE - 7 && ly >= 7 && ly <= TILE - 8 && ly % 3 === 0) col = seam;
          // gösterge ışıkları
          if (hs > 0.88 && hs <= 0.93 && lx === TILE - 6 && ly === 6) col = magC;
          if (hs > 0.82 && hs <= 0.87 && lx === 6 && ly === TILE - 7) col = cyanC;
          // çatlak benzeri lekeler
          var nz = hash2(x, y);
          if (nz < 0.018) col = mix(col, shade, 0.6);
          else if (nz > 0.992) col = mix(col, hi, 0.4);

          // merkez rün halkaları
          var dxc = x - ccx, dyc = y - ccy, dc = Math.sqrt(dxc * dxc + dyc * dyc);
          if (Math.abs(dc - 52) < 0.7) col = mix(col, hi, 0.55);
          var ang = Math.atan2(dyc, dxc);
          if (Math.abs(dc - 62) < 1.1 && Math.floor((ang + Math.PI) / (Math.PI * 2) * 40) % 2 === 0) col = mix(col, hi, 0.5);

          // renkli ışık havuzları (dither ile karışım)
          var gm = Math.max(0, 1 - Math.hypot(x - glowM.x, y - glowM.y) / glowM.r);
          var gc = Math.max(0, 1 - Math.hypot(x - glowC.x, y - glowC.y) / glowC.r);
          var bv = bayer(x >> 1, y >> 1);   // 2x2 bloklu dither: daha temiz görünür
          if (bv < gm * 0.8) col = mix(col, magC, 0.16);
          if (bv < gc * 0.8) col = mix(col, cyanC, 0.14);

          // vinyet (kenarlara doğru dither ile kararır)
          var vd = Math.hypot(dxc, dyc) / maxD;
          var vg = Math.max(0, (vd - 0.55) / 0.45);
          if (bv < vg * 0.85) col = mix(col, darkC, 0.5);

          // duvarın iç tarafına cyan ışıma
          if (dw === WALL)     { if (bv < 0.55) col = mix(col, cyanC, 0.3); }
          else if (dw === WALL + 1) { if (bv < 0.22) col = mix(col, cyanC, 0.22); }
        }

        var o = (y * w + x) * 4;
        d[o] = col[0]; d[o + 1] = col[1]; d[o + 2] = col[2]; d[o + 3] = 255;
      }
    }
    cx.putImageData(img, 0, 0);

    // Köşe parantezleri
    var cs = 8;
    cx.fillStyle = PAL.cyan;
    cx.fillRect(0, 0, cs, 2);         cx.fillRect(0, 0, 2, cs);
    cx.fillRect(w - cs, 0, cs, 2);    cx.fillRect(w - 2, 0, 2, cs);
    cx.fillRect(0, h - 2, cs, 2);     cx.fillRect(0, h - cs, 2, cs);
    cx.fillRect(w - cs, h - 2, cs, 2); cx.fillRect(w - 2, h - cs, 2, cs);
    cx.fillStyle = PAL.white;
    cx.fillRect(0, 0, 2, 2); cx.fillRect(w - 2, 0, 2, 2);
    cx.fillRect(0, h - 2, 2, 2); cx.fillRect(w - 2, h - 2, 2, 2);
    return cv;
  }

  /** Düşük can: kenarlardan kırmızı dither (4 yoğunluk seviyesi) */
  function buildLowHealthOverlays(w, h) {
    var levels = [0.25, 0.45, 0.7, 1.0], out = [];
    var red = hexToRgb(PAL.red);
    for (var li = 0; li < levels.length; li++) {
      var cv = makeCanvas(w, h), cx = cv.getContext('2d');
      var img = cx.createImageData(w, h), d = img.data;
      for (var y = 0; y < h; y++) {
        for (var x = 0; x < w; x++) {
          var md = Math.min(x, y, w - 1 - x, h - 1 - y);
          var f = Math.max(0, 1 - md / 36);
          f = f * f;
          if (bayer(x, y) < f * levels[li] * 0.8) {
            var o = (y * w + x) * 4;
            d[o] = red[0]; d[o + 1] = red[1]; d[o + 2] = red[2]; d[o + 3] = 255;
          }
        }
      }
      cx.putImageData(img, 0, 0);
      out.push(cv);
    }
    return out;
  }

  // ==========================================================================
  // MOTOR BAĞLANTISI
  // ==========================================================================
  var _origResize = GameEngine.prototype.resizeCanvas;
  GameEngine.prototype.resizeCanvas = function () {
    _origResize.call(this);
    this._retroResize();
  };

  GameEngine.prototype._retroResize = function () {
    var w = Math.ceil(this.width / PX), h = Math.ceil(this.height / PX);
    var cv = makeCanvas(w, h);
    var ctx = cv.getContext('2d');
    ctx.imageSmoothingEnabled = false;
    this._lo = {
      canvas: cv, ctx: ctx, w: w, h: h,
      bg: buildBackground(w, h),
      lowhp: buildLowHealthOverlays(w, h)
    };
  };

  // Spawn uyarıları ve hasar sayıları game.js'te güncellenmiyordu; burada bağlanıyor.
  var _origUpdate = GameEngine.prototype.update;
  GameEngine.prototype.update = function (dt) {
    _origUpdate.call(this, dt);
    if (this.state !== 'PLAYING') return;
    for (var i = this.spawnWarnings.length - 1; i >= 0; i--) {
      this.spawnWarnings[i].update(dt);
      if (!this.spawnWarnings[i].active) this.spawnWarnings.splice(i, 1);
    }
    this.dmgNumPool.active.forEach(function (n) { n.update(dt); });
    this.dmgNumPool.recycle();
  };

  // Hasar sayıları: game.js'te havuz ve çizim hazırdı ama hiç tetiklenmiyordu.
  function wrapDamage(Cls, colorFn) {
    var orig = Cls.prototype.takeDamage;
    Cls.prototype.takeDamage = function (amount) {
      orig.call(this, amount);
      var g = window.game;
      if (g && g.state === 'PLAYING' && amount > 0) {
        g._spawnDmgNum(this.x, this.y - this.radius, Math.round(amount), colorFn(this), amount >= 70);
      }
    };
  }
  wrapDamage(Enemy,     function () { return '#ffffff'; });
  wrapDamage(BossEnemy, function () { return '#ff8fd0'; });

  GameEngine.prototype.draw = function () {
    if (!this._lo) this._retroResize();
    var lo = this._lo, c = lo.ctx, self = this;

    c.setTransform(1, 0, 0, 1, 0, 0);
    c.imageSmoothingEnabled = false;
    c.fillStyle = PAL.ink;
    c.fillRect(0, 0, lo.w, lo.h);

    c.save();
    if (this.screenShakeTime > 0) {
      var k = this.screenShakeIntensity * (this.screenShakeTime / 0.5);
      c.translate(Math.round((Math.random() - 0.5) * k * 2 / PX),
                  Math.round((Math.random() - 0.5) * k * 2 / PX));
    }

    c.drawImage(lo.bg, 0, 0);

    this.spawnWarnings.forEach(function (w) { w.draw(c); });
    this.crystals.forEach(function (cr) { cr.draw(c); });

    // Derinlik hissi: aşağıdaki düşman üstte çizilir
    this.enemies.slice().sort(function (a, b) { return a.y - b.y; })
      .forEach(function (e) { e.draw(c); });
    if (this.boss && this.boss.active) this.boss.draw(c);

    this.eprojPool.active.forEach(function (ep) { if (ep.active) ep.draw(c); });
    this.projPool.active.forEach(function (p) { if (p.active) p.draw(c); });
    this.soundWaves.forEach(function (w) { w.draw(c); });

    if (this.state === 'PLAYING' || this.state === 'PAUSED') this.player.draw(c);

    this.particlePool.active.forEach(function (p) { if (p.active) p.draw(c); });
    this.dmgNumPool.active.forEach(function (n) { n.draw(c); });
    c.restore();

    // Düşük can: nabız gibi atan kırmızı kenar
    if (this.state === 'PLAYING') {
      var hpR = this.player.health / this.player.maxHealth;
      if (hpR < CONFIG.FX_LOWHEALTH_THRESHOLD) {
        var strength = 1 - hpR / CONFIG.FX_LOWHEALTH_THRESHOLD;
        var pulse = 0.5 + 0.5 * Math.sin(performance.now() / 1000 * 6);
        var kk = strength * (0.45 + 0.55 * pulse);
        if (kk > 0.05) c.drawImage(lo.lowhp[Math.min(3, Math.floor(kk * 4))], 0, 0);
      }
    }

    // Ekrana tam sayı katsayısıyla büyüt (yumuşatma kapalı)
    var ctx = this.ctx;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.imageSmoothingEnabled = false;
    ctx.fillStyle = PAL.ink;
    ctx.fillRect(0, 0, this.width, this.height);
    ctx.drawImage(lo.canvas, 0, 0, lo.w, lo.h, 0, 0, lo.w * PX, lo.h * PX);
  };

  window.RETRO = {
    PX: PX, PAL: PAL, S: S, TILE: TILE, WALL: WALL,
    L: L, bayer: bayer, hash2: hash2, rect: rect, dot: dot, line: line,
    ring: ring, disc: disc, shadow: shadow, sprite: sprite, polyFill: polyFill,
    plotD: plotD, mix: mix, hexToRgb: hexToRgb, makeCanvas: makeCanvas,
    buildLowHealthOverlays: buildLowHealthOverlays
  };
})();
