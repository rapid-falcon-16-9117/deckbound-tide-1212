// render-combat.js — the fight screen: intents, hand fan, energy, piles,
// mini-map strip (road to boss always visible), floating damage numbers.
window.BE = window.BE || {};
BE.esc = s => String(s).replace(/[&<>"]/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[ch]));
BE.cardHTML = function (card, opts) {
  opts = opts || {};
  const rot = opts.rot || 0;
  return `<div class="card ${card.rarity}${opts.unplayable ? ' unplayable' : ''}" style="--hue:${card.hue};transform:rotate(${rot}deg) translateY(${Math.abs(rot) * 2.2}px);z-index:${opts.z || 1}"
    ${opts.attrs || ''} title="${BE.esc(card.name)}">
    <div class="cost">${card.cost}</div>
    <div class="cname">${BE.esc(card.name)}</div>
    <div class="art">${card.icon}</div>
    <div class="ctype">${card.type.toUpperCase()} · ${card.rarity.toUpperCase()}</div>
    <div class="ctext">${BE.esc(card.text)}</div>
    ${opts.key ? `<div class="key">${opts.key}</div>` : ''}
  </div>`;
};
BE.topbarHTML = function (run) {
  const relics = run.relics.map(id => `<span title="${BE.esc(BE.relicById(id).name)}: ${BE.esc(BE.relicById(id).text)}">${BE.relicById(id).icon}</span>`).join('');
  return `<div class="topbar">
    <div class="logo">🌊 BRINE &amp; EMBER <small>DECKBUILDER</small></div>
    <span class="pill">❤️ ${run.hp}/${run.maxHp} <span class="hpbar"><i style="width:${Math.max(0, run.hp / run.maxHp * 100)}%"></i></span></span>
    <span class="pill">🪙 ${run.gold} gold</span>
    <span class="pill">🃏 deck ${run.deck.length}</span>
    <span class="pill">seed ${run.seed}</span>
    <div class="relics">${relics || '<span style="font-size:15px;color:#7fa8c4">no relics yet</span>'}</div>
  </div>`;
};
BE.minimapHTML = function (run) {
  // one dot per row along the road, boss at the end — progress at a glance
  let html = '<div class="minimap"><span class="cap">CHART →</span>';
  for (let row = 0; row < 6; row++) {
    const nodes = run.map.nodes.filter(n => n.row === row);
    const cur = run.nodeId !== null && run.map.nodes[run.nodeId].row === row;
    const done = nodes.some(n => n.done);
    const icons = BE.NODE_META[nodes[1] ? nodes[1].type : nodes[0].type].icon;
    if (row) html += '<div class="link"></div>';
    html += `<div class="dot${row === 5 ? ' boss' : ''}${cur ? ' now' : done ? ' done' : ''}" title="row ${row + 1}">${row === 5 ? '🐋' : icons}</div>`;
  }
  return html + '<span class="cap" style="margin:0 0 0 14px">← BOSS</span></div>';
};
BE.renderCombat = function (run) {
  const c = run.combat;
  const alive = c.foes.filter(f => !f.dead);
  const foeHTML = c.foes.map((foe, i) => {
    const it = BE.intentText(foe);
    const x = 560 + i * 235 - (c.foes.length - 1) * 40;
    const st = [
      foe.block ? `<b>🛡${foe.block}</b>` : '', foe.poison ? `<b>☠${foe.poison}</b>` : '',
      foe.vuln ? `<b>💔Vuln ${foe.vuln}</b>` : '', foe.weak ? `<b>💨Weak ${foe.weak}</b>` : '',
      foe.str ? `<b>💪+${foe.str}</b>` : '',
    ].join('');
    return `<div class="foe${foe.dead ? ' dead' : ''}${Date.now() - foe.flash < 380 ? ' hit' : ''}" data-foe="${foe.uid}" style="left:${x}px;top:${i % 2 ? 26 : 0}px">
      ${foe.dead ? '<div class="intent">💀<small>SUNK</small></div>' :
        `<div class="intent">${it.icon} ${it.num}<small>${it.label}</small></div>`}
      <div class="sprite">${foe.base.icon}</div>
      <div class="fname">${BE.esc(foe.base.name)}</div>
      <div class="fhp"><i style="width:${Math.max(0, foe.hp / foe.maxHp * 100)}%"></i><span>${Math.max(0, foe.hp)} / ${foe.maxHp} HP</span></div>
      <div class="statuses">${st}</div>
    </div>`;
  }).join('');
  const n = c.hand.length;
  const handHTML = c.hand.map((id, i) => {
    const card = BE.cardById(id);
    return BE.cardHTML(card, {
      rot: (i - (n - 1) / 2) * 4.2, z: i + 1, key: i < 5 ? i + 1 : '',
      unplayable: card.cost > c.energy, attrs: `data-hand="${i}"`,
    });
  }).join('');
  const now = Date.now();
  const floaters = c.floaters.filter(f => now - f.t < 1150).map(f => {
    let x = 156, y = 300;
    if (f.target.startsWith('foe')) {
      const idx = c.foes.findIndex(foe => 'foe' + foe.uid === f.target);
      x = 560 + idx * 235 - (c.foes.length - 1) * 40 + 105; y = 210;
    }
    return `<div class="floater" style="left:${x}px;top:${y}px;color:${f.color}">${BE.esc(f.text)}</div>`;
  }).join('');
  const powers = c.powers.length ? ' · powers: ' + c.powers.join(', ') : '';
  return `${BE.topbarHTML(run)}${BE.minimapHTML(run)}
  <div class="banner">${c.kind === 'boss' ? '🐋 THE DROWNED LEVIATHAN 🐋' : c.banner}${powers}</div>
  <div class="arena">
    <div class="player">
      ${c.block ? `<div class="shield">🛡 ${c.block} BLOCK</div>` : '<div class="shield" style="opacity:.35">🛡 0</div>'}
      <div class="sprite">🧙</div>
      <div class="fname" style="font-weight:bold">Tide-Chart Keeper</div>
      <div class="statuses">${c.str ? `<b>💪+${c.str} STR</b>` : ''}${c.weak ? `<b>💨Weak ${c.weak}</b>` : ''}</div>
    </div>
    ${foeHTML}
  </div>
  ${floaters}
  <div class="handzone">
    <div class="energy"><b>${c.energy}</b><small>ENERGY / ${c.maxEnergy}</small></div>
    <div class="pile" id="deckpile">🂠<b>${c.drawPile.length}</b><small>DRAW PILE</small></div>
    <div class="hand">${handHTML || '<div style="font-size:22px;padding-bottom:90px">hand empty — end turn (E)</div>'}</div>
    <button class="endturn" id="endturn">END TURN ⏭<br><small style="font-size:13px">${alive.length} foe${alive.length === 1 ? '' : 's'} acting next</small></button>
    <div class="pile" id="discardpile">🗑️<b>${c.discard.length}</b><small>DISCARD</small></div>
  </div>
  <div class="hint">click a card (auto-targets weakest) · keys 1–5 play · E ends turn · read the intent, then plan</div>`;
};
