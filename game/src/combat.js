// combat.js — turn engine: energy 3, draw 5, intents, statuses, powers.
// Archetypes: Block->Riptide conversion, Poison stacks, draw/exhaust engine.
window.BE = window.BE || {};
BE.startCombat = function (run, kind) {
  const rng = run.rng;
  let ids;
  if (kind === 'boss') ids = ['leviathan'];
  else if (kind === 'elite') ids = [BE.pick(rng, ['shark','turtle','squid']), BE.pick(rng, ['gull','jelly','crab'])];
  else {
    const pool = ['crab','gull','jelly','eel','urchin','squid'];
    const n = 2 + (rng() < 0.3 ? 1 : 0);
    ids = Array.from({length: n}, () => BE.pick(rng, pool));
  }
  const foes = ids.map((id, i) => {
    const base = BE.enemyById(id);
    const hp = base.hp[0] + Math.floor(rng() * (base.hp[1] - base.hp[0] + 1));
    return {uid: i, base, hp, maxHp: hp, block: 0, poison: BE.hasRelic(run,'vial') ? 3 : 0,
            vuln: 0, weak: 0, str: 0, intent: null, flash: 0};
  });
  const c = {
    kind, foes, turn: 0, energy: 3, maxEnergy: 3, block: BE.hasRelic(run,'shell') ? 8 : 0,
    str: BE.hasRelic(run,'ember') ? 1 : 0, weak: 0, powers: [],
    drawPile: BE.shuffle(rng, run.deck), hand: [], discard: [], exhausted: [],
    selected: null, floaters: [], over: false, won: false, banner: '',
  };
  run.combat = c;
  foes.forEach(f => BE.rollIntent(run, f));
  BE.beginTurn(run, true);
  return c;
};
BE.rollIntent = function (run, foe) {
  const moves = foe.base.moves;
  const total = moves.reduce((s, m) => s + m.w, 0);
  let r = run.rng() * total;
  for (const m of moves) { r -= m.w; if (r <= 0) { foe.intent = m; return; } }
  foe.intent = moves[0];
};
BE.intentText = function (foe) {
  const m = foe.intent; if (!m) return '';
  if (m.k === 'atk') return {icon:'⚔️', num: Math.max(0, m.n + foe.str), label: m.label || 'ATTACK'};
  if (m.k === 'multi') return {icon:'⚔️', num: (m.n + foe.str) + '×' + m.hits, label: m.label || 'BARRAGE'};
  if (m.k === 'defend') return {icon:'🛡️', num: m.n, label: 'DEFEND'};
  if (m.k === 'buff') return {icon:'⬆️', num: '+' + m.n, label: m.label || 'BUFF'};
  return {icon:'💨', num: m.n, label: m.label || 'DEBUFF'};
};
BE.drawCards = function (run, n) {
  const c = run.combat;
  for (let i = 0; i < n; i++) {
    if (!c.drawPile.length) {
      if (!c.discard.length) break;
      c.drawPile = BE.shuffle(run.rng, c.discard); c.discard = [];
      BE.float(run, 'player', 'RESHUFFLE', '#7fd4ff');
    }
    if (c.hand.length < 10) c.hand.push(c.drawPile.pop());
  }
};
BE.beginTurn = function (run, first) {
  const c = run.combat;
  c.turn++;
  c.energy = c.maxEnergy + (first && BE.hasRelic(run,'lantern') ? 1 : 0);
  if (!first) c.block = 0;
  if (c.powers.includes('bulwark')) c.block += 2;
  let draw = 5 + (c.powers.includes('draw') ? 1 : 0) + (first && BE.hasRelic(run,'compass') ? 1 : 0);
  BE.drawCards(run, draw);
  c.banner = 'YOUR TURN ' + c.turn;
};
BE.float = function (run, target, text, color) {
  run.combat.floaters.push({target, text, color: color || '#ffd75e', t: Date.now()});
};
BE.damageFoe = function (run, foe, raw) {
  const c = run.combat;
  let dmg = raw;
  if (foe.vuln > 0) dmg = Math.floor(dmg * 1.5);
  const blocked = Math.min(foe.block, dmg);
  foe.block -= blocked; dmg -= blocked;
  foe.hp -= dmg; foe.flash = Date.now();
  BE.float(run, 'foe' + foe.uid, blocked && !dmg ? 'BLOCKED' : '-' + dmg, dmg ? '#ff5a4e' : '#9fd8ff');
  if (foe.hp <= 0 && !foe.dead) { foe.dead = true; run.kills++; BE.float(run,'foe'+foe.uid,'SUNK!','#ffd75e'); }
};
BE.playCard = function (run, handIdx, targetUid) {
  const c = run.combat;
  const cardId = c.hand[handIdx]; if (!cardId) return false;
  const card = BE.cardById(cardId);
  if (card.cost > c.energy || c.over) return false;
  const alive = c.foes.filter(f => !f.dead);
  let target = alive.find(f => f.uid === targetUid) || alive.slice().sort((a,b) => a.hp - b.hp)[0];
  c.energy -= card.cost;
  c.hand.splice(handIdx, 1);
  const fx = card.fx;
  const targets = fx.aoe ? alive : (target ? [target] : []);
  if (fx.tideDmg) targets.forEach(f => BE.damageFoe(run, f, c.block + c.str));
  if (fx.dmg) for (let h = 0; h < (fx.hits || 1); h++)
    targets.forEach(f => { if (!f.dead) BE.damageFoe(run, f, Math.max(0, fx.dmg + c.str - (c.weak > 0 ? 2 : 0))); });
  if (fx.poison) targets.forEach(f => { f.poison += fx.poison; BE.float(run,'foe'+f.uid,'☠'+f.poison,'#8dff6a'); });
  if (fx.vuln) targets.forEach(f => f.vuln += fx.vuln);
  if (fx.weak) targets.forEach(f => f.weak += fx.weak);
  if (fx.block) { c.block += fx.block; BE.float(run,'player','🛡'+c.block,'#7fd4ff'); }
  if (fx.energy) c.energy += fx.energy;
  if (fx.heal) run.hp = Math.min(run.maxHp, run.hp + fx.heal);
  if (fx.selfDmg) run.hp -= fx.selfDmg;
  if (fx.power) { c.powers.push(fx.power); if (fx.power === 'str') c.str += 1; BE.float(run,'player','POWER!','#c99aff'); }
  if (fx.draw) BE.drawCards(run, fx.draw);
  (fx.exhaust || card.type === 'Power' ? c.exhausted : c.discard).push(cardId);
  if (window.BE_AUDIO) BE_AUDIO.play(card.type === 'Attack' ? 'hit' : 'card');
  BE.checkEnd(run);
  return true;
};
BE.endTurn = function (run) {
  const c = run.combat;
  if (c.over) return;
  c.discard.push(...c.hand); c.hand = [];
  // poison ticks at start of each foe's turn
  for (const foe of c.foes) {
    if (foe.dead) continue;
    if (foe.poison > 0) { foe.hp -= foe.poison; BE.float(run,'foe'+foe.uid,'☠-'+foe.poison,'#8dff6a'); foe.poison--; if (foe.hp <= 0) { foe.dead = true; run.kills++; } }
    if (foe.dead) continue;
    const m = foe.intent;
    const hitPlayer = n => {
      let dmg = Math.max(0, n + foe.str - (foe.weak > 0 ? 2 : 0));
      const blocked = Math.min(c.block, dmg);
      c.block -= blocked; dmg -= blocked; run.hp -= dmg;
      BE.float(run,'player', dmg ? '-' + dmg : 'BLOCKED', dmg ? '#ff5a4e' : '#9fd8ff');
    };
    if (m.k === 'atk') hitPlayer(m.n);
    else if (m.k === 'multi') for (let i = 0; i < m.hits; i++) hitPlayer(m.n);
    else if (m.k === 'defend') foe.block += m.n;
    else if (m.k === 'buff') { foe.str += m.n; BE.float(run,'foe'+foe.uid,'+STR','#ffb14e'); }
    else if (m.k === 'debuff') { c.weak += m.n; BE.float(run,'player','WEAK','#c99aff'); }
    foe.vuln = Math.max(0, foe.vuln - 1); foe.weak = Math.max(0, foe.weak - 1);
    BE.rollIntent(run, foe);
    if (run.hp <= 0) break;
  }
  c.weak = Math.max(0, c.weak - 1);
  if (!BE.checkEnd(run)) BE.beginTurn(run, false);
};
BE.checkEnd = function (run) {
  const c = run.combat;
  if (run.hp <= 0) { c.over = true; c.won = false; run.screen = 'gameover'; return true; }
  if (c.foes.every(f => f.dead)) {
    c.over = true; c.won = true;
    if (BE.hasRelic(run,'heart')) run.hp = Math.min(run.maxHp, run.hp + 3);
    if (c.kind === 'boss') { run.screen = 'victory'; return true; }
    const gold = Math.round((c.kind === 'elite' ? 45 : 22) * (BE.hasRelic(run,'coin') ? 1.25 : 1));
    run.gold += gold;
    run.reward = {
      gold,
      cards: BE.shuffle(run.rng, BE.REWARD_POOL).slice(0, 3),
      relic: c.kind === 'elite' ? BE.randomRelic(run) : null,
    };
    run.screen = 'reward';
    return true;
  }
  return false;
};
