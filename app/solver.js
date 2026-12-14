// Only visible numbers and logically proven mines enter this module.
function infer(g, v, limit = 3) {
  const out = new Map(),
    rules = [],
    idx = new Map(),
    seen = new Set(),
    unknown = [];
  let left = g.m;
  const xy = (p) =>
    "(" + ((p % g.w) + 1) + "," + (1 + Math.floor(p / g.w)) + ")";
  function emit(a, k, why) {
    if (k === 0 || k === a.length)
      for (let p of a) out.set(p, { p, mine: k > 0, why });
  }
  function add(a, k, why) {
    if (!a.length) return;
    if (!k || k === a.length) {
      emit(a, k, why);
      return;
    }
    let key = a.join(",");
    if (seen.has(key)) return;
    seen.add(key);
    let r = { a, k, why, id: rules.length };
    rules.push(r);
    for (let p of a) {
      if (!idx.has(p)) idx.set(p, []);
      idx.get(p).push(r);
    }
  }
  for (let i = 0; i < v.length; i++) {
    if (v[i] === -2) {
      unknown.push(i);
      continue;
    }
    if (v[i] === -1) {
      left--;
      continue;
    }
    let a = [],
      k = v[i];
    for (let p of g.adj[i])
      if (v[p] === -2) a.push(p);
      else if (v[p] === -1) k--;
    add(a, k, xy(i) + " 周围剩 " + a.length + " 格，需 " + k + " 处积水");
  }
  const result = (level) => ({ level, moves: [...out.values()] });
  if (out.size) return result(1);
  const base = rules.length;
  function pairs(simple) {
    for (let i = 0; i < rules.length && i < 450; i++) {
      let r = rules[i];
      for (let p of r.a)
        for (let s of idx.get(p)) {
          if (s.id >= i) break;
          let both = r.a.filter((t) => s.a.includes(t));
          if (both[0] !== p) continue;
          let x = r.a.filter((t) => !s.a.includes(t)),
            y = s.a.filter((t) => !r.a.includes(t));
          if (simple && x.length && y.length) continue;
          let lo = Math.max(0, r.k - x.length, s.k - y.length),
            hi = Math.min(both.length, r.k, s.k);
          if (lo !== hi) continue;
          let why =
            r.why.split(" ")[0] +
            " 与 " +
            s.why.split(" ")[0] +
            " 公共区必有 " +
            lo +
            " 处积水";
          for (let [a, k] of [
            [x, r.k - lo],
            [y, s.k - lo],
            [both, lo],
          ]) {
            if (simple)
              emit(a, k, why + "，差集 " + a.length + " 格含 " + k + " 处积水");
            else if (rules.length < 450)
              add(a, k, why + "，该组 " + a.length + " 格含 " + k + " 处积水");
          }
        }
    }
  }
  pairs(true);
  if (out.size || limit === 1) return result(1);
  emit(unknown, left, "全图剩 " + unknown.length + " 格，需 " + left + " 处积水");
  pairs(false);
  for (let { a, k } of rules)
    if (left === k || left - k === unknown.length - a.length)
      emit(
        unknown.filter((p) => !a.includes(p)),
        left - k,
        "全图剩 " + left + " 处积水，扣除已知区域的 " + k + " 处积水",
      );
  if (out.size || limit === 2) return result(2);
  // Connected components of the original frontier. Bucket possible values by mine count.
  let todo = new Set(idx.keys()),
    parts = [],
    budget = 45000;
  while (todo.size) {
    let cells = new Set([todo.values().next().value]),
      rs = new Set();
    for (let p of cells) {
      todo.delete(p);
      for (let r of idx.get(p))
        if (r.id < base) {
          rs.add(r);
          for (let t of r.a) cells.add(t);
        }
    }
    if (cells.size > 100) return result(3);
    let order = [...cells].sort(
      (a, b) => idx.get(b).length - idx.get(a).length,
    );
    let buckets = new Map(),
      bits = [];
    for (let r of rs) {
      r.need = r.k;
      r.free = r.a.length;
    }
    let links = order.map((p) => idx.get(p).filter((r) => rs.has(r)));
    function dfs(i, k) {
      if (--budget < 0 || k > left) return;
      if (i === order.length) {
        if (!buckets.has(k)) buckets.set(k, new Uint8Array(i));
        let masks = buckets.get(k);
        for (let j = 0; j < i; j++) masks[j] |= 1 << bits[j];
        return;
      }
      for (let val of [0, 1]) {
        let ok = true;
        for (let r of links[i]) {
          r.free--;
          r.need -= val;
          if (r.need < 0 || r.need > r.free) ok = false;
        }
        bits[i] = val;
        if (ok) dfs(i + 1, k + val);
        for (let r of links[i]) {
          r.free++;
          r.need += val;
        }
      }
    }
    dfs(0, 0);
    if (budget < 0 || !buckets.size) return result(3);
    parts.push({ order, buckets });
  }
  let free = unknown.filter((p) => !idx.has(p));
  function sums(skip) {
    let set = new Set([0]);
    for (let part of parts)
      if (part !== skip) {
        let next = new Set();
        for (let k of part.buckets.keys())
          for (let j of set) if (k + j <= left) next.add(k + j);
        set = next;
      }
    return [...set];
  }
  let reason =
    "枚举 " +
    parts.length +
    " 个边界分区并核对余下 " +
    left +
    " 处积水，所有可行解一致";
  for (let part of parts) {
    let other = sums(part),
      masks = new Uint8Array(part.order.length);
    for (let [k, b] of part.buckets)
      if (other.some((j) => j + k <= left && left - j - k <= free.length))
        for (let i = 0; i < b.length; i++) masks[i] |= b[i];
    masks.forEach((m, i) => {
      if (m === 1 || m === 2) emit([part.order[i]], m - 1, reason);
    });
  }
  let counts = sums()
    .map((k) => left - k)
    .filter((k) => k <= free.length);
  if (counts.length === 1) emit(free, counts[0], reason);
  return result(3);
}
if (typeof module !== "undefined") module.exports = infer;
