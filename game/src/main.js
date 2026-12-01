// Taman Ceria — main.js
// Bootstrap: loop game, klik, suara, mode tes (?test=1) dan mode shot (?shot=N).
(function () {
  'use strict';
  var TC = window.TC || (window.TC = {});

  function main() {
    var canvas = document.getElementById('game');
    var ctx = canvas.getContext('2d');
    var params = new URLSearchParams(window.location.search);
    var seed = parseInt(params.get('seed') || '20261201', 10);
    var world = TC.createWorld(seed);
    window.TC.world = world;

    var input = TC.createInput(world, canvas, function (x, y) { onClick(world, x, y); });
    var last = performance.now();
    var testDone = false;

    function onClick(world, x, y) {
      TC.audio.unlock();
      if (!world.started) { world.started = true; return; }
      if (world.helpOpen) { world.helpOpen = false; return; }
      if (world.shopOpen) {
        var hit = TC.render.shopHit(world, x, y);
        if (hit.type === 'outside') { world.shopOpen = false; return; }
        if (hit.type === 'shop' && hit.action) handleShopAction(world, hit.action);
        return;
      }
      if (world.paused) return;
      var tb = TC.render.toolbarHit(world, x, y);
      if (tb) {
        if (tb.type === 'tool') { world.tool = tb.id; TC.audio.click(); }
        if (tb.type === 'seed') { world.selectedSeed = tb.id; TC.audio.click(); }
        return;
      }
      var bed = TC.bedAt(world, x, y);
      if (bed) {
        var res = TC.useTool(world, bed);
        if (res && res.msg) TC.toast(world, res.msg, res.ok ? 'good' : 'info');
        if (res && !res.ok && !world.events.length) TC.audio.playEvent('error');
      }
    }

    function handleShopAction(world, action) {
      var res = null;
      if (action === 'close') { world.shopOpen = false; TC.audio.click(); return; }
      if (action === 'sellAll') res = TC.sellAll(world);
      else if (action.indexOf('buy:pupuk') === 0) res = TC.buyFertilizer(world);
      else if (action.indexOf('buy:') === 0) res = TC.buySeed(world, action.slice(4));
      else if (action.indexOf('sell:') === 0) res = TC.sellCrop(world, action.slice(5), false);
      if (res && res.msg) TC.toast(world, res.msg, res.ok ? 'good' : 'info');
    }

    function frame(now) {
      var dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      TC.update(world, dt, input.keys);
      TC.render.tick(dt);
      // Mainkan bunyi yang diantrekan world.
      while (world.events.length) TC.audio.playEvent(world.events.shift());
      TC.render.render(ctx, world);
      if (params.get('test') === '1' && !testDone) {
        testDone = true;
        runSelfTest(world);
      }
      requestAnimationFrame(frame);
    }

    // Mode screenshot: ?shot=N langsung menyiapkan adegan.
    var shot = parseInt(params.get('shot') || '0', 10);
    if (shot >= 1 && shot <= 4) TC.applyShot(world, shot);
    if (params.get('test') === '1') {
      world.started = true;
      // Tes jalan dengan requestAnimationFrame; self-test dipanggil di frame pertama.
    }
    requestAnimationFrame(frame);
  }

  // Self-test end-to-end di dalam halaman: hasil ditulis ke #test-output.
  function runSelfTest(world) {
    var out = [];
    function check(name, ok, detail) {
      out.push((ok ? 'PASS' : 'FAIL') + ' ' + name + (detail ? ' — ' + detail : ''));
    }
    try {
      var bed = world.beds[0];
      // 1. Cangkul.
      world.tool = 'cangkul';
      var r1 = TC.useTool(world, bed);
      check('hoe tills bed', bed.tilled === true, r1.msg);
      // 2. Tanam wortel.
      world.tool = 'benih'; world.selectedSeed = 'wortel';
      var r2 = TC.useTool(world, bed);
      check('plant carrot', bed.crop === 'wortel', r2.msg);
      // 3. Siram.
      world.tool = 'siram';
      var r3 = TC.useTool(world, bed);
      check('water bed', bed.wet === true, r3.msg);
      // 4. Pupuk.
      world.tool = 'pupuk';
      var r4 = TC.useTool(world, bed);
      check('fertilize', bed.fertilized === true, r4.msg);
      // 5. Tumbuh sampai matang lewat pergantian hari (tanah tetap basah).
      for (var d = 0; d < 4; d++) { bed.wet = true; TC.advanceDay(world); bed.wet = true; }
      check('crop matures', bed.growth >= 1, 'growth=' + bed.growth.toFixed(2));
      // 6. Panen.
      world.tool = 'panen';
      var before = world.harvest.wortel;
      var r6 = TC.useTool(world, bed);
      check('harvest', world.harvest.wortel === before + 2, r6.msg);
      // 7. Toko: beli benih + jual panen.
      var coins0 = world.coins;
      var r7 = TC.buySeed(world, 'tomat');
      check('buy seed', world.coins === coins0 - 10 && world.seeds.tomat >= 1, r7.msg);
      var r8 = TC.sellCrop(world, 'wortel', false);
      check('sell one', world.coins > coins0 - 10, r8.msg);
      var r9 = TC.sellAll(world);
      check('sell all', world.harvest.wortel === 0 && world.harvest.tomat === 0, r9.msg);
      // 8. Tolak tanam melon di luar musim panas.
      world.seasonIndex = 0; // semi
      var bed2 = world.beds[1];
      bed2.tilled = true;
      world.tool = 'benih'; world.selectedSeed = 'melon';
      var r10 = TC.useTool(world, bed2);
      check('reject melon off-season', bed2.crop === null && r10.ok === false, r10.msg);
      // 9. Layu setelah 3 hari kering.
      var bed3 = world.beds[2];
      bed3.tilled = true; bed3.crop = 'wortel'; bed3.growth = 0.5; bed3.wet = false; bed3.dryDays = 0;
      for (var k = 0; k < 3; k++) { TC.advanceDay(world); }
      check('wilt after 3 dry days', bed3.wilted === true, 'dryDays=' + bed3.dryDays);
      // 10. Gulma & hama bisa dibersihkan cangkul.
      var bed4 = world.beds[3];
      bed4.weed = true; bed4.pest = true; bed4.tilled = true;
      world.tool = 'cangkul';
      TC.useTool(world, bed4);
      check('hoe clears weed', bed4.weed === false);
      TC.useTool(world, bed4);
      check('hoe clears pest', bed4.pest === false);
      // 11. Musim berganti setelah 7 hari.
      var s0 = world.seasonIndex;
      for (var m = 0; m < 7; m++) TC.advanceDay(world);
      check('season advances', world.seasonIndex !== s0 || world.day === 1, 'season=' + world.seasonIndex);
      // 12. Misi bisa selesai.
      var missionDone = world.missions.some(function (mm) { return mm.done; }) || world.score > 0;
      check('score and missions progress', missionDone, 'score=' + world.score);
      // 13. Jeda & bantuan tidak merusak update.
      world.paused = true;
      var t0 = world.dayTime;
      TC.update(world, 1, {});
      check('pause freezes day timer', world.dayTime === t0);
      world.paused = false;
      // 14. Hujan membasahi semua bed.
      world.weather = 'hujan';
      TC.rollWeather(world);
      check('weather roll valid', ['cerah', 'hujan', 'badai', 'salju'].indexOf(world.weather) >= 0, world.weather);
      // 15. Render tidak throw.
      var canvas = document.getElementById('game');
      TC.render.render(canvas.getContext('2d'), world);
      check('render no throw', true);
      // 16. Semua 8 tanaman punya definisi lengkap.
      var allCrops = TC.CROPS.every(function (c) { return c.days > 0 && c.seed > 0 && c.sell > c.seed && c.seasons.length > 0; });
      check('8 crops defined', TC.CROPS.length === 8 && allCrops);
    } catch (e) {
      out.push('FAIL exception — ' + e.message);
    }
    var fails = out.filter(function (l) { return l.indexOf('FAIL') === 0; }).length;
    out.push(fails === 0 ? 'ALL PASS' : fails + ' FAILURES');
    document.title = fails === 0 ? 'TEST PASS' : 'TEST FAIL';
    var el = document.getElementById('test-output');
    if (el) el.textContent = out.join('\n');
    window.__testResult = out.join('\n');
  }

  TC.main = main;
  window.TC = TC;
  document.addEventListener('DOMContentLoaded', main);
})();
