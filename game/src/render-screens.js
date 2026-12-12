// render-screens.js — map, reward, rest, shop, event, victory, game over.
window.BE = window.BE || {};
BE.nodeXY = n => ({x: 150 + n.col * 280, y: 512 - n.row * 96});
BE.renderMap = function (run) {
  const open = BE.reachable(run);
  let lines = '';
  for (const n of run.map.nodes) for (const mId of n.next) {
    const a = BE.nodeXY(n), b = BE.nodeXY(run.map.nodes[mId]);
    const hot = open.includes(mId) && (run.nodeId === n.id || run.nodeId === null);
    lines += `<line x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}" stroke="${hot ? '#ffd75e' : '#2b6a94'}" stroke-width="${hot ? 5 : 3}" stroke-dasharray="9 7"/>`;
  }
  const nodes = run.map.nodes.map(n => {
    const p = BE.nodeXY(n), meta = BE.NODE_META[n.type];
    const cls = ['node', n.type === 'boss' ? 'bossnode' : '', open.includes(n.id) ? 'open' : '', n.done ? 'done' : ''].join(' ');
    return `<div class="${cls}" data-node="${n.id}" style="left:${p.x}px;top:${p.y}px">${n.done ? '✔️' : meta.icon}<small>${meta.label.toUpperCase()}</small></div>`;
  }).join('');
  return `${BE.topbarHTML(run)}<div class="screen">
    <h1>🗺️ The Drowned Stair</h1>
    <h2>15 rooms branch upward — fights, elites, rests, shops, events — then the Leviathan. Pick a glowing room.</h2>
    <div class="mapwrap"><svg viewBox="0 0 860 560">${lines}</svg>${nodes}</div>
  </div>`;
};
BE.renderReward = function (run) {
  const r = run.reward;
  const cards = r.cards.map((id, i) =>
    `<div>${BE.cardHTML(BE.cardById(id), {attrs: `data-reward="${i}"`})}</div>`).join('');
  const relic = r.relic ? `<div class="panel" style="max-width:640px">🏆 Elite relic: <b>${BE.relicById(r.relic).icon} ${BE.esc(BE.relicById(r.relic).name)}</b> — ${BE.esc(BE.relicById(r.relic).text)} (claimed)</div>` : '';
  return `${BE.topbarHTML(run)}${BE.minimapHTML(run)}<div class="screen" style="padding-top:64px">
    <h1>⚓ Victory! +${r.gold} gold</h1>
    <h2>Choose 1 of 3 cards to add to your deck (${run.deck.length} cards) — or skip to keep it lean.</h2>
    ${relic}<div class="choices">${cards}</div>
    <button class="bigbtn ghost" id="skip-reward">Skip card →</button>
  </div>`;
};
BE.renderRest = function (run) {
  return `${BE.topbarHTML(run)}${BE.minimapHTML(run)}<div class="screen" style="padding-top:90px">
    <h1>🔥 Rest Cove</h1><h2>The ember-fire is warm. HP ${run.hp}/${run.maxHp}.</h2>
    <div class="panel">Rest to heal <b>30% (${Math.round(run.maxHp * 0.3)} HP)</b>, or smith: permanently upgrade a random card
    (Ember Strike → 10 dmg, Tide Guard → 9 Block, others gain +3 to their main number).</div>
    <button class="bigbtn" id="rest-heal">😴 Rest &amp; heal</button>
    <button class="bigbtn" id="rest-smith">🔨 Smith a card</button>
    <div style="font-size:19px;color:#ffd75e">${BE.esc(run.msg || '')}</div>
  </div>`;
};
BE.renderShop = function (run) {
  const s = run.shop;
  const items = s.cards.map((it, i) => it.sold
    ? '<div class="panel" style="width:190px">SOLD</div>'
    : `<div>${BE.cardHTML(BE.cardById(it.id), {attrs: `data-buy="${i}"`})}<div class="price">🪙 ${it.price}</div></div>`).join('');
  const relic = s.relic && !s.relicSold
    ? `<div class="panel" style="width:220px;font-size:44px">${BE.relicById(s.relic).icon}<div style="font-size:19px"><b>${BE.esc(BE.relicById(s.relic).name)}</b><br>${BE.esc(BE.relicById(s.relic).text)}</div><div class="price">🪙 150</div><button class="bigbtn" id="buy-relic">Buy relic</button></div>`
    : '';
  return `${BE.topbarHTML(run)}${BE.minimapHTML(run)}<div class="screen" style="padding-top:56px">
    <h1>🛒 Smuggler's Raft</h1><h2>You have 🪙 ${run.gold}. Click a card to buy it.</h2>
    <div class="shoprow">${items}${relic}</div>
    <button class="bigbtn ghost" id="shop-remove" ${s.removed ? 'disabled' : ''}>🗑️ Remove a starter card (🪙 75)</button>
    <button class="bigbtn" id="leave-shop">Sail on →</button>
    <div style="font-size:19px;color:#ffd75e">${BE.esc(run.msg || '')}</div>
  </div>`;
};
BE.renderEvent = function (run) {
  return `${BE.topbarHTML(run)}${BE.minimapHTML(run)}<div class="screen" style="padding-top:80px">
    <h1>❓ The Sunken Bell</h1>
    <div class="panel">A bronze bell tolls under the waves. Ring it and something answers…
    <br><br><b>Ring:</b> 50% find a relic, 50% lose 8 HP to the undertow.<br><b>Leave:</b> heal 5 HP in the calm.</div>
    <button class="bigbtn" id="event-ring">🔔 Ring the bell</button>
    <button class="bigbtn ghost" id="event-leave">🌅 Sail past (+5 HP)</button>
    <div style="font-size:20px;color:#ffd75e">${BE.esc(run.msg || '')}</div>
  </div>`;
};
BE.renderEnd = function (run, won) {
  return `${BE.topbarHTML(run)}<div class="screen" style="padding-top:110px">
    <div style="font-size:110px">${won ? '🏆' : '💀'}</div>
    <h1>${won ? 'THE STAIR IS YOURS!' : 'THE TIDE TAKES YOU'}</h1>
    <h2>${won ? 'The Drowned Leviathan sinks. Your chart is complete.' : 'Your charts wash away… this time.'}</h2>
    <div class="panel">Seed ${run.seed} · deck ${run.deck.length} cards · relics ${run.relics.length}/8 ·
    foes sunk ${run.kills} · gold ${run.gold} · HP ${Math.max(0, run.hp)}/${run.maxHp}</div>
    <button class="bigbtn" id="restart">↻ New run (new seed)</button>
    <button class="bigbtn ghost" id="restart-same">Retry seed ${run.seed}</button>
  </div>`;
};
