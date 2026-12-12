// Enumerate every compatible 4x4 configuration independently of solver.
const { grid } = require("../app/game"),
  infer = require("../app/solver"),
  assert = require("assert");
let checks = 0,
  seed = 1234;
for (let m of [2, 3, 4]) {
  let g = grid(4, 4, m),
    universe = [];
  for (let mask = 0; mask < 65536; mask++) {
    if (mask.toString(2).split("1").length !== m + 1) continue;
    universe.push(
      g.adj.map((a, i) =>
        (mask >> i) & 1 ? -1 : a.filter((p) => (mask >> p) & 1).length,
      ),
    );
  }
  for (let b of universe) {
    let v = b.map((x) =>
      x >= 0 && (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) % 3 === 0
        ? x
        : -2,
    );
    let candidates = universe.filter((c) =>
      v.every((x, i) => x === -2 || c[i] === x),
    );
    while (true) {
      let { moves } = infer(g, v);
      if (!moves.length) break;
      for (let { p, mine } of moves) {
        assert(candidates.every((c) => (c[p] === -1) === mine));
        checks++;
        v[p] = b[p];
      }
      candidates = candidates.filter((c) =>
        v.every((x, i) => x === -2 || c[i] === x),
      );
    }
  }
}
console.log(checks, "forced cell deductions PASS");
