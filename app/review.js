// Deterministic commands shared by live games, practice and playback.
function applyAction(g, b, v, { k, p }) {
  if (k === "flag" || k === "undo") {
    if (v[p] < 0) v[p] = k === "flag" ? -1 : -2;
    return {};
  }
  if (k === "hint") return {};
  return openCells(g, b, v, k === "chord" ? chord(g, v, p) : [p]);
}
function snapshot(t, n) {
  const g = grid(...t.size),
    v = Int8Array.from(t.initial),
    b = Int8Array.from(t.board);
  let result = {};
  for (let a of t.actions.slice(0, n)) result = applyAction(g, b, v, a);
  return { g, v, b, result };
}
function deduction(g, v) {
  // Never assume a user flag is true.
  let u = v.map((x) => (x < 0 ? -2 : x)),
    proof = [],
    choices = [];
  while (true) {
    let { moves } = infer(g, u);
    if (!moves.length) break;
    let pending = [];
    for (let a of moves) {
      if (a.mine) {
        u[a.p] = -1;
        proof.push(a);
        if (v[a.p] !== -1) pending.push(a);
      } else pending.push(a);
    }
    choices.push(...pending);
    if (pending.some((a) => !a.mine)) break;
  }
  return { proof, choices };
}
function walkthrough(g, b, v) {
  v = v.slice();
  let steps = [];
  for (let i = 0; i < g.n * 2; i++) {
    let a = deduction(g, v).choices[0];
    if (!a) return null;
    let k = a.mine ? "flag" : v[a.p] === -1 ? "undo" : "open";
    steps.push({ ...a, k });
    let r = applyAction(g, b, v, { k, p: a.p });
    if (r.hit != null || (a.mine && b[a.p] !== -1))
      throw Error("invalid deduction");
    if (r.win) return steps;
  }
  return null;
}
