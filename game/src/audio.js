// Taman Ceria — audio.js
// Semua suara prosedural WebAudio: efek tanam/siram/panen/koin + musik latar lembut.
// Tanpa file audio apa pun.
(function () {
  'use strict';
  var TC = window.TC || (window.TC = {});

  var ctx = null;
  var master = null;
  var musicGain = null;
  var muted = false;
  var musicTimer = null;
  var melodyStep = 0;

  // Melodi lembut (C mayor pentatonik), dimainkan pelan sebagai musik latar.
  var MELODY = [523, 587, 659, 784, 880, 784, 659, 587, 523, 0, 659, 784, 880, 1047, 880, 784, 659, 587, 0, 0];
  var BASS = [131, 175, 196, 262, 196, 175, 131, 0];

  function ensureCtx() {
    if (ctx) return true;
    try {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return false;
      ctx = new AC();
      master = ctx.createGain();
      master.gain.value = 0.5;
      master.connect(ctx.destination);
      musicGain = ctx.createGain();
      musicGain.gain.value = 0.12;
      musicGain.connect(master);
      return true;
    } catch (e) { return false; }
  }

  function tone(freq, dur, type, vol, when, slideTo) {
    if (!ctx || muted) return;
    var t0 = ctx.currentTime + (when || 0);
    var osc = ctx.createOscillator();
    var g = ctx.createGain();
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(vol || 0.2, t0 + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(g);
    g.connect(master);
    osc.start(t0);
    osc.stop(t0 + dur + 0.05);
  }

  function noiseBurst(dur, vol, freq) {
    if (!ctx || muted) return;
    var t0 = ctx.currentTime;
    var len = Math.floor(ctx.sampleRate * dur);
    var buf = ctx.createBuffer(1, len, ctx.sampleRate);
    var data = buf.getChannelData(0);
    for (var i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    var src = ctx.createBufferSource();
    src.buffer = buf;
    var filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = freq || 1200;
    var g = ctx.createGain();
    g.gain.value = vol || 0.15;
    src.connect(filter);
    filter.connect(g);
    g.connect(master);
    src.start(t0);
  }

  var audio = {
    unlock: function () {
      if (ensureCtx() && ctx.state === 'suspended') ctx.resume();
      this.startMusic();
    },
    setMuted: function (m) {
      muted = m;
      if (master) master.gain.value = m ? 0 : 0.5;
    },
    isMuted: function () { return muted; },
    click: function () { ensureCtx(); tone(660, 0.07, 'triangle', 0.12); },
    hoe: function () { ensureCtx(); noiseBurst(0.12, 0.2, 900); tone(180, 0.1, 'triangle', 0.15, 0, 90); },
    plant: function () { ensureCtx(); tone(392, 0.12, 'sine', 0.2); tone(523, 0.16, 'sine', 0.18, 0.07); },
    water: function () { ensureCtx(); noiseBurst(0.35, 0.12, 2400); tone(880, 0.3, 'sine', 0.05, 0, 440); },
    fertilize: function () { ensureCtx(); tone(330, 0.1, 'triangle', 0.18); tone(440, 0.14, 'triangle', 0.18, 0.08); },
    harvest: function () { ensureCtx(); tone(523, 0.1, 'triangle', 0.2); tone(659, 0.1, 'triangle', 0.2, 0.08); tone(784, 0.18, 'triangle', 0.22, 0.16); },
    coin: function () { ensureCtx(); tone(988, 0.09, 'sine', 0.2); tone(1319, 0.16, 'sine', 0.2, 0.07); },
    mission: function () { ensureCtx(); tone(523, 0.12, 'triangle', 0.2); tone(659, 0.12, 'triangle', 0.2, 0.1); tone(784, 0.12, 'triangle', 0.2, 0.2); tone(1047, 0.25, 'triangle', 0.22, 0.3); },
    error: function () { ensureCtx(); tone(220, 0.16, 'square', 0.08, 0, 160); },
    startMusic: function () {
      if (!ensureCtx() || musicTimer) return;
      musicTimer = setInterval(function () {
        if (muted || !ctx) return;
        var note = MELODY[melodyStep % MELODY.length];
        if (note) tone(note, 0.55, 'sine', 0.5, 0);
        if (melodyStep % 4 === 0) {
          var bass = BASS[(melodyStep / 4 | 0) % BASS.length];
          if (bass) {
            var t0 = ctx.currentTime;
            var osc = ctx.createOscillator();
            var g = ctx.createGain();
            osc.type = 'triangle';
            osc.frequency.value = bass;
            g.gain.setValueAtTime(0.0001, t0);
            g.gain.exponentialRampToValueAtTime(0.35, t0 + 0.05);
            g.gain.exponentialRampToValueAtTime(0.0001, t0 + 1.6);
            osc.connect(g); g.connect(musicGain);
            osc.start(t0); osc.stop(t0 + 1.7);
          }
        }
        melodyStep++;
      }, 420);
    },
    playEvent: function (name) {
      if (this[name]) this[name]();
    }
  };

  TC.audio = audio;
  window.TC = TC;
})();
