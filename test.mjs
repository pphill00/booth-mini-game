// node test.mjs
import assert from 'node:assert';
import './web/scores.js';
const { Scores, seeded } = globalThis;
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

const run = n => { const r = seeded(n); return [r(), r(), r()]; };
assert.deepEqual(run(7), run(7)); assert.notDeepEqual(run(7), run(8));
assert.ok(run(-3).every(x => x >= 0 && x < 1));
console.log('PASS');
