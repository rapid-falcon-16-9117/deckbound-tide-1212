// run-state.js — seeded RNG + the whole run: HP, gold, deck, relics, map pos.
window.BE = window.BE || {};
BE.mulberry = function (seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};
BE.newRun = function (seed) {
  const rng = BE.mulberry(seed);
  return {
    seed, rng, screen: 'map', hp: 80, maxHp: 80, gold: 99,
    deck: BE.STARTER_DECK.slice(), relics: [], floor: 0,
    map: BE.genMap(rng), nodeId: null, combat: null, reward: null,
    log: [], kills: 0, msg: '',
  };
};
BE.shuffle = function (rng, arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};
BE.pick = (rng, arr) => arr[Math.floor(rng() * arr.length)];
BE.hasRelic = (run, id) => run.relics.includes(id);
BE.gainRelic = function (run, id) {
  if (!id || BE.hasRelic(run, id)) return;
  run.relics.push(id);
  if (id === 'anchor') { run.maxHp += 10; run.hp += 10; }
};
BE.randomRelic = function (run) {
  const left = BE.RELICS.filter(r => !BE.hasRelic(run, r.id));
  return left.length ? BE.pick(run.rng, left).id : null;
};
