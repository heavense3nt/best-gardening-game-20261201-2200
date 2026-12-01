// Procedural WebAudio: every sound effect and the soft background music are
// synthesized here, so the game ships no audio files at all.

const MELODY = [523.25, 587.33, 659.25, 783.99, 880.0, 783.99, 659.25, 587.33];
const BASS = [130.81, 146.83, 164.81, 196.0];

export function createAudio() {
  let ctx = null;
  let muted = false;
  let musicTimer = null;
  let melodyStep = 0;
  let musicGain = null;

  try {
    muted = window.localStorage.getItem('taman-ceria.muted') === '1';
  } catch {
    muted = false;
  }

  function ensure() {
    if (ctx) return ctx;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
      musicGain = ctx.createGain();
      musicGain.gain.value = 0.05;
      musicGain.connect(ctx.destination);
    } catch {
      return null;
    }
    return ctx;
  }

  function tone(freq, dur, type, vol, when = 0, slideTo = 0) {
    if (muted) return;
    const audio = ensure();
    if (!audio) return;
    try {
      if (audio.state === 'suspended') void audio.resume();
      const start = audio.currentTime + when;
      const osc = audio.createOscillator();
      const gain = audio.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, start);
      if (slideTo > 0) osc.frequency.exponentialRampToValueAtTime(slideTo, start + dur);
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.exponentialRampToValueAtTime(vol, start + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + dur);
      osc.connect(gain);
      gain.connect(audio.destination);
      osc.start(start);
      osc.stop(start + dur + 0.05);
    } catch {
      // Audio is a garnish: never let it break the game.
    }
  }

  function noise(dur, vol, filterFreq) {
    if (muted) return;
    const audio = ensure();
    if (!audio) return;
    try {
      if (audio.state === 'suspended') void audio.resume();
      const length = Math.max(1, Math.floor(audio.sampleRate * dur));
      const buffer = audio.createBuffer(1, length, audio.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < length; i += 1) data[i] = (Math.random() * 2 - 1) * (1 - i / length);
      const source = audio.createBufferSource();
      source.buffer = buffer;
      const filter = audio.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = filterFreq;
      const gain = audio.createGain();
      gain.gain.value = vol;
      source.connect(filter);
      filter.connect(gain);
      gain.connect(audio.destination);
      source.start();
    } catch {
      // Ignore audio failures.
    }
  }

  function startMusic() {
    if (musicTimer !== null) return;
    musicTimer = window.setInterval(() => {
      if (muted || !ctx || ctx.state !== 'running') return;
      const note = MELODY[melodyStep % MELODY.length];
      const bass = BASS[Math.floor(melodyStep / 2) % BASS.length];
      playMusicNote(note, 0.5);
      if (melodyStep % 2 === 0) playMusicNote(bass, 0.9);
      melodyStep += 1;
    }, 520);
  }

  function playMusicNote(freq, dur) {
    try {
      const audio = ctx;
      if (!audio || !musicGain) return;
      const start = audio.currentTime;
      const osc = audio.createOscillator();
      const gain = audio.createGain();
      osc.type = 'sine';
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.exponentialRampToValueAtTime(0.35, start + 0.05);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + dur);
      osc.connect(gain);
      gain.connect(musicGain);
      osc.start(start);
      osc.stop(start + dur + 0.05);
    } catch {
      // Ignore.
    }
  }

  return {
    get muted() {
      return muted;
    },
    unlock() {
      ensure();
      startMusic();
    },
    toggleMute() {
      muted = !muted;
      try {
        window.localStorage.setItem('taman-ceria.muted', muted ? '1' : '0');
      } catch {
        // Storage may be unavailable.
      }
      return muted;
    },
    click() {
      tone(660, 0.07, 'triangle', 0.12);
    },
    plant() {
      tone(392, 0.12, 'sine', 0.2);
      tone(523.25, 0.16, 'sine', 0.16, 0.07);
    },
    water() {
      noise(0.35, 0.25, 1200);
      tone(880, 0.1, 'sine', 0.06, 0.05, 440);
    },
    harvest() {
      tone(523.25, 0.1, 'triangle', 0.2);
      tone(659.25, 0.1, 'triangle', 0.2, 0.08);
      tone(783.99, 0.18, 'triangle', 0.22, 0.16);
    },
    coin() {
      tone(988, 0.08, 'square', 0.08);
      tone(1319, 0.16, 'square', 0.08, 0.07);
    },
    error() {
      tone(160, 0.18, 'sawtooth', 0.1, 0, 110);
    },
    quest() {
      tone(523.25, 0.12, 'triangle', 0.2);
      tone(659.25, 0.12, 'triangle', 0.2, 0.1);
      tone(783.99, 0.12, 'triangle', 0.2, 0.2);
      tone(1046.5, 0.24, 'triangle', 0.22, 0.3);
    },
    hoe() {
      noise(0.12, 0.2, 500);
      tone(220, 0.08, 'triangle', 0.12);
    },
    rain() {
      noise(0.5, 0.08, 2000);
    },
    dayEnd() {
      tone(392, 0.2, 'sine', 0.15);
      tone(523.25, 0.3, 'sine', 0.15, 0.15);
    },
  };
}
