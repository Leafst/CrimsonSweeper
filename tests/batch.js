const fs = require("fs"),
  assert = require("assert");
for (let f of ["game", "solver", "generate"])
  require("vm").runInThisContext(fs.readFileSync("app/" + f + ".js", "utf8"));
let seed = 94851,
  rand = () =>
    (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
let a = grid(4, 4, 1),
  b = new Int8Array(16);
b[0] = -1;
b[1] = b[4] = b[5] = 1;
let v = new Int8Array(16).fill(-2);
assert.equal(openCells(a, b, v, [0]).hit, 0);
v[0] = -1;
v[5] = 1;
assert(openCells(a, b, v, chord(a, v, 5)).win);
v.fill(-2);
v[5] = 1;
v[1] = -1;
assert.equal(openCells(a, b, v, chord(a, v, 5)).hit, 0);
console.log("hit, flood, chord, win PASS");
for (let dims of [
  [9, 9, 10],
  [16, 16, 40],
  [30, 16, 99],
  [30, 24, 150],
]) {
  let g = grid(...dims);
  for (let t = 0; t <= 3; t++) {
    let times = [],
      tries = 0;
    for (let j = 0; j < 10; j++) {
      let s = j ? Math.floor(rand() * g.n) : 0,
        start = performance.now();
      while (true) {
        let board = deal(g, s, rand);
        tries++;
        assert.equal(board[s], 0);
        assert.equal(board.filter((x) => x < 0).length, g.m);
        if (!t || verify(g, board, s, t) === t) {
          times.push(Math.round(performance.now() - start));
          if (t) {
            assert.equal(verify(g, board, s, 3), t);
            if (t > 1) assert.equal(verify(g, board, s, t - 1), 0);
          }
          break;
        }
      }
    }
    console.log(
      dims.join("/"),
      t,
      tries,
      times.join(","),
      "avg ms",
      times.reduce((x, y) => x + y) / 10,
    );
  }
}
