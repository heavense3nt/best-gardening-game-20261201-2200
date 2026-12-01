// Taman Ceria — input.js
// Keyboard + mouse: gerak WASD/panah, alat 1-5, toko (B), bantuan (H), jeda (Esc), mute (M).
(function () {
  'use strict';
  var TC = window.TC || (window.TC = {});

  function createInput(world, canvas, onAction) {
    var keys = { up: false, down: false, left: false, right: false };
    var mouse = { x: 0, y: 0, down: false };

    function canvasPos(e) {
      var rect = canvas.getBoundingClientRect();
      return {
        x: (e.clientX - rect.left) * (TC.CANVAS_W / rect.width),
        y: (e.clientY - rect.top) * (TC.CANVAS_H / rect.height)
      };
    }

    function keyName(e) {
      var k = e.key.toLowerCase();
      if (k === 'arrowup' || k === 'w') return 'up';
      if (k === 'arrowdown' || k === 's') return 'down';
      if (k === 'arrowleft' || k === 'a') return 'left';
      if (k === 'arrowright' || k === 'd') return 'right';
      return k;
    }

    window.addEventListener('keydown', function (e) {
      var k = keyName(e);
      if (k === 'up' || k === 'down' || k === 'left' || k === 'right') {
        keys[k] = true;
        e.preventDefault();
      }
      if (e.repeat) return;
      if (k >= '1' && k <= '5') {
        world.tool = TC.TOOLS[parseInt(k, 10) - 1].id;
        TC.audio.click();
      } else if (k === 'b') {
        world.shopOpen = !world.shopOpen;
        world.helpOpen = false;
        TC.audio.click();
      } else if (k === 'h') {
        world.helpOpen = !world.helpOpen;
        world.shopOpen = false;
        TC.audio.click();
      } else if (k === 'escape') {
        world.paused = !world.paused;
        world.shopOpen = false;
        world.helpOpen = false;
        TC.audio.click();
      } else if (k === 'm') {
        world.muted = !world.muted;
        TC.audio.setMuted(world.muted);
      } else if (k === 'q') {
        cycleSeed(world, -1);
      } else if (k === 'e') {
        cycleSeed(world, 1);
      }
    });
    window.addEventListener('keyup', function (e) {
      var k = keyName(e);
      if (k === 'up' || k === 'down' || k === 'left' || k === 'right') keys[k] = false;
    });

    canvas.addEventListener('mousemove', function (e) {
      var p = canvasPos(e);
      mouse.x = p.x; mouse.y = p.y;
    });
    canvas.addEventListener('mousedown', function (e) {
      var p = canvasPos(e);
      mouse.x = p.x; mouse.y = p.y; mouse.down = true;
      onAction(p.x, p.y);
    });
    canvas.addEventListener('mouseup', function () { mouse.down = false; });
    canvas.addEventListener('contextmenu', function (e) { e.preventDefault(); });

    return { keys: keys, mouse: mouse };
  }

  function cycleSeed(world, dir) {
    var idx = TC.CROPS.findIndex(function (c) { return c.id === world.selectedSeed; });
    idx = (idx + dir + TC.CROPS.length) % TC.CROPS.length;
    world.selectedSeed = TC.CROPS[idx].id;
    TC.audio.click();
  }

  TC.createInput = createInput;
  TC.cycleSeed = cycleSeed;
  window.TC = TC;
})();
