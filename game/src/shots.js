// shots.js — deterministic screenshot states (?shot=cover|map|reward|boss)
// plus normal boot from ?seed=. Cover stages a mid-run fight showing deck,
// hand, energy, intents and the road-to-boss strip all at once.
window.BE = window.BE || {};
(function () {
  const q = new URLSearchParams(location.search);
  const seed = Number(q.get('seed')) || 7;
  const shot = q.get('shot');
  if (!shot) { BE.boot(seed); return; }
  const run = BE.newRun(seed);
  BE.run = run;
  // a believable mid-run: some damage taken, gold, relics, a grown deck
  run.hp = 54; run.gold = 137;
  run.deck = BE.STARTER_DECK.concat(['twin','venom','wall','aegis','crack','surge']);
  run.relics = ['compass', 'ember', 'shell'];
  run.map.nodes.filter(n => n.row < 2).forEach(n => n.done = true);
  run.nodeId = run.map.nodes.find(n => n.row === 1).id;
  if (shot === 'map') {
    run.screen = 'map';
  } else if (shot === 'reward') {
    run.reward = {gold: 45, cards: ['riptide', 'venomsea', 'tidepool'], relic: 'lantern'};
    run.screen = 'reward';
  } else if (shot === 'boss') {
    run.hp = 61; run.relics = ['compass','ember','shell','lantern','heart'];
    run.map.nodes.filter(n => n.row < 5).forEach(n => n.done = true);
    run.nodeId = run.map.nodes.find(n => n.row === 4).id;
    BE.startCombat(run, 'boss');
    run.combat.hand = ['riptide','wall','twin','venom','chart'];
    run.combat.block = 11;
    run.screen = 'combat';
  } else { // cover: three foes, readable intents, a plan in hand
    BE.startCombat(run, 'fight');
    const c = run.combat;
    c.foes = ['crab','squid','jelly'].map((id, i) => {
      const base = BE.enemyById(id);
      return {uid: i, base, hp: [24, 38, 26][i], maxHp: [32, 44, 30][i], block: i === 0 ? 6 : 0,
              poison: i === 1 ? 4 : 0, vuln: i === 1 ? 2 : 0, weak: 0, str: 0,
              intent: base.moves[i === 1 ? 2 : 0], flash: 0};
    });
    c.hand = ['wall','riptide','twin','venom','spark'];
    c.drawPile = run.deck.slice(0, 8); c.discard = run.deck.slice(8, 11);
    c.energy = 3; c.block = 5; c.turn = 3; c.banner = 'YOUR TURN 3 — SQUID SLAMS FOR 12!';
    run.screen = 'combat';
  }
  BE.render();
})();
