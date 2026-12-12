// audio.js — tiny WebAudio blips, no assets. Silent until first interaction.
window.BE_AUDIO = (function () {
  let ctx = null;
  function tone(freq, dur, type, gain) {
    try {
      ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.type = type; o.frequency.value = freq;
      g.gain.setValueAtTime(gain, ctx.currentTime);
      g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + dur);
      o.connect(g).connect(ctx.destination); o.start(); o.stop(ctx.currentTime + dur);
    } catch (e) { /* audio is optional */ }
  }
  return {
    play(kind) {
      if (kind === 'hit') { tone(160, 0.12, 'square', 0.08); tone(90, 0.18, 'sawtooth', 0.05); }
      else if (kind === 'card') tone(520, 0.08, 'sine', 0.05);
      else if (kind === 'coin') { tone(880, 0.09, 'sine', 0.06); setTimeout(() => tone(1320, 0.12, 'sine', 0.06), 70); }
      else if (kind === 'win') [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => tone(f, 0.22, 'triangle', 0.07), i * 110));
    },
  };
})();
