// Top-ten list and seeded random numbers. No page access here, so test.mjs can load it.
(function (root) {
  const SIZE = 10, KEY = 'booth-scores';
  const clean = e => e && typeof e.name === 'string' && /^[A-Z]{1,3}$|^---$/.test(e.name) &&
    Number.isSafeInteger(e.score) && e.score > 0;
  // Ties keep the earlier player on top, because sort is stable.
  const tidy = list => (Array.isArray(list) ? list : []).filter(clean)
    .map(({ name, score }) => ({ name, score })).sort((a, b) => b.score - a.score).slice(0, SIZE);
  function Scores(store) {
    let list = [];
    try { list = tidy(JSON.parse(store.getItem(KEY))); } catch { /* blocked or broken storage: start empty */ }
    const save = () => { try { store.setItem(KEY, JSON.stringify(list)); } catch { /* scores last until reload */ } };
    return {
      list: () => list.map(e => ({ ...e })),
      // 1 to 10, or 0 when the score does not reach the list.
      rank(score) { const r = 1 + list.filter(e => e.score >= score).length; return score > 0 && r <= SIZE ? r : 0; },
      add(name, score) { list = tidy([...list, { name: name || '---', score }]); save(); },
      clear() { list = []; save(); },
    };
  }
  // Place of the one entry that is in `after` and not in `before`, or -1.
  const added = (before, after) => after.findIndex((e, i) => !before[i] || before[i].name !== e.name || before[i].score !== e.score);
  // mulberry32: the same seed always gives the same round.
  function seeded(a) {
    return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  }
  root.Scores = Scores; root.added = added; root.seeded = seeded;
})(globalThis);
