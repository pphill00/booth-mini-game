// Booth shell: attract screen, timed round, initials, top ten, and the return to the attract screen.
const $ = id => document.getElementById(id);
const IDLE = 20, HOLD = 5;               // seconds
let store; try { store = localStorage; } catch { /* storage blocked: scores last until reload */ }
const scores = Scores(store);
const sound = Sound(store, globalThis.AudioContext);
const canvas = $('c'), ctx = canvas.getContext('2d');
let mode, left, age, idle, rank, held = null, mine = 0, name = [0, 0, 0];

function show(next) {
  mode = next; age = idle = 0; held = null; sound.demo = mode === 'attract';
  $('attract').hidden = mode !== 'attract'; $('result').hidden = mode !== 'result'; $('hud').hidden = mode !== 'play';
  if (mode !== 'result') { left = Game.seconds; Game.start(Date.now() | 0, mode === 'attract'); }
  if (mode === 'attract') { $('hint').textContent = Game.start_hint; list(); }
}
function list() {
  $('top').replaceChildren(...scores.list().map((e, i) => {
    const li = document.createElement('li'), a = document.createElement('span'), b = document.createElement('span');
    a.textContent = `${i + 1}. ${e.name}`; b.textContent = e.score; li.append(a, b);
    if (i + 1 === mine) li.className = 'mine';
    return li;
  }));
}
function finish() {
  const s = Game.score(); show('result'); rank = scores.rank(s); name = [0, 0, 0]; letters();
  sound.play(rank ? 'win' : 'end');
  $('final').textContent = `Your score: ${s}`;
  $('place').textContent = rank ? `You are number ${rank}. Enter your initials.` : 'Not in the top ten this time.';
  $('letters').hidden = !rank; $('save').textContent = rank ? 'Save score' : 'Show top ten'; $('result').inert = true;
}
const letter = n => String.fromCharCode(65 + n);
const letters = () => document.querySelectorAll('#letters output').forEach((o, i) => o.textContent = letter(name[i]));
function save(typed) {
  if (rank) scores.add(typed ? name.map(letter).join('') : '', Game.score());
  mine = rank; show('attract');
}
function step(dt) {
  if (held !== null) {
    held += dt; $('hint').textContent = `Keep holding to clear the scores: ${Math.max(0, Math.ceil(HOLD - held))}`;
    if (held >= HOLD) { scores.clear(); mine = 0; held = null; list(); $('hint').textContent = 'Scores cleared'; }
    return;
  }
  if (mode === 'result') {
    // The last taps of the round must not press a button on this screen.
    if ((age += dt) > .8 && $('result').inert) { $('result').inert = false; $('save').focus(); }
    if ((idle += dt) >= IDLE) save(false);
    return;
  }
  const before = Math.ceil(left); Game.step(dt); left -= dt;
  if (mode === 'attract') { if (left <= 0 || Game.over()) show('attract'); return; }
  $('score').textContent = Game.score(); $('time').textContent = Math.max(0, Math.ceil(left));
  if (left <= 0 || Game.over()) finish();
  else if ((idle += dt) >= IDLE) { mine = 0; show('attract'); }
  else if (Math.ceil(left) < before && left <= 5) sound.play('tick');
}
function draw() {
  const r = Math.min(devicePixelRatio || 1, 2), w = innerWidth, h = innerHeight;
  if (canvas.width !== Math.round(w * r) || canvas.height !== Math.round(h * r)) { canvas.width = Math.round(w * r); canvas.height = Math.round(h * r); }
  ctx.setTransform(r, 0, 0, r, 0, 0); Game.draw(ctx, w, h);
}

for (let i = 0; i < 3; i++) {
  const box = document.createElement('div'), out = document.createElement('output');
  const key = (text, by, word) => {
    const b = document.createElement('button'); b.type = 'button'; b.textContent = text;
    b.setAttribute('aria-label', `${word} letter ${i + 1}`);
    b.onclick = () => { name[i] = (name[i] + by + 26) % 26; letters(); }; return b;
  };
  box.append(key('+', 1, 'Next'), out, key('−', -1, 'Previous')); $('letters').append(box);
}
$('title').textContent = document.title = Game.title;
$('save').onclick = () => save(true);
const begin = () => { mine = 0; show('play'); sound.play('start'); };
const label = () => { $('sound').textContent = sound.muted() ? 'Sound off' : 'Sound on'; };
// A press on this button must not start a round. After a touch it gives up focus, so Enter still starts one.
$('sound').onclick = e => { sound.toggle(); label(); if (e.detail) e.currentTarget.blur(); };
for (const t of ['pointerdown', 'keydown']) $('sound').addEventListener(t, e => e.stopPropagation());
label();
for (const t of ['pointerdown', 'pointerup', 'keydown']) addEventListener(t, () => sound.unlock(), true);
$('title').addEventListener('pointerdown', e => { e.stopPropagation(); held = 0; });
addEventListener('pointerdown', () => { idle = 0; }, true);
addEventListener('pointerdown', e => {
  if (!e.isPrimary) return;
  if (mode === 'attract') begin(); else if (mode === 'play') Game.pointer('down', e.clientX, e.clientY);
});
addEventListener('pointermove', e => { if (mode === 'play' && e.isPrimary) { idle = 0; Game.pointer('move', e.clientX, e.clientY); } });
for (const t of ['pointerup', 'pointercancel']) addEventListener(t, e => {
  // A short press on the title starts a round like any other touch.
  if (held !== null) { const tap = held < 1 && t === 'pointerup'; held = null; $('hint').textContent = Game.start_hint; if (tap) begin(); return; }
  if (mode === 'play' && e.isPrimary) Game.pointer('up', e.clientX, e.clientY);
});
addEventListener('keydown', e => {
  idle = 0;
  if (mode === 'attract' && !e.repeat && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); begin(); }
});
addEventListener('contextmenu', e => e.preventDefault());

show('attract');
let last = performance.now();
requestAnimationFrame(function loop(now) {
  step(Math.min(.1, Math.max(0, now - last) / 1000)); last = now; draw(); requestAnimationFrame(loop);
});
