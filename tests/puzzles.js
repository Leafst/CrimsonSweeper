const fs = require("fs"),
  assert = require("assert");
for (let f of ["game", "solver", "review"])
  require("vm").runInThisContext(fs.readFileSync("app/" + f + ".js", "utf8"));
let seed = 739,
  rand = () =>
    (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
let groups = [
    "数字邻域",
    "1-2-1",
    "1-2-2-1",
    "集合差集",
    "全局余雷",
    "重叠约束",
    "分区联立",
    "反证枚举",
  ],
  bins = groups.map(() => []);
function add(j, g, b, v) {
  if (
    bins[j].length >= 5 ||
    bins.flat().some((x) => x.board.join() === b.join())
  )
    return;
  let steps = walkthrough(g, b, v);
  if (!steps || steps.length < 2) return;
  bins[j].push({
    topic: groups[j],
    size: [g.w, g.h, g.m],
    board: [...b],
    initial: [...v],
  });
}
for (let len of [3, 4])
  for (let i = 0; i < 5; i++) {
    let w = 6 + i,
      g = grid(w, 4, 3),
      b = new Int8Array(g.n);
    for (let p of [w - 1, w * 3 + (len === 3 ? 0 : 1), w * 3 + 2]) b[p] = -1;
    b.forEach((x, i) => {
      if (!x) b[i] = g.adj[i].filter((p) => b[p] < 0).length;
    });
    let v = b.map((x, p) =>
      (p >= 3 * w && p < 3 * w + len) || p === w - 1 ? -2 : x,
    );
    add(len - 2, g, b, v);
  }
for (let w = 5; w <= 9; w++) {
  let g = grid(w, 4, 1),
    b = new Int8Array(g.n),
    v = b.slice().fill(-2);
  b[1] = -1;
  for (let p of g.adj[1]) b[p] = 1;
  v[0] = 1;
  add(4, g, b, v);
}
for (let i = 0; i < 300000 && bins.some((b) => b.length < 5); i++) {
  let g = grid(6 + (i % 3), 5, 6 + (i % 4)),
    b = deal(g, 0, rand),
    v = b.map((x) => (x >= 0 && rand() < 0.47 ? x : -2));
  // Peel elementary moves until the target method is actually reached.
  for (let n = 0; n < 20; n++) {
    let r = infer(g, v);
    if (!r.moves.length) break;
    let a = r.moves[0],
      why = a.why;
    let j =
      r.level === 3
        ? /枚举 [2-9]/.test(why)
          ? 6
          : 7
        : r.level === 2
          ? why.includes("全盘")
            ? 4
            : 5
          : why.includes("差集")
            ? 3
            : 0;
    if (n === 0 || !v.includes(-1)) add(j, g, b, v);
    if (a.mine) break;
    if (openCells(g, b, v, [a.p]).win) break;
  }
}
console.log(bins.map((b) => b.length));
let all = bins.flat();
assert.equal(new Set(all.map((x) => x.board.join())).size, 40);
fs.writeFileSync("app/puzzles.js", "const puzzles=" + JSON.stringify(all));
