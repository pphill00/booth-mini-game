// node test.mjs
import assert from 'node:assert';
import './web/scores.js';
import './web/sound.js';
const { Scores, Sound, seeded, added } = globalThis;
const store = (v = null) => ({ v, getItem() { return this.v; }, setItem(k, x) { this.v = x; } });

let s = store(), b = Scores(s);
assert.equal(b.rank(0), 0); assert.equal(b.rank(1), 1);
for (let i = 1; i <= 12; i++) b.add('AAA', i * 10);
assert.deepEqual(b.list().map(e => e.score), [120, 110, 100, 90, 80, 70, 60, 50, 40, 30]);
assert.equal(b.rank(30), 0, 'a tie with tenth place does not enter');
assert.equal(b.rank(31), 10); assert.equal(b.rank(120), 2, 'the earlier player keeps the place');
b.add('BBB', 120); assert.deepEqual(b.list().slice(0, 2).map(e => e.name), ['AAA', 'BBB']);
b.add('', 500); assert.equal(b.list()[0].name, '---');
assert.deepEqual(Scores(s).list(), b.list(), 'scores survive a reload');
b.clear(); assert.deepEqual(Scores(s).list(), []);

for (const bad of ['{', 'null', '{"a":1}', '[1,null,{"name":"<b>","score":5},{"name":"AAA","score":"9"}]'])
  assert.deepEqual(Scores(store(bad)).list(), [], bad);
b = Scores(undefined); b.add('AAA', 5); assert.equal(b.list().length, 1, 'works with storage blocked');

const before = [{ name: 'AAA', score: 9 }, { name: 'BBB', score: 5 }], ccc = score => ({ name: 'CCC', score });
assert.equal(added(before, [before[0], ccc(7), before[1]]), 1);
assert.equal(added(before, [...before, ccc(2)]), 2);
assert.equal(added(before, []), -1, 'a cleared list has no new entry');

let notes = 0;
const node = { connect: x => x, start() { notes++; }, stop() {}, frequency: {}, gain: { setValueAtTime() {}, linearRampToValueAtTime() {} } };
class Audio { state = 'running'; currentTime = 0; createOscillator() { return node; } createGain() { return node; } }
s = store(); let a = Sound(s, Audio);
a.play('hit'); assert.equal(notes, 0, 'no sound before the first touch');
a.unlock(); a.play('hit'); assert.equal(notes, 1);
a.demo = true; a.play('hit'); assert.equal(notes, 1, 'the demo is silent'); a.demo = false;
a.toggle(); a.play('win'); assert.equal(notes, 1, 'muted');
a = Sound(s, Audio); a.unlock(); assert.ok(a.muted(), 'mute survives a reload');
a.toggle(); a.play('hit'); assert.equal(notes, 2);
a = Sound(undefined, undefined); a.unlock(); a.toggle(); a.toggle(); a.play('hit');  // no storage, no sound device

const run = n => { const r = seeded(n); return [r(), r(), r()]; };
assert.deepEqual(run(7), run(7)); assert.notDeepEqual(run(7), run(8));
assert.ok(run(-3).every(x => x >= 0 && x < 1));
console.log('PASS');
