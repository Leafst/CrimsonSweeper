// Red Shift • 108 BPM, original 16-bar electric keys / bass / drums loop
let ctx,
  track,
  next,
  tick = 0,
  noise;
function audio() {
  if (!ctx) {
    ctx = new AudioContext();
    track = ctx.createGain();
    track.connect(ctx.destination);
    noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    let data = noise.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    next = ctx.currentTime;
    setInterval(sequence, 45);
  }
  ctx.resume();
  if (catalog.media.music) {
    if (!bgm) {
      bgm = new Audio(catalog.media.music);
      bgm.loop = true;
      bgm.volume = 0.55;
    }
    if (opt[0])
      bgm.play().catch(() => {
        if ($("#errors")) $("#errors").textContent = "音乐无法播放";
      });
    else bgm.pause();
  }
  track.gain.setTargetAtTime(opt[0] && !bgm ? 0.55 : 0, ctx.currentTime, 0.03);
}
function note(n, t, d, vol, type = "sine", dest = track, slide = 0) {
  let o = type === "noise" ? ctx.createBufferSource() : ctx.createOscillator(),
    g = ctx.createGain();
  if (type === "noise") {
    o.buffer = noise;
    let f = ctx.createBiquadFilter();
    f.type = "highpass";
    f.frequency.value = n;
    o.connect(f);
    f.connect(g);
  } else {
    o.type = type;
    o.frequency.value = 440 * 2 ** ((n - 69) / 12);
    if (slide) o.frequency.exponentialRampToValueAtTime(slide, t + d * 0.75);
    o.connect(g);
  }
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(vol, t + 0.006);
  g.gain.exponentialRampToValueAtTime(0.0001, t + d);
  g.connect(dest);
  o.start(t);
  o.stop(t + d + 0.01);
}
function sequence() {
  let dt = 60 / 108 / 4;
  if (next < ctx.currentTime - 0.3) next = ctx.currentTime;
  while (next < ctx.currentTime + 0.16) {
    let i = tick % 16,
      bar = (tick >> 4) % 16,
      t = next + (i % 2 ? 0.018 : 0);
    let [root, ...ch] = [
      [38, 53, 60, 64, 69],
      [31, 53, 59, 64, 69],
      [36, 52, 59, 62, 67],
      [33, 55, 61, 65, 70],
      [38, 53, 60, 64, 69],
      [31, 53, 59, 64, 68],
      [40, 55, 62, 66, 71],
      [33, 55, 61, 65, 70],
    ][bar % 8];
    if (opt[0]) {
      if ([0, 6, 10].includes(i)) note(50, t, 0.23, 0.31, "sine", track, 39);
      if (i === 4 || i === 12) {
        note(1500, t, 0.19, 0.13, "noise");
        note(66, t, 0.1, 0.085);
      }
      if (i % 2 === 0 || i === 15)
        note(7500, t, i === 10 ? 0.18 : 0.064, i % 4 ? 0.065 : 0.032, "noise");
      if ([0, 3, 6, 9, 11, 14].includes(i))
        note(
          root + { 0: 0, 3: 12, 6: 7, 9: 0, 11: 10, 14: 7 }[i],
          t,
          0.34,
          0.17,
          "triangle",
        );
      if ([0, 7, 10].includes(i))
        for (let n of ch) {
          note(n, t, i ? 0.4 : 1, 0.052);
          note(n + 12, t, 0.15, 0.017, "triangle");
        }
      let n = [
        [0, 0, 76, 0, 0, 74, 72, 0, 69],
        [0, 0, 0, 71, 0, 0, 74, 0, 0, 76, 0, 79],
        [0, 0, 0, 0, 76, 0, 74, 72, 0, 0, 67],
        [0, 69, 0, 0, 0, 0, 73, 0, 76, 0, 0, 70],
      ][bar % 4][i];
      if (n && bar % 8 !== 0)
        note(n + (bar >= 8 ? 12 : 0), t, 0.34, 0.055, "triangle");
    }
    next += dt;
    tick++;
  }
}
function fx(kind) {
  if (!opt[1] || !ctx) return;
  if (catalog.media[kind]) {
    sample(kind);
    return;
  }
  let t = ctx.currentTime;
  if (kind === "lose") note(250, t, 0.85, 0.24, "noise", ctx.destination);
  ({
    tap: [80],
    flag: [76, 83],
    open: [69],
    win: [62, 65, 69, 72, 76, 81],
    lose: [55, 50, 43, 31],
    hint: [74, 81],
  })[kind].forEach((n, i) =>
    note(
      n,
      t + i * 0.085,
      kind === "open" ? 0.07 : 0.28,
      0.085,
      "triangle",
      ctx.destination,
    ),
  );
}
