// map-gen.js — branching chart of ~15 rooms in 6 rows, ending in the boss.
// Row types are seeded so runs differ; every node links forward to 1-2 nodes.
window.BE = window.BE || {};
BE.NODE_META = {
  fight: {icon:'⚔️', label:'Fight'}, elite: {icon:'💀', label:'Elite'},
  rest: {icon:'🔥', label:'Rest'}, shop: {icon:'🛒', label:'Shop'},
  event: {icon:'❓', label:'Event'}, boss: {icon:'🐋', label:'BOSS'},
};
BE.genMap = function (rng) {
  const rowsSpec = [
    ['fight','fight','fight'],
    ['fight','event','fight'],
    ['elite','rest','shop'],
    ['fight','event','elite'],
    ['rest','shop','fight'],
  ];
  const nodes = []; let id = 0;
  rowsSpec.forEach((types, row) => {
    // shuffle within row so the road differs per seed (row 0 stays all fights)
    const t = row === 0 ? types : BE.shuffle(rng, types);
    t.forEach((type, col) => nodes.push({id: id++, row, col, type, next: [], done: false}));
  });
  const boss = {id: id++, row: 5, col: 1, type: 'boss', next: [], done: false};
  nodes.push(boss);
  const byRow = r => nodes.filter(n => n.row === r);
  for (let r = 0; r < 5; r++) {
    for (const n of byRow(r)) {
      const targets = byRow(r + 1).filter(m => Math.abs(m.col - n.col) <= 1);
      const shuffled = BE.shuffle(rng, targets);
      n.next = shuffled.slice(0, rng() < 0.55 ? Math.min(2, shuffled.length) : 1).map(m => m.id);
    }
    // guarantee every next-row node is reachable from somewhere
    for (const m of byRow(r + 1)) {
      if (!byRow(r).some(n => n.next.includes(m.id))) {
        const near = byRow(r).sort((a, b) => Math.abs(a.col - m.col) - Math.abs(b.col - m.col))[0];
        near.next.push(m.id);
      }
    }
  }
  return {nodes, rows: 6};
};
BE.reachable = function (run) {
  if (run.nodeId === null) return run.map.nodes.filter(n => n.row === 0).map(n => n.id);
  const cur = run.map.nodes[run.nodeId];
  return cur ? cur.next : [];
};
