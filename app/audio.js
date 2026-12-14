// Riverside — original 72 BPM electric piano and glass harmonics
let ctx,
  track,
  next,
  tick = 0,
  effects;
function audio() {
  if (!ctx) {
    ctx = new AudioContext();
    track = ctx.createGain();
    track.connect(ctx.destination);
    effects = ctx.createGain();
    effects.connect(ctx.destination);
    next = ctx.currentTime;
    setInterval(sequence, 45);
  }
  ctx.resume();
  const volume = (prefs.musicVolume ?? 55) / 100;
  effects.gain.setTargetAtTime(
    opt[1] ? (prefs.fxVolume ?? 65) / 100 : 0,
    ctx.currentTime,
    0.015,
  );
  if (catalog.media.music) {
    if (!bgm) {
      bgm = new Audio(catalog.media.music);
      bgm.loop = true;
    }
    bgm.volume = volume;
    if (opt[0])
      bgm.play().catch(() => {
        if ($("#errors")) $("#errors").textContent = "音乐无法播放";
      });
    else bgm.pause();
  }
  track.gain.setTargetAtTime(
    opt[0] && !bgm ? volume : 0,
    ctx.currentTime,
    0.03,
  );
}
function note(n, t, d, vol, type = "sine", dest = track) {
  const o = ctx.createOscillator(),
    g = ctx.createGain();
  o.type = type;
  o.frequency.value = 440 * 2 ** ((n - 69) / 12);
  o.connect(g);
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(vol, t + 0.006);
  g.gain.exponentialRampToValueAtTime(0.0001, t + d);
  g.connect(dest);
  o.start(t);
  o.stop(t + d + 0.01);
}
function sequence() {
  const dt = 60 / 72 / 2;
  if (next < ctx.currentTime - 0.3) next = ctx.currentTime;
  while (next < ctx.currentTime + 0.16) {
    const i = tick % 8,
      bar = Math.floor(tick / 8) % 8;
    const [bass, ...keys] = [
      [41, 57, 60, 64, 67],
      [40, 55, 59, 62, 67],
      [38, 53, 57, 60, 64],
      [43, 53, 57, 59, 62],
      [36, 52, 55, 59, 62],
      [45, 55, 60, 64, 67],
      [41, 57, 60, 64, 69],
      [43, 55, 59, 62, 69],
    ][bar];
    if (opt[0] && !bgm) {
      if (!i) note(bass, next, 3.4, 0.105);
      const quiet = page === "game";
      const n = keys[[0, 2, 1, 3, 2, 0, 1, 2][i]];
      if (!quiet || i % 2 === 0) {
        note(n, next, 2.2, quiet ? 0.041 : 0.069);
        note(n + 12, next, 0.65, 0.012, "triangle");
      }
      if (!quiet && [1, 4, 6].includes(i) && bar !== 3) {
        const melody = [
          [76, 74, 72],
          [71, 67, 71],
          [69, 72, 76],
          [],
          [79, 76, 74],
          [72, 71, 67],
          [69, 72, 76],
          [74, 71, 67],
        ];
        note(melody[bar][[1, 4, 6].indexOf(i)], next + 0.045, 1.75, 0.042);
      }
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

  ({
    tap: [76],
    story: [67, 72, 76, 79],
    flag: [76, 83],
    open: [69],
    win: [62, 65, 69, 72, 76, 81],
    lose: [64, 60, 57],
    hint: [74, 81],
  })[kind].forEach((n, i) =>
    note(
      n,
      t + i * 0.085,
      kind === "open" ? 0.07 : 0.28,
      kind === "open" ? 0.035 : 0.06,
      "sine",
      effects,
    ),
  );
}
