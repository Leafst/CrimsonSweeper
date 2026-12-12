importScripts("game.js", "solver.js", "generate.js");
onmessage = ({ data: { g, s, t, v } }) => {
  if (v) {
    postMessage({ hint: hint(g, v) });
    return;
  }
  let last = Date.now();
  for (let i = 1; i <= 50000; i++) {
    let b = deal(g, s);
    if (!t || verify(g, b, s, t) === t) {
      postMessage({ b, i });
      return;
    }
    if (Date.now() - last > 400) {
      postMessage({ i });
      last = Date.now();
    }
  }
  postMessage({ fail: true });
};
