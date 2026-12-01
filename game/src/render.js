// Taman Ceria — render.js (bagian 1)
// Semua gambar canvas 2D: langit, rumput, bed, tanaman 4 tahap, tukang kebun, cuaca, HUD.
(function () {
  'use strict';
  var TC = window.TC || (window.TC = {});
  var W = TC.CANVAS_W, H = TC.CANVAS_H;

  var time = 0;
  var clouds = [
    { x: 120, y: 60, s: 1.0, v: 6 }, { x: 520, y: 40, s: 0.7, v: 9 },
    { x: 900, y: 80, s: 1.2, v: 5 }, { x: 1150, y: 48, s: 0.8, v: 8 }
  ];
  var birds = [
    { x: 100, y: 90, v: 26, ph: 0 }, { x: 700, y: 120, v: 34, ph: 2 }
  ];
  var butterflies = [
    { x: 300, y: 300, ph: 0, c: '#ff9ff3' }, { x: 1050, y: 420, ph: 2, c: '#feca57' },
    { x: 180, y: 480, ph: 4, c: '#a29bfe' }
  ];
  // Bilah rumput: posisi tetap (hash dari indeks) supaya tidak berkedip.
  var grassBlades = [];
  for (var gi = 0; gi < 160; gi++) {
    var gx = (gi * 197.3) % W;
    var gy = 100 + ((gi * 89.7) % (H - 200));
    grassBlades.push({ x: gx, y: gy, h: 8 + (gi % 5) * 2, ph: gi * 0.7 });
  }

  function rr(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  function drawSky(ctx, world) {
    var season = TC.seasonOf(world);
    var g = ctx.createLinearGradient(0, 0, 0, H);
    if (world.weather === 'badai') { g.addColorStop(0, '#5a6b7d'); g.addColorStop(1, '#8a97a5'); }
    else if (world.weather === 'salju' || world.weather === 'hujan') { g.addColorStop(0, season.sky[0]); g.addColorStop(1, '#dfe7ee'); }
    else { g.addColorStop(0, season.sky[0]); g.addColorStop(1, season.sky[1]); }
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
    // Matahari / bulan kecil.
    if (world.weather === 'cerah') {
      ctx.fillStyle = '#ffd94d';
      ctx.beginPath(); ctx.arc(1140, 66, 30, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#fff3b0';
      ctx.beginPath(); ctx.arc(1140, 66, 22, 0, Math.PI * 2); ctx.fill();
    }
    // Awan bergerak.
    clouds.forEach(function (cl) {
      cl.x += cl.v * 0.016;
      if (cl.x > W + 90) cl.x = -90;
      ctx.fillStyle = world.weather === 'badai' ? 'rgba(70,80,95,0.85)' : 'rgba(255,255,255,0.9)';
      ctx.beginPath();
      ctx.arc(cl.x, cl.y, 22 * cl.s, 0, Math.PI * 2);
      ctx.arc(cl.x + 22 * cl.s, cl.y - 8 * cl.s, 18 * cl.s, 0, Math.PI * 2);
      ctx.arc(cl.x + 44 * cl.s, cl.y, 20 * cl.s, 0, Math.PI * 2);
      ctx.fill();
    });
  }

  function drawGrass(ctx, world) {
    var season = TC.seasonOf(world);
    ctx.fillStyle = season.grass;
    ctx.fillRect(0, 96, W, H - 96);
    // Bercak rumput gelap.
    ctx.fillStyle = season.grassDark;
    for (var i = 0; i < 24; i++) {
      var px = (i * 331.7) % W, py = 120 + ((i * 173.3) % 480);
      ctx.beginPath(); ctx.ellipse(px, py, 60 + (i % 3) * 18, 16, 0, 0, Math.PI * 2); ctx.fill();
    }
    // Bilah rumput bergoyang.
    ctx.strokeStyle = season.grassDark;
    ctx.lineWidth = 2;
    grassBlades.forEach(function (b) {
      var sway = Math.sin(time * 1.6 + b.ph) * 3;
      ctx.beginPath();
      ctx.moveTo(b.x, b.y);
      ctx.quadraticCurveTo(b.x + sway, b.y - b.h * 0.6, b.x + sway * 1.6, b.y - b.h);
      ctx.stroke();
    });
    // Jalan setapak.
    ctx.fillStyle = '#d9c08a';
    ctx.fillRect(0, 520, W, 34);
    ctx.fillStyle = '#c4a96b';
    for (var s = 0; s < 20; s++) ctx.fillRect(s * 68 + 10, 530, 34, 4);
  }

  function drawBirds(ctx, world) {
    if (world.weather === 'badai') return;
    ctx.strokeStyle = '#3a3a3a';
    ctx.lineWidth = 2;
    birds.forEach(function (b) {
      b.x += b.v * 0.016;
      if (b.x > W + 20) { b.x = -20; b.y = 70 + Math.random() * 80; }
      var flap = Math.sin(time * 8 + b.ph) * 5;
      ctx.beginPath();
      ctx.moveTo(b.x - 10, b.y);
      ctx.quadraticCurveTo(b.x - 4, b.y - 6 - flap, b.x, b.y);
      ctx.quadraticCurveTo(b.x + 4, b.y - 6 - flap, b.x + 10, b.y);
      ctx.stroke();
    });
  }

  function drawButterflies(ctx, world) {
    if (world.weather === 'badai' || world.weather === 'salju') return;
    butterflies.forEach(function (bf) {
      var bx = bf.x + Math.sin(time * 0.9 + bf.ph) * 26;
      var by = bf.y + Math.cos(time * 1.3 + bf.ph) * 14;
      var flap = Math.sin(time * 14 + bf.ph) * 0.5;
      ctx.fillStyle = bf.c;
      ctx.save();
      ctx.translate(bx, by);
      ctx.scale(1 - flap * 0.4, 1);
      ctx.beginPath(); ctx.ellipse(-4, -3, 4, 6, -0.5, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(4, -3, 4, 6, 0.5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#333';
      ctx.fillRect(-1, -5, 2, 10);
      ctx.restore();
    });
  }

  // ---- bed & tanaman ----
  function drawBed(ctx, world, bed) {
    var x = bed.x, y = bed.y, w = bed.w, h = bed.h;
    // Bayangan bed.
    ctx.fillStyle = 'rgba(0,0,0,0.12)';
    rr(ctx, x + 2, y + 3, w, h, 10); ctx.fill();
    // Tanah.
    ctx.fillStyle = bed.tilled ? (bed.wet ? '#5a3d24' : '#7a5230') : '#8a9a5b';
    rr(ctx, x, y, w, h, 10); ctx.fill();
    ctx.fillStyle = bed.tilled ? (bed.wet ? '#4a3018' : '#6b4526') : '#7a8a4f';
    rr(ctx, x + 5, y + 5, w - 10, h - 10, 8); ctx.fill();
    if (bed.tilled) {
      // Alur tanah.
      ctx.strokeStyle = 'rgba(0,0,0,0.18)';
      ctx.lineWidth = 2;
      for (var i = 1; i < 4; i++) {
        ctx.beginPath(); ctx.moveTo(x + 8, y + i * h / 4); ctx.lineTo(x + w - 8, y + i * h / 4); ctx.stroke();
      }
      if (bed.wet) {
        ctx.fillStyle = 'rgba(80,140,255,0.18)';
        rr(ctx, x + 5, y + 5, w - 10, h - 10, 8); ctx.fill();
      }
    }
    // Gulma.
    if (bed.weed) {
      ctx.strokeStyle = '#2e7d32'; ctx.lineWidth = 2.5;
      [[20, 14], [w - 24, 18], [w / 2, 12]].forEach(function (p) {
        ctx.beginPath(); ctx.moveTo(x + p[0], y + p[1] + 12);
        ctx.quadraticCurveTo(x + p[0] - 4, y + p[1], x + p[0] - 2, y + p[1] - 8); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(x + p[0], y + p[1] + 12);
        ctx.quadraticCurveTo(x + p[0] + 4, y + p[1], x + p[0] + 3, y + p[1] - 9); ctx.stroke();
      });
    }
    if (bed.crop) drawCrop(ctx, TC.CROP_BY_ID[bed.crop], TC.stageOf(bed), x + w / 2, y + h - 8, w, h, bed);
    // Hama (kumbang).
    if (bed.pest) {
      ctx.fillStyle = '#222';
      ctx.beginPath(); ctx.ellipse(x + w - 22, y + 18, 8, 6, 0.4, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#e33b2f';
      ctx.beginPath(); ctx.arc(x + w - 25, y + 16, 2.5, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(x + w - 19, y + 20, 2.5, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#222'; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(x + w - 22, y + 12); ctx.lineTo(x + w - 22, y + 10); ctx.stroke();
    }
    // Layu / mati.
    if (bed.wilted || bed.dead) {
      ctx.fillStyle = bed.dead ? 'rgba(60,40,20,0.45)' : 'rgba(200,160,60,0.35)';
      rr(ctx, x + 5, y + 5, w - 10, h - 10, 8); ctx.fill();
      ctx.fillStyle = '#fff';
      ctx.font = 'bold 13px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(bed.dead ? 'MATI' : 'LAYU!', x + w / 2, y + 20);
    }
    // Kilau pupuk.
    if (bed.fertilized && bed.crop) {
      ctx.fillStyle = '#fff176';
      ctx.font = 'bold 12px sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText('✦', x + 6, y + 18);
    }
  }

  // Gambar satu tanaman pada tahap 0..3, berpusat di (cx, baseY).
  function drawCrop(ctx, crop, stage, cx, baseY, w, h, bed) {
    var leaf = bed.wilted ? '#8a7a3a' : crop.leaf;
    var fruit = crop.fruit;
    var s = stage;
    var sway = Math.sin(time * 1.8 + cx * 0.05) * (s >= 2 ? 2 : 1);
    ctx.save();
    ctx.translate(cx + sway, baseY);
    if (crop.id === 'wortel') {
      if (s === 0) { sprout(ctx, leaf, 6); }
      else if (s === 1) { sprout(ctx, leaf, 12); }
      else if (s === 2) { sprout(ctx, leaf, 18); }
      else {
        sprout(ctx, leaf, 22);
        ctx.fillStyle = fruit;
        ctx.beginPath(); ctx.moveTo(-6, -2); ctx.lineTo(6, -2); ctx.lineTo(0, 12); ctx.closePath(); ctx.fill();
      }
    } else if (crop.id === 'tomat') {
      bush(ctx, leaf, 8 + s * 7, 10 + s * 8);
      if (s >= 2) { fruitDot(ctx, fruit, -8, -14 - s * 3, 5 + s); fruitDot(ctx, fruit, 9, -10 - s * 3, 5 + s); }
      if (s === 3) fruitDot(ctx, fruit, 0, -24, 7);
    } else if (crop.id === 'matahari') {
      stem(ctx, leaf, 14 + s * 12);
      if (s === 3) {
        ctx.fillStyle = '#ffcf2e';
        for (var p = 0; p < 8; p++) {
          var a = p * Math.PI / 4;
          ctx.beginPath(); ctx.ellipse(Math.cos(a) * 13, -14 - s * 12 + Math.sin(a) * 13, 6, 3, a, 0, Math.PI * 2); ctx.fill();
        }
        ctx.fillStyle = '#7a4a1f';
        ctx.beginPath(); ctx.arc(0, -14 - s * 12, 9, 0, Math.PI * 2); ctx.fill();
      } else if (s === 2) {
        ctx.fillStyle = '#8a6d2f';
        ctx.beginPath(); ctx.arc(0, -14 - s * 12, 6, 0, Math.PI * 2); ctx.fill();
      }
    } else if (crop.id === 'jagung') {
      stem(ctx, leaf, 16 + s * 12);
      leafPair(ctx, leaf, -10 - s * 4, 4 + s * 3);
      if (s >= 2) {
        ctx.fillStyle = fruit;
        ctx.beginPath(); ctx.ellipse(6, -22 - s * 4, 5, 10 + s * 2, 0.2, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = leaf;
        ctx.beginPath(); ctx.ellipse(6, -22 - s * 4, 7, 12 + s * 2, 0.2, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = fruit;
        ctx.beginPath(); ctx.ellipse(6, -24 - s * 4, 3.5, 8, 0.2, 0, Math.PI * 2); ctx.fill();
      }
    } else if (crop.id === 'cabai') {
      bush(ctx, leaf, 9 + s * 6, 12 + s * 7);
      if (s >= 2) {
        ctx.fillStyle = fruit;
        ctx.beginPath(); ctx.ellipse(-9, -12 - s * 2, 3, 7, 0.5, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.ellipse(10, -14 - s * 2, 3, 7, -0.5, 0, Math.PI * 2); ctx.fill();
      }
      if (s === 3) { ctx.beginPath(); ctx.ellipse(0, -22, 3, 8, 0, 0, Math.PI * 2); ctx.fill(); }
    } else if (crop.id === 'stroberi') {
      bush(ctx, leaf, 10 + s * 5, 8 + s * 5);
      if (s >= 2) {
        fruitDot(ctx, fruit, -10, -6, 4 + s); fruitDot(ctx, fruit, 10, -8, 4 + s);
      }
      if (s === 3) fruitDot(ctx, fruit, 0, -14, 6);
    } else if (crop.id === 'labu') {
      vine(ctx, leaf, 12 + s * 6);
      if (s >= 2) {
        ctx.fillStyle = fruit;
        ctx.beginPath(); ctx.ellipse(0, -8, 10 + s * 3, 8 + s * 2, 0, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#d96f0e'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(0, -16 - s * 2); ctx.lineTo(0, 0); ctx.stroke();
      }
    } else if (crop.id === 'melon') {
      vine(ctx, leaf, 12 + s * 6);
      if (s >= 2) {
        ctx.fillStyle = fruit;
        ctx.beginPath(); ctx.arc(0, -10, 9 + s * 3, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#4a9e3a'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(0, -10, 9 + s * 3, 0.3, 2.2); ctx.stroke();
        ctx.beginPath(); ctx.arc(0, -10, 9 + s * 3, 3.4, 5.3); ctx.stroke();
      }
    }
    ctx.restore();
  }
  function sprout(ctx, leaf, size) {
    ctx.strokeStyle = leaf; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(-size / 2, -size, -size / 2, -size - 4); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(size / 2, -size, size / 2, -size - 4); ctx.stroke();
    ctx.fillStyle = leaf;
    ctx.beginPath(); ctx.ellipse(-size / 2, -size - 3, 4, 2.5, -0.6, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(size / 2, -size - 3, 4, 2.5, 0.6, 0, Math.PI * 2); ctx.fill();
  }
  function stem(ctx, leaf, h) {
    ctx.strokeStyle = leaf; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -h); ctx.stroke();
    leafPair(ctx, leaf, -h * 0.5, 6);
  }
  function leafPair(ctx, leaf, y, size) {
    ctx.fillStyle = leaf;
    ctx.beginPath(); ctx.ellipse(-8, y, size, 3.5, -0.5, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(8, y - 3, size, 3.5, 0.5, 0, Math.PI * 2); ctx.fill();
  }
  function bush(ctx, leaf, r, h) {
    ctx.fillStyle = leaf;
    ctx.beginPath(); ctx.ellipse(0, -h / 2, r, h / 2, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(-r * 0.6, -h / 3, r * 0.6, h / 3, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(r * 0.6, -h / 3, r * 0.6, h / 3, 0, 0, Math.PI * 2); ctx.fill();
  }
  function vine(ctx, leaf, r) {
    ctx.strokeStyle = leaf; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(-r, -8, -r - 6, -4); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(r, -10, r + 8, -6); ctx.stroke();
    ctx.fillStyle = leaf;
    ctx.beginPath(); ctx.ellipse(-r / 2, -6, 7, 4, -0.4, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(r / 2, -8, 7, 4, 0.4, 0, Math.PI * 2); ctx.fill();
  }
  function fruitDot(ctx, fruit, x, y, r) {
    ctx.fillStyle = fruit;
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.5)';
    ctx.beginPath(); ctx.arc(x - r * 0.3, y - r * 0.3, r * 0.3, 0, Math.PI * 2); ctx.fill();
  }

  TC.renderInternal = { drawSky: drawSky, drawGrass: drawGrass, drawBirds: drawBirds, drawButterflies: drawButterflies, drawBed: drawBed, drawCrop: drawCrop, rr: rr };
  TC.renderTick = function (dt) { time += dt; };
  window.TC = TC;
})();

// Taman Ceria — render.js (bagian 2): tukang kebun, cuaca, HUD, toko, bantuan, jeda.
(function () {
  'use strict';
  var TC = window.TC || (window.TC = {});
  var W = TC.CANVAS_W, H = TC.CANVAS_H;
  var R = TC.renderInternal;
  var time = 0;
  var rainDrops = [], snowFlakes = [];
  for (var i = 0; i < 120; i++) rainDrops.push({ x: Math.random() * W, y: Math.random() * H, v: 420 + Math.random() * 200 });
  for (var j = 0; j < 90; j++) snowFlakes.push({ x: Math.random() * W, y: Math.random() * H, v: 30 + Math.random() * 40, ph: Math.random() * 6 });

  function tick(dt) { time += dt; TC.renderTick(dt); }

  // ---- tukang kebun ----
  function drawGardener(ctx, world) {
    var g = world.gardener;
    var bob = g.moving ? Math.abs(Math.sin(g.walkPhase)) * 3 : Math.sin(time * 2) * 1.2;
    ctx.save();
    ctx.translate(g.x, g.y - bob);
    // Bayangan.
    ctx.fillStyle = 'rgba(0,0,0,0.2)';
    ctx.beginPath(); ctx.ellipse(0, bob + 16, 16, 5, 0, 0, Math.PI * 2); ctx.fill();
    // Kaki (bergantian saat jalan).
    var step = g.moving ? Math.sin(g.walkPhase) * 6 : 0;
    ctx.fillStyle = '#4a3728';
    ctx.fillRect(-8 + step, 8, 6, 10);
    ctx.fillRect(2 - step, 8, 6, 10);
    // Badan (kemeja hijau).
    ctx.fillStyle = '#3f8f4f';
    R.rr(ctx, -13, -12, 26, 22, 8); ctx.fill();
    ctx.fillStyle = '#2e6b3a';
    ctx.fillRect(-13, 2, 26, 4);
    // Tangan + alat.
    var tool = world.tool;
    if (tool === 'siram') {
      // Watering can di tangan kanan.
      ctx.fillStyle = '#3b82f6';
      R.rr(ctx, 12, -6, 20, 14, 4); ctx.fill();
      ctx.strokeStyle = '#2563eb'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(30, -2); ctx.lineTo(40, 4); ctx.stroke();
      ctx.fillStyle = '#60a5fa';
      ctx.beginPath(); ctx.arc(41, 5, 4, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#f5c98a';
      ctx.beginPath(); ctx.arc(12, -2, 5, 0, Math.PI * 2); ctx.fill();
      // Tetesan air dari spout.
      ctx.fillStyle = 'rgba(96,165,250,0.8)';
      for (var d = 0; d < 3; d++) {
        ctx.beginPath(); ctx.arc(42 + d * 2, 12 + ((time * 60 + d * 14) % 22), 2, 0, Math.PI * 2); ctx.fill();
      }
    } else if (tool === 'cangkul') {
      ctx.strokeStyle = '#8a6d3b'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(12, -8); ctx.lineTo(24, 8); ctx.stroke();
      ctx.fillStyle = '#9ca3af';
      ctx.beginPath(); ctx.moveTo(24, 8); ctx.lineTo(32, 12); ctx.lineTo(26, 16); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#f5c98a';
      ctx.beginPath(); ctx.arc(12, -4, 5, 0, Math.PI * 2); ctx.fill();
    } else {
      ctx.fillStyle = '#f5c98a';
      ctx.beginPath(); ctx.arc(-13, -4, 5, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(13, -4, 5, 0, Math.PI * 2); ctx.fill();
    }
    // Kepala + topi jerami.
    ctx.fillStyle = '#f5c98a';
    ctx.beginPath(); ctx.arc(0, -20, 11, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#e8b64c';
    ctx.beginPath(); ctx.ellipse(0, -26, 16, 5, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(0, -28, 9, Math.PI, 0); ctx.fill();
    ctx.fillStyle = '#c98f2e';
    ctx.fillRect(-9, -29, 18, 3);
    // Mata.
    ctx.fillStyle = '#222';
    ctx.beginPath(); ctx.arc(-4 + g.dir * 1.5, -20, 1.6, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(4 + g.dir * 1.5, -20, 1.6, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  // ---- partikel cuaca ----
  function drawWeather(ctx, world) {
    if (world.weather === 'hujan' || world.weather === 'badai') {
      ctx.strokeStyle = 'rgba(120,170,255,0.7)';
      ctx.lineWidth = 2;
      rainDrops.forEach(function (d) {
        d.y += d.v * 0.016;
        d.x += (world.weather === 'badai' ? 90 : 20) * 0.016;
        if (d.y > H) { d.y = -10; d.x = Math.random() * W; }
        if (d.x > W) d.x = -10;
        ctx.beginPath(); ctx.moveTo(d.x, d.y); ctx.lineTo(d.x - 3, d.y + 14); ctx.stroke();
      });
    }
    if (world.weather === 'salju') {
      ctx.fillStyle = 'rgba(255,255,255,0.9)';
      snowFlakes.forEach(function (f) {
        f.y += f.v * 0.016;
        f.x += Math.sin(time + f.ph) * 0.5;
        if (f.y > H) { f.y = -6; f.x = Math.random() * W; }
        ctx.beginPath(); ctx.arc(f.x, f.y, 2.5, 0, Math.PI * 2); ctx.fill();
      });
    }
    if (world.weather === 'badai') {
      ctx.fillStyle = 'rgba(0,0,0,0.08)';
      ctx.fillRect(0, 0, W, H);
    }
  }

  function drawParticles(ctx, world) {
    world.particles.forEach(function (p) {
      var a = 1 - p.t / p.life;
      ctx.fillStyle = 'rgba(96,165,250,' + a.toFixed(2) + ')';
      ctx.beginPath(); ctx.arc(p.x, p.y, 2.5, 0, Math.PI * 2); ctx.fill();
    });
  }

  // ---- HUD ----
  function drawTopBar(ctx, world) {
    ctx.fillStyle = 'rgba(20,40,25,0.78)';
    R.rr(ctx, 8, 8, W - 16, 52, 12); ctx.fill();
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    // Koin.
    ctx.fillStyle = '#ffd94d';
    ctx.beginPath(); ctx.arc(34, 34, 13, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#b8860b';
    ctx.font = 'bold 15px sans-serif';
    ctx.fillText('C', 34, 35);
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 20px sans-serif';
    ctx.fillText(String(world.coins), 54, 35);
    // Skor.
    ctx.fillStyle = '#9be15d';
    ctx.font = 'bold 16px sans-serif';
    ctx.fillText('Skor ' + world.score, 150, 35);
    ctx.fillStyle = '#cfe8b8';
    ctx.font = '14px sans-serif';
    ctx.fillText('Terbaik ' + world.bestScore, 260, 35);
    // Kalender musim: nama + 7 dot hari.
    var season = TC.seasonOf(world);
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 17px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(season.name + ' · Hari ' + world.day + '/' + TC.DAYS_PER_SEASON, 640, 26);
    for (var d = 0; d < TC.DAYS_PER_SEASON; d++) {
      ctx.fillStyle = d < world.day ? '#ffd94d' : 'rgba(255,255,255,0.35)';
      ctx.beginPath(); ctx.arc(592 + d * 16, 46, 5, 0, Math.PI * 2); ctx.fill();
    }
    // Cuaca + progres hari.
    ctx.textAlign = 'right';
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 15px sans-serif';
    var wIcon = world.weather === 'cerah' ? '☀' : world.weather === 'hujan' ? '🌧' : world.weather === 'badai' ? '⛈' : '❄';
    ctx.fillText(wIcon + ' ' + TC.WEATHER[world.weather].name, 1240, 26);
    ctx.fillStyle = 'rgba(255,255,255,0.25)';
    R.rr(ctx, 1080, 40, 180, 8, 4); ctx.fill();
    ctx.fillStyle = '#ffd94d';
    R.rr(ctx, 1080, 40, 180 * (world.dayTime / TC.DAY_SECONDS), 8, 4); ctx.fill();
  }

  function drawMissions(ctx, world) {
    ctx.fillStyle = 'rgba(20,40,25,0.72)';
    R.rr(ctx, 8, 68, 200, 196, 12); ctx.fill();
    ctx.fillStyle = '#ffd94d';
    ctx.font = 'bold 15px sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('🎯 Misi Harian', 20, 88);
    ctx.font = '12px sans-serif';
    world.missions.forEach(function (m, i) {
      var y0 = 110 + i * 42;
      var prog = Math.min(world.missionProgress[m.kind] || 0, m.target);
      var full = (m.done ? '✓ ' : '• ') + m.text + '  ' + prog + '/' + m.target;
      // Bungkus teks agar tidak keluar dari panel.
      var lines = [''];
      full.split(' ').forEach(function (word) {
        var test = lines[lines.length - 1] ? lines[lines.length - 1] + ' ' + word : word;
        if (ctx.measureText(test).width > 176 && lines[lines.length - 1]) lines.push(word);
        else lines[lines.length - 1] = test;
      });
      ctx.fillStyle = m.done ? '#9be15d' : '#fff';
      lines.forEach(function (ln, li) { ctx.fillText(ln, 20, y0 + li * 13); });
      var barY = y0 + lines.length * 13 + 2;
      ctx.fillStyle = 'rgba(255,255,255,0.25)';
      ctx.fillRect(20, barY, 176, 5);
      ctx.fillStyle = m.done ? '#9be15d' : '#ffd94d';
      ctx.fillRect(20, barY, 176 * (prog / m.target), 5);
    });
  }

  function toolIcon(ctx, toolId, x, y) {
    ctx.save();
    ctx.translate(x, y);
    if (toolId === 'cangkul') {
      ctx.strokeStyle = '#8a6d3b'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(-6, -8); ctx.lineTo(6, 6); ctx.stroke();
      ctx.fillStyle = '#9ca3af';
      ctx.beginPath(); ctx.moveTo(6, 6); ctx.lineTo(14, 10); ctx.lineTo(8, 14); ctx.closePath(); ctx.fill();
    } else if (toolId === 'benih') {
      ctx.fillStyle = '#7ed957';
      ctx.beginPath(); ctx.ellipse(0, -2, 5, 7, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#5da83a';
      ctx.beginPath(); ctx.ellipse(-4, -8, 4, 2, -0.5, 0, Math.PI * 2); ctx.fill();
    } else if (toolId === 'siram') {
      ctx.fillStyle = '#3b82f6';
      R.rr(ctx, -10, -4, 16, 10, 3); ctx.fill();
      ctx.strokeStyle = '#2563eb'; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.moveTo(6, -1); ctx.lineTo(13, 3); ctx.stroke();
    } else if (toolId === 'pupuk') {
      ctx.fillStyle = '#b45309';
      R.rr(ctx, -7, -8, 14, 16, 3); ctx.fill();
      ctx.fillStyle = '#fff';
      ctx.font = 'bold 10px sans-serif'; ctx.textAlign = 'center';
      ctx.fillText('P', 0, 3);
    } else if (toolId === 'panen') {
      ctx.fillStyle = '#e33b2f';
      ctx.beginPath(); ctx.arc(0, 0, 7, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#3f9e2e';
      ctx.fillRect(-1, -11, 2, 5);
    }
    ctx.restore();
  }

  function drawBottomBar(ctx, world) {
    ctx.fillStyle = 'rgba(20,40,25,0.78)';
    R.rr(ctx, 8, 596, W - 16, 116, 12); ctx.fill();
    // Alat 1-5.
    TC.TOOLS.forEach(function (t, i) {
      var x = 20 + i * 86, y = 606, w = 78, h = 62;
      var active = world.tool === t.id;
      ctx.fillStyle = active ? '#ffd94d' : 'rgba(255,255,255,0.12)';
      R.rr(ctx, x, y, w, h, 10); ctx.fill();
      ctx.strokeStyle = active ? '#b8860b' : 'rgba(255,255,255,0.3)';
      ctx.lineWidth = 2;
      R.rr(ctx, x, y, w, h, 10); ctx.stroke();
      toolIcon(ctx, t.id, x + w / 2, y + 22);
      ctx.fillStyle = active ? '#5a3d00' : '#fff';
      ctx.font = 'bold 12px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(t.name, x + w / 2, y + 48);
      ctx.fillStyle = active ? '#5a3d00' : 'rgba(255,255,255,0.6)';
      ctx.font = '10px sans-serif';
      ctx.fillText('[' + t.key + ']', x + w / 2, y + 60);
    });
    // Benih yang dipilih + inventaris benih.
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 13px sans-serif';
    ctx.textAlign = 'left';
    var sel = TC.CROP_BY_ID[world.selectedSeed];
    ctx.fillText('Benih: ' + sel.name + ' (Q/E ganti)', 470, 618);
    TC.CROPS.forEach(function (c, i) {
      var x = 470 + i * 62, y = 626, w = 56, h = 52;
      var active = world.selectedSeed === c.id;
      ctx.fillStyle = active ? '#ffd94d' : 'rgba(255,255,255,0.12)';
      R.rr(ctx, x, y, w, h, 8); ctx.fill();
      ctx.strokeStyle = active ? '#b8860b' : 'rgba(255,255,255,0.25)';
      ctx.lineWidth = active ? 2.5 : 1;
      R.rr(ctx, x, y, w, h, 8); ctx.stroke();
      ctx.fillStyle = c.fruit;
      ctx.beginPath(); ctx.arc(x + w / 2, y + 18, 7, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = active ? '#5a3d00' : '#fff';
      ctx.font = 'bold 11px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('x' + (world.seeds[c.id] || 0), x + w / 2, y + 40);
      ctx.font = '9px sans-serif';
      ctx.fillText(c.name.slice(0, 7), x + w / 2, y + 50);
    });
    // Pupuk + panen.
    ctx.textAlign = 'left';
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 13px sans-serif';
    ctx.fillText('🌱 Pupuk x' + world.fertilizer, 1000, 618);
    var totalHarvest = 0;
    TC.CROPS.forEach(function (c) { totalHarvest += world.harvest[c.id] || 0; });
    ctx.fillText('🧺 Panen: ' + totalHarvest + '  (B = Toko)', 1000, 642);
    ctx.fillStyle = '#cfe8b8';
    ctx.font = '12px sans-serif';
    ctx.fillText('H bantuan · Esc jeda · M suara', 1000, 664);
    var activeTool = TC.TOOLS.find(function (t) { return t.id === world.tool; });
    ctx.fillStyle = '#ffe14d';
    ctx.font = 'italic 12px sans-serif';
    ctx.fillText(activeTool.name + ': ' + activeTool.hint, 470, 700);
  }

  function drawToasts(ctx, world) {
    ctx.textAlign = 'center';
    world.toasts.forEach(function (t, i) {
      var a = t.t < 0.3 ? t.t / 0.3 : (t.t > t.life - 0.5 ? (t.life - t.t) / 0.5 : 1);
      ctx.globalAlpha = Math.max(0, Math.min(1, a));
      var y = 76 + i * 30;
      ctx.font = 'bold 15px sans-serif';
      var wdt = ctx.measureText(t.text).width + 28;
      ctx.fillStyle = t.kind === 'good' ? 'rgba(46,125,50,0.9)' : t.kind === 'bad' ? 'rgba(160,40,30,0.9)' : 'rgba(20,40,25,0.9)';
      R.rr(ctx, W / 2 - wdt / 2, y, wdt, 24, 12); ctx.fill();
      ctx.fillStyle = '#fff';
      ctx.fillText(t.text, W / 2, y + 13);
      ctx.globalAlpha = 1;
    });
  }

  function drawFloats(ctx, world) {
    ctx.textAlign = 'center';
    ctx.font = 'bold 16px sans-serif';
    world.floats.forEach(function (f) {
      ctx.globalAlpha = Math.max(0, 1 - f.t / f.life);
      ctx.fillStyle = f.color;
      ctx.fillText(f.text, f.x, f.y);
      ctx.globalAlpha = 1;
    });
  }

  // ---- toko ----
  function shopRects(world) {
    var rects = [];
    var px = 290, py = 90, pw = 700, ph = 540;
    rects.push({ x: px + pw - 44, y: py + 10, w: 34, h: 30, action: 'close' });
    TC.CROPS.forEach(function (c, i) {
      var y = py + 88 + i * 40;
      rects.push({ x: px + 430, y: y - 14, w: 110, h: 28, action: 'buy:' + c.id });
      rects.push({ x: px + 550, y: y - 14, w: 60, h: 28, action: 'sell:' + c.id });
    });
    rects.push({ x: px + 430, y: py + 88 + 8 * 40 + 6, w: 110, h: 28, action: 'buy:pupuk' });
    rects.push({ x: px + 180, y: py + ph - 58, w: 180, h: 40, action: 'sellAll' });
    rects.push({ x: px + 380, y: py + ph - 58, w: 140, h: 40, action: 'close' });
    return { panel: { x: px, y: py, w: pw, h: ph }, rects: rects };
  }

  function drawShop(ctx, world) {
    var s = shopRects(world);
    var px = s.panel.x, py = s.panel.y, pw = s.panel.w, ph = s.panel.h;
    ctx.fillStyle = 'rgba(0,0,0,0.55)';
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#fdf6e3';
    R.rr(ctx, px, py, pw, ph, 16); ctx.fill();
    ctx.strokeStyle = '#8a6d3b'; ctx.lineWidth = 3;
    R.rr(ctx, px, py, pw, ph, 16); ctx.stroke();
    ctx.fillStyle = '#5a3d00';
    ctx.font = 'bold 24px sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('🏪 Toko Kebun', px + 24, py + 34);
    ctx.fillStyle = '#b8860b';
    ctx.font = 'bold 18px sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText('🪙 ' + world.coins + ' koin', px + pw - 60, py + 34);
    ctx.fillStyle = '#c0392b';
    ctx.font = 'bold 16px sans-serif';
    ctx.fillText('✕', px + pw - 27, py + 29);
    ctx.textAlign = 'left';
    ctx.fillStyle = '#5a3d00';
    ctx.font = 'bold 15px sans-serif';
    ctx.fillText('Benih', px + 24, py + 66);
    ctx.fillText('Harga', px + 300, py + 66);
    ctx.fillText('Punya', px + 370, py + 66);
    ctx.fillText('Beli', px + 455, py + 66);
    ctx.fillText('Jual', px + 565, py + 66);
    TC.CROPS.forEach(function (c, i) {
      var y = py + 88 + i * 40;
      ctx.fillStyle = c.fruit;
      ctx.beginPath(); ctx.arc(px + 36, y - 4, 7, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#333';
      ctx.font = '15px sans-serif';
      ctx.fillText(c.name + '  (' + c.days + ' hari, jual ' + c.sell + ')', px + 52, y);
      ctx.fillText(c.seed + ' 🪙', px + 300, y);
      ctx.fillText(String(world.seeds[c.id] || 0), px + 370, y);
      ctx.fillStyle = world.coins >= c.seed ? '#2e7d32' : '#999';
      R.rr(ctx, px + 430, y - 14, 110, 28, 8); ctx.fill();
      ctx.fillStyle = '#fff';
      ctx.font = 'bold 13px sans-serif';
      ctx.fillText('Beli  •  x' + (world.harvest[c.id] || 0), px + 438, y + 5);
      ctx.fillStyle = (world.harvest[c.id] || 0) > 0 ? '#b8860b' : '#999';
      R.rr(ctx, px + 550, y - 14, 60, 28, 8); ctx.fill();
      ctx.fillStyle = '#fff';
      ctx.fillText('Jual', px + 566, y + 5);
    });
    var fy = py + 88 + 8 * 40 + 6;
    ctx.fillStyle = '#333';
    ctx.font = '15px sans-serif';
    ctx.fillText('🌱 Pupuk (tumbuh 40% lebih cepat)', px + 52, fy + 14);
    ctx.fillText(TC.FERTILIZER_PRICE + ' 🪙', px + 300, fy + 14);
    ctx.fillText(String(world.fertilizer), px + 370, fy + 14);
    ctx.fillStyle = world.coins >= TC.FERTILIZER_PRICE ? '#2e7d32' : '#999';
    R.rr(ctx, px + 430, fy, 110, 28, 8); ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 13px sans-serif';
    ctx.fillText('Beli pupuk', px + 438, fy + 19);
    ctx.fillStyle = '#b8860b';
    R.rr(ctx, px + 180, py + ph - 58, 180, 40, 10); ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 16px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('🧺 Jual Semua Panen', px + 270, py + ph - 33);
    ctx.fillStyle = '#5a3d00';
    R.rr(ctx, px + 380, py + ph - 58, 140, 40, 10); ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.fillText('Tutup (B)', px + 450, py + ph - 33);
    ctx.textAlign = 'left';
  }

  function drawHelp(ctx, world) {
    ctx.fillStyle = 'rgba(0,0,0,0.6)';
    ctx.fillRect(0, 0, W, H);
    var px = 340, py = 110, pw = 600, ph = 480;
    ctx.fillStyle = '#fdf6e3';
    R.rr(ctx, px, py, pw, ph, 16); ctx.fill();
    ctx.strokeStyle = '#8a6d3b'; ctx.lineWidth = 3;
    R.rr(ctx, px, py, pw, ph, 16); ctx.stroke();
    ctx.fillStyle = '#5a3d00';
    ctx.font = 'bold 24px sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('🌻 Taman Ceria — Cara Main', px + 28, py + 40);
    var lines = [
      'Gerak: WASD / tombol panah. Aksi: klik mouse pada bed.',
      '1 Cangkul — cangkul tanah, bersihkan gulma & usir hama.',
      '2 Benih — tanam benih (pilih benih di bar bawah / Q-E).',
      '3 Siram — tanaman hanya tumbuh saat tanah basah.',
      '4 Pupuk — tumbuh 40% lebih cepat.',
      '5 Panen — panen tanaman matang (berkilau).',
      'Tanah kering 3 hari berturut-turut membuat tanaman layu.',
      'Hujan menyiram semua bed. Badai bisa merusak tanaman.',
      'Melon hanya tumbuh di musim panas; labu di musim gugur.',
      'B Toko: beli benih & pupuk, jual panen.',
      'H Bantuan · Esc Jeda · M Suara on/off.',
      'Selesaikan misi harian untuk koin & skor ekstra!'
    ];
    ctx.fillStyle = '#333';
    ctx.font = '15px sans-serif';
    lines.forEach(function (l, i) { ctx.fillText(l, px + 28, py + 78 + i * 30); });
    ctx.fillStyle = '#5a3d00';
    ctx.font = 'bold 15px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('Klik di mana saja / tekan H untuk menutup', px + pw / 2, py + ph - 24);
    ctx.textAlign = 'left';
  }

  function drawPause(ctx, world) {
    ctx.fillStyle = 'rgba(0,0,0,0.55)';
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 44px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('⏸ JEDA', W / 2, H / 2 - 10);
    ctx.font = '18px sans-serif';
    ctx.fillText('Tekan Esc untuk lanjut', W / 2, H / 2 + 30);
    ctx.textAlign = 'left';
  }

  function drawStart(ctx, world) {
    ctx.fillStyle = 'rgba(0,0,0,0.45)';
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 56px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('🌻 Taman Ceria', W / 2, 300);
    ctx.font = '20px sans-serif';
    ctx.fillText('Berkebun, panen, dan jadi juragan kebun!', W / 2, 340);
    ctx.font = 'bold 22px sans-serif';
    ctx.fillStyle = '#ffd94d';
    ctx.fillText('Klik untuk mulai  ·  H untuk bantuan', W / 2, 400);
    ctx.textAlign = 'left';
  }

  // ---- hit areas (untuk klik) ----
  function toolbarHit(world, x, y) {
    if (y < 596 || y > 712) return null;
    for (var i = 0; i < TC.TOOLS.length; i++) {
      var tx = 20 + i * 86;
      if (x >= tx && x <= tx + 78 && y >= 606 && y <= 668) return { type: 'tool', id: TC.TOOLS[i].id };
    }
    for (var j = 0; j < TC.CROPS.length; j++) {
      var sx = 470 + j * 62;
      if (x >= sx && x <= sx + 56 && y >= 626 && y <= 678) return { type: 'seed', id: TC.CROPS[j].id };
    }
    return null;
  }
  function shopHit(world, x, y) {
    var s = shopRects(world);
    if (x < s.panel.x || x > s.panel.x + s.panel.w || y < s.panel.y || y > s.panel.y + s.panel.h) return { type: 'outside' };
    for (var i = 0; i < s.rects.length; i++) {
      var r = s.rects[i];
      if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) return { type: 'shop', action: r.action };
    }
    return { type: 'shop', action: null };
  }

  // ---- render utama ----
  function render(ctx, world) {
    R.drawSky(ctx, world);
    R.drawGrass(ctx, world);
    R.drawBirds(ctx, world);
    world.beds.forEach(function (b) { R.drawBed(ctx, world, b); });
    R.drawButterflies(ctx, world);
    drawGardener(ctx, world);
    drawParticles(ctx, world);
    drawWeather(ctx, world);
    drawTopBar(ctx, world);
    drawMissions(ctx, world);
    drawBottomBar(ctx, world);
    drawToasts(ctx, world);
    drawFloats(ctx, world);
    if (world.shopOpen) drawShop(ctx, world);
    if (world.helpOpen) drawHelp(ctx, world);
    if (world.paused) drawPause(ctx, world);
    if (!world.started) drawStart(ctx, world);
  }

  TC.render = {
    render: render, tick: tick, toolbarHit: toolbarHit, shopHit: shopHit,
    drawCrop: R.drawCrop, toolIcon: toolIcon
  };
  window.TC = TC;
})();
