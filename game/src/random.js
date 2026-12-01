// Taman Ceria — random.js
// RNG deterministik (mulberry32) + helper acak untuk dunia game.
(function () {
  'use strict';
  var TC = window.TC || (window.TC = {});

  // mulberry32: PRNG kecil, cepat, dan bisa di-seed.
  function mulberry32(seed) {
    var a = seed >>> 0;
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function Random(seed) {
    this.next = mulberry32(seed == null ? (Date.now() % 2147483647) : seed);
  }
  Random.prototype.float = function (min, max) {
    if (max === undefined) { max = min; min = 0; }
    return min + this.next() * (max - min);
  };
  Random.prototype.int = function (min, max) {
    return Math.floor(this.float(min, max + 1));
  };
  Random.prototype.pick = function (arr) {
    return arr[Math.floor(this.next() * arr.length)];
  };
  Random.prototype.chance = function (p) {
    return this.next() < p;
  };
  // Pilih kunci berbobot dari {kunci: bobot}.
  Random.prototype.weighted = function (weights) {
    var total = 0, k;
    for (k in weights) total += weights[k];
    var r = this.next() * total;
    for (k in weights) { r -= weights[k]; if (r <= 0) return k; }
    return k;
  };

  TC.Random = Random;
  window.TC = TC;
})();
