// input.js — owns the live run, screen dispatch, clicks and keys (1-5, E).
window.BE = window.BE || {};
BE.run = null;
BE.render = function () {
  const run = BE.run, stage = document.getElementById('stage');
  const screens = {
    map: () => BE.renderMap(run), combat: () => BE.renderCombat(run),
    reward: () => BE.renderReward(run), rest: () => BE.renderRest(run),
    shop: () => BE.renderShop(run), event: () => BE.renderEvent(run),
    victory: () => BE.renderEnd(run, true), gameover: () => BE.renderEnd(run, false),
  };
  stage.innerHTML = (screens[run.screen] || screens.map)();
  BE.bind(run);
};
BE.afterAction = function () {
  BE.render();
  // re-render once floaters/hit-flash expire so the board settles clean
  setTimeout(() => { if (BE.run.screen === 'combat') BE.render(); }, 1200);
};
BE.enterNode = function (run, node) {
  run.nodeId = node.id; node.done = true; run.floor = node.row; run.msg = '';
  if (node.type === 'fight' || node.type === 'elite' || node.type === 'boss') {
    BE.startCombat(run, node.type); run.screen = 'combat';
  } else if (node.type === 'rest') run.screen = 'rest';
  else if (node.type === 'event') run.screen = 'event';
  else if (node.type === 'shop') {
    run.shop = {
      cards: BE.shuffle(run.rng, BE.REWARD_POOL).slice(0, 3)
        .map(id => ({id, price: BE.cardById(id).rarity === 'rare' ? 130 : BE.cardById(id).rarity === 'uncommon' ? 85 : 55, sold: false})),
      relic: BE.randomRelic(run), relicSold: false, removed: false,
    };
    run.screen = 'shop';
  }
};
BE.bind = function (run) {
  const on = (sel, fn) => document.querySelectorAll(sel).forEach(el => el.addEventListener('click', () => fn(el)));
  on('[data-node]', el => {
    const id = Number(el.dataset.node);
    if (BE.reachable(run).includes(id)) { BE.enterNode(run, run.map.nodes[id]); BE.afterAction(); }
  });
  on('[data-hand]', el => { if (BE.playCard(run, Number(el.dataset.hand))) BE.afterAction(); });
  on('[data-foe]', el => {
    // clicking a foe plays the first affordable attack at it
    const c = run.combat;
    const idx = c.hand.findIndex(id => { const card = BE.cardById(id); return card.type === 'Attack' && card.cost <= c.energy; });
    if (idx >= 0 && BE.playCard(run, idx, Number(el.dataset.foe))) BE.afterAction();
  });
  const click = (id, fn) => { const el = document.getElementById(id); if (el) el.addEventListener('click', fn); };
  click('endturn', () => { BE.endTurn(run); BE.afterAction(); });
  on('[data-reward]', el => {
    run.deck.push(run.reward.cards[Number(el.dataset.reward)]);
    if (run.reward.relic) BE.gainRelic(run, run.reward.relic);
    run.reward = null; run.screen = 'map'; BE_AUDIO.play('coin'); BE.render();
  });
  click('skip-reward', () => {
    if (run.reward.relic) BE.gainRelic(run, run.reward.relic);
    run.reward = null; run.screen = 'map'; BE.render();
  });
  click('rest-heal', () => { run.hp = Math.min(run.maxHp, run.hp + Math.round(run.maxHp * 0.3)); run.screen = 'map'; BE.render(); });
  click('rest-smith', () => {
    const idxs = run.deck.map((id, i) => id.endsWith('+') ? -1 : i).filter(i => i >= 0);
    if (idxs.length) {
      const i = BE.pick(run.rng, idxs);
      run.msg = '🔨 Upgraded ' + BE.cardById(run.deck[i]).name + ' → ' + BE.cardById(run.deck[i] + '+').name + '!';
      run.deck[i] += '+';
    }
    run.screen = 'map'; BE.render();
  });
  on('[data-buy]', el => {
    const it = run.shop.cards[Number(el.dataset.buy)];
    if (!it.sold && run.gold >= it.price) { run.gold -= it.price; it.sold = true; run.deck.push(it.id); BE_AUDIO.play('coin'); }
    else run.msg = 'Not enough gold.';
    BE.render();
  });
  click('buy-relic', () => {
    if (run.gold >= 150) { run.gold -= 150; BE.gainRelic(run, run.shop.relic); run.shop.relicSold = true; BE_AUDIO.play('coin'); }
    else run.msg = 'Not enough gold for the relic.';
    BE.render();
  });
  click('shop-remove', () => {
    const i = run.deck.findIndex(id => id === 'strike' || id === 'guard');
    if (run.gold >= 75 && i >= 0 && !run.shop.removed) {
      run.gold -= 75; run.shop.removed = true;
      run.msg = 'Removed ' + BE.cardById(run.deck[i]).name + ' from your deck.';
      run.deck.splice(i, 1);
    } else run.msg = 'Cannot remove (need 75 gold and a starter card).';
    BE.render();
  });
  click('leave-shop', () => { run.screen = 'map'; BE.render(); });
  click('event-ring', () => {
    if (run.rng() < 0.5) { const r = BE.randomRelic(run); BE.gainRelic(run, r); run.msg = r ? '🏆 The bell gifts you ' + BE.relicById(r).icon + ' ' + BE.relicById(r).name + '!' : '🏆 Gold washes up: +60.'; if (!r) run.gold += 60; }
    else { run.hp -= 8; run.msg = '🌊 The undertow drags you: -8 HP.'; }
    if (run.hp <= 0) run.screen = 'gameover';
    BE.render();
    if (run.screen === 'event') setTimeout(() => { if (run.screen === 'event') { run.screen = 'map'; BE.render(); } }, 1600);
  });
  click('event-leave', () => { run.hp = Math.min(run.maxHp, run.hp + 5); run.screen = 'map'; BE.render(); });
  click('restart', () => BE.boot(Math.floor(Math.random() * 99999)));
  click('restart-same', () => BE.boot(run.seed));
};
document.addEventListener('keydown', e => {
  const run = BE.run; if (!run || run.screen !== 'combat') return;
  if (e.key >= '1' && e.key <= '5') { if (BE.playCard(run, Number(e.key) - 1)) BE.afterAction(); }
  else if (e.key.toLowerCase() === 'e') { BE.endTurn(run); BE.afterAction(); }
});
BE.boot = function (seed) {
  BE.run = BE.newRun(seed);
  try { history.replaceState(null, '', '?seed=' + seed); } catch (e) { /* file:// */ }
  BE.render();
};
