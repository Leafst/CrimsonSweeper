function grid(w, h, m) {
  const n = w * h,
    adj = Array.from({ length: n }, (_, i) => {
      let a = [];
      for (let j = -1; j <= 1; j++)
        for (let k = -1; k <= 1; k++) {
          let t = i + j * w + k;
          if (t >= 0 && t < n && t !== i && (i % w) + k >= 0 && (i % w) + k < w)
            a.push(t);
        }
      return a;
    });
  return { w, h, m, n, adj };
}
function deal(g, s, random = Math.random) {
  let b = new Int8Array(g.n),
    pool = [];
  for (let i = 0; i < g.n; i++)
    if (i !== s && (g.n - g.adj[s].length - 1 < g.m || !g.adj[s].includes(i)))
      pool.push(i);
  for (let i = 0; i < g.m; i++) {
    let j = i + Math.floor(random() * (pool.length - i)),
      p = pool[j];
    pool[j] = pool[i];
    b[p] = -1;
  }
  for (let i = 0; i < g.n; i++)
    if (!b[i]) for (let x of g.adj[i]) if (b[x] < 0) b[i]++;
  return b;
}
// -2 unknown, -1 flag, 0..8 exposed
function openCells(g, b, v, targets) {
  let q = [...targets],
    opened = [];
  for (let p of q) {
    if (v[p] !== -2) continue;
    if (b[p] < 0) return { hit: p, opened };
    v[p] = b[p];
    opened.push(p);
    if (!b[p]) q.push(...g.adj[p]);
  }
  return { opened, win: v.filter((x) => x >= 0).length === g.n - g.m };
}
function chord(g, v, i) {
  return v[i] > 0 && g.adj[i].filter((x) => v[x] === -1).length === v[i]
    ? g.adj[i]
    : [];
}
if (typeof module !== "undefined")
  module.exports = { grid, deal, openCells, chord };
