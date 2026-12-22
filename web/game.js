// Stand-in game: tap the discs. It proves the shell works and is replaced by the chosen game.
// It calls the shell's sound.play. The shell needs exactly these members. Sizes and positions are in CSS pixels.
globalThis.Game = (() => {
  let rnd, points, target, w = 1, h = 1, auto, wait;
  const place = () => { target = { x: .15 + rnd() * .7, y: .25 + rnd() * .55 }; wait = .9; };
  const radius = () => Math.max(34, Math.min(w, h) * .07);
  const hit = () => { points += 100; sound.play('hit'); place(); };
  return {
    title: 'Booth Game', start_hint: 'Touch the screen to start', seconds: 60,
    start(seed, demo) { rnd = seeded(seed); points = 0; auto = demo; place(); },
    step(dt) { if (auto && (wait -= dt) <= 0) hit(); },
    pointer(type, x, y) { if (type === 'down' && Math.hypot(x - target.x * w, y - target.y * h) < radius() * 1.2) hit(); },
    draw(ctx, cw, ch) {
      w = cw; h = ch; ctx.fillStyle = '#12302b'; ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = '#ffb43a'; ctx.beginPath(); ctx.arc(target.x * w, target.y * h, radius(), 0, 7); ctx.fill();
    },
    score: () => points, over: () => false,
  };
})();
