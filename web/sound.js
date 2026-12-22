// Short tones made in the browser, so there are no sound files. No page access here, so test.mjs can load it.
(function (root) {
  const KEY = 'booth-muted';
  // Each note is [pitch in Hz, start, length], in seconds.
  const NOTES = {
    start: [[392, 0, .12], [587, .1, .22]],
    hit: [[784, 0, .09]],
    tick: [[494, 0, .07]],
    end: [[440, 0, .18], [330, .16, .3]],
    win: [[523, 0, .14], [659, .12, .14], [784, .24, .14], [1047, .36, .4]],
  };
  function Sound(store, Audio) {
    let muted = false, ctx;
    try { muted = store.getItem(KEY) === '1'; } catch { /* storage blocked: sound starts on */ }
    return {
      demo: false,                       // the shell sets this while the demo plays, which stays silent
      muted: () => muted,
      toggle() { muted = !muted; try { store.setItem(KEY, muted ? '1' : '0'); } catch { /* lasts until reload */ } },
      // Browsers allow sound only after a touch or a key press, so the shell calls this from both.
      unlock() { try { ctx ||= new Audio(); if (ctx.state !== 'running') ctx.resume()?.catch(() => {}); } catch { /* no sound device: play silently */ } },
      play(name) {
        if (muted || this.demo || !ctx) return;
        for (const [pitch, from, length] of NOTES[name]) {
          const o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime + from;
          o.type = 'triangle'; o.frequency.value = pitch;
          g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.25, t + .01); g.gain.linearRampToValueAtTime(0, t + length);
          o.connect(g).connect(ctx.destination); o.start(t); o.stop(t + length);
        }
      },
    };
  }
  root.Sound = Sound;
})(globalThis);
