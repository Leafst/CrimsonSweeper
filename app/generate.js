function verify(g, b, s, limit = 3) {
  let v = new Int8Array(g.n).fill(-2),
    level = 1,
    step = openCells(g, b, v, [s]);
  while (!step.win) {
    if (step.hit != null) throw Error("unsafe");
    let r = infer(g, v, limit);
    if (!r.moves.length) return 0;
    level = Math.max(level, r.level);
    let safe = [];
    for (let { p, mine } of r.moves) {
      if (mine) v[p] = -1;
      else safe.push(p);
    }
    step = openCells(g, b, v, safe);
  }
  return level;
}
function hint(g, visible) {
  let v = visible.map((x) => (x < 0 ? -2 : x)),
    fallback;
  while (true) {
    let { moves } = infer(g, v);
    if (!moves.length) return fallback;
    for (let a of moves) {
      if (!a.mine) return a;
      v[a.p] = -1;
      if (visible[a.p] !== -1) fallback = a;
    }
    if (fallback) return fallback;
  }
}
