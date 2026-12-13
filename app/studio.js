const notes = [
  "左键翻开，数字 0 会带开周围安全格。",
  "数字只统计横、竖和斜向相邻的八格。",
  "右键标记后，核对数字再双击。错旗也会触发翻开。",
  "上边一排 1-2-1，中间要两雷，两侧各限一雷，所以两端有雷。",
  "上边一排 1-2-2-1，比较相邻的 1 和 2，新增的一格必是雷。",
  "在大集合里扣除小集合，剩下的雷数也要相减。",
  "所有雷都在已知数字周围，其余格都能安全翻开。",
  "比较两个数字共用的未知格，取两边都允许的雷数。",
  "分别列出各区可能的雷数，再用总数筛选组合。",
  "尝试相反的假设。如果没有任何布局满足所有数字，就排除它。",
];
let lesson = null,
  task = null,
  tape = null,
  guide = null,
  film = null,
  pos = 0,
  rate = 1,
  playing = false,
  timer,
  reveal = false,
  tab = 0;
const badges = [
  "首场胜利",
  "全程无旗",
  "独立破局",
  "一分钟内",
  "高阶制霸",
  "三连胜",
  "大师残局",
];
let stats = JSON.parse(
    localStorage.v2 || '{"groups":{},"badges":{},"clear":{},"loss":0}',
  ),
  films = JSON.parse(localStorage.films || "[]");
function persist() {
  localStorage.v2 = JSON.stringify(stats);
}
function saveTape(result) {
  if (!tape || !b || !tape.actions.length || tape.result) return;
  tape.result = result;
  tape.board = [...b];
  tape.duration = Math.floor(now());
  films.unshift(tape);
  films.length = Math.min(films.length, 60);
  while (films.length)
    try {
      localStorage.films = JSON.stringify(films);
      break;
    } catch {
      films.pop();
    }
}
window.addEventListener("beforeunload", () => saveTape("中断"));
function logAction(k, p) {
  lastInput = Date.now();
  burst = burst.filter((t) => lastInput - t < 1300);
  burst.push(lastInput);
  let a = { k, p, t: Math.round(now()) };
  tape.actions.push(a);
  return a;
}
function finish(win) {
  let event = win ? "win" : "lose";
  if (win && task != null && !lesson && !tape.branch) {
    stats.clear[task] = true;
    if (task >= 30) stats.badges[6] = true;
  }
  if (!replay) {
    let name = tag(diff),
      s = (stats.groups[name] ??= {
        n: 0,
        w: 0,
        time: 0,
        actions: 0,
        opened: 0,
        run: 0,
        best: 0,
      });
    s.n++;
    s.actions += tape.actions.length;
    s.opened += v.filter((x) => x >= 0).length;
    stats.loss = win ? 0 : stats.loss + 1;
    s.run = win ? s.run + 1 : 0;
    s.best = Math.max(s.best, s.run);
    if (win) {
      s.w++;
      s.time += elapsed;
      let pb = records.times[name];
      if (pb != null && elapsed < pb) event = "record";
      else if (records.run >= 1) event = "streak";
      [
        true,
        !tape.actions.some((a) => a.k === "flag"),
        !used,
        elapsed < 60000,
        diff === 2 || diff === 3 || mode === 3,
        records.run >= 2,
      ].forEach((ok, i) => {
        if (ok) stats.badges[i] = true;
      });
    } else if (stats.loss >= 2) event = "losses";
  }
  persist();
  saveTape(win ? "胜利" : "失败");
  return event;
}
function archive() {
  stop();
  saveTape("中断");
  scene(
    "archive",
    head("战绩档案", "REWIND") +
      '<article class="paper"><section>' +
      btn("history", "对局回放", "on") +
      btn("stats", "统计成就") +
      btn("old", "历代战绩") +
      '</section><div class="scroll">' +
      (films
        .map(
          (t, i) =>
            '<div class="row"><b>' +
            pad(i + 1) +
            "</b> " +
            esc(t.date) +
            "　" +
            esc(t.name) +
            "　" +
            t.result +
            "　" +
            clock(t.duration) +
            " " +
            btn("film:" + i, "回放 ▶") +
            "</div>",
        )
        .join("") || "完成一局后可在这里回放。") +
      "</div></article>",
  );
}
function report() {
  scene(
    "stats",
    head("收藏与统计", "TROPHIES") +
      '<article class="paper"><section>' +
      btn("history", "回放") +
      btn("old", "历代战绩") +
      "　总胜场 " +
      records.wins +
      "　最高连胜 " +
      records.best +
      "</section><section>" +
      badges
        .map(
          (s, i) =>
            '<em class="badge ' +
            (stats.badges[i] ? "earned" : "") +
            '">' +
            s +
            "</em>",
        )
        .join("") +
      '</section><div class="scroll"><p>第二季　/　胜率 · 平均胜时 · 最佳 · 最高连胜 · 每步开格</p>' +
      Object.entries(stats.groups)
        .map(
          ([k, s]) =>
            "<p>" +
            esc(k) +
            "　" +
            Math.round((100 * s.w) / s.n) +
            "%　" +
            (s.w ? score(s.time / s.w) : "—") +
            "　" +
            (records.times[k] != null ? score(records.times[k]) : "—") +
            "　" +
            s.best +
            "　" +
            (s.opened / s.actions).toFixed(2) +
            "</p>",
        )
        .join("") +
      "</div></article>",
  );
}
const lessons = [
    "首击与空白",
    "数字与插旗",
    "双击快速展开",
    "1-2-1 组合",
    "1-2-2-1 组合",
    "集合的差",
    "全盘计数",
    "交叉约束",
    "分区联合",
    "反证枚举",
  ],
  examples = [0, 1, 2, 5, 10, 15, 20, 25, 30, 35];
function lab(teaching = false) {
  stop();
  saveTape("中断");
  scene(
    "lab",
    head(
      teaching ? "实战课堂" : "残局挑战",
      teaching ? "FIELD NOTES" : "CASE FILES",
    ) +
      '<article class="spread"><section class="boardlist"><div>' +
      btn("lab", "残局 40", teaching ? "" : "on") +
      btn("teach", "教学 10", teaching ? "on" : "") +
      "</div>" +
      (teaching
        ? '<div class="chapters">' +
          lessons
            .map((l, i) => btn("lesson:" + i, "<b>" + pad(i + 1) + "</b> " + l))
            .join("") +
          "</div>"
        : "<div>" +
          ["初级", "中级", "高级", "大师"]
            .map((n, i) => btn("tab:" + i, n, i === tab ? "on" : ""))
            .join("") +
          "</div>" +
          [0, 1]
            .map((j) => {
              let offset = tab * 10 + j * 5;
              return (
                "<h2>" +
                puzzles[offset].topic +
                "</h2>" +
                puzzles
                  .slice(offset, offset + 5)
                  .map((_, i) =>
                    btn(
                      "puzzle:" + (offset + i),
                      "<b>" + pad(offset + i + 1) + "</b>",
                      stats.clear[offset + i] ? "on" : "",
                    ),
                  )
                  .join("")
              );
            })
            .join("")) +
      "</section><section>" +
      (opt[3] ? '<div class="poster"></div>' : "") +
      '<div class="bubble">' +
      esc(actor.name) +
      " / " +
      (teaching
        ? "跟着箭头，亲手完成每一步。"
        : "任意挑一题。黄色编号已通关。") +
      "</div></section></article>",
  );
  picture($(".poster"), teaching ? 2 : 6);
}
function training(n) {
  if (n >= 3) return puzzles[examples[n]];
  let size = [4, 4, 1],
    board = [-1, 1, 0, 0, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0];
  let initial = Array(16).fill(-2);
  if (n > 0) for (let i of [1, 2, 4, 5, 6, 8, 9, 10]) initial[i] = board[i];
  if (n === 2) {
    initial[0] = -1;
    initial[10] = -2;
  }
  return { size, board, initial, topic: lessons[n] };
}
function practice(index, chapter = null) {
  let t = chapter == null ? puzzles[index] : training(chapter);
  launch(
    t,
    chapter == null
      ? "残局 " + pad(index + 1) + " · " + t.topic
      : "教学 · " + lessons[chapter],
    index,
    chapter,
  );
}
function launch(t, name, index = null, chapter = null, branch = false) {
  run(false, { t, name, index, chapter, branch });
}
function coord(p) {
  return "(" + ((p % g.w) + 1) + "," + (1 + Math.floor(p / g.w)) + ")";
}
const ops = {
  open: "左击",
  flag: "右击插旗",
  undo: "右击撤旗",
  chord: "双击",
  hint: "提示",
};
function explain(a) {
  return a.why + "。" + ops[a.k] + coord(a.p);
}
function instruction() {
  if (phase !== "live" || lesson == null) return;
  let a = walkthrough(g, b, v)?.[0];
  if (!tape.actions.some((x) => x.k !== "hint")) {
    if (lesson === 0)
      a = { k: "open", p: 15, why: "新局首击安全，零格会自动展开相邻格" };
    if (lesson === 1)
      a = { k: "flag", p: 0, why: "数字 1 周围只有左上角未翻，必有一雷" };
    if (lesson === 2)
      a = { k: "chord", p: 5, why: "双击旗数与数字相同的格子，可展开余下邻格" };
  }
  if (!a) return;
  guide = a;
  let el = $("#board").children[a.p];
  el.classList.add("target");
  if (a.k === "chord" || a.k === "flag")
    for (let p of g.adj[a.p]) $("#board").children[p].classList.add("around");
  say(1, (!tape.actions.length ? notes[lesson] + " " : "") + explain(a), true);
}
function answer() {
  let steps = walkthrough(g, b, v);
  if (!steps) {
    say(1, "请撤销错误标记后重试。", true);
    return;
  }
  let d = document.createElement("dialog");
  d.innerHTML =
    "<h2>解题手记　/　" +
    steps.length +
    " 步</h2><p>" +
    notes[[1, 3, 4, 5, 6, 7, 8, 9][Math.floor(task / 5)]] +
    "</p>" +
    steps
      .map((a, i) => "<p>" + pad(i + 1) + "　" + explain(a) + "</p>")
      .join("") +
    "<p>全部雷位　" +
    Array.from(b.keys())
      .filter((i) => b[i] < 0)
      .map(coord)
      .join(" ") +
    "</p><button>返回棋盘</button>";
  root.append(d);
  d.querySelector("button").onclick = () => d.remove();
  d.showModal();
}
function fresh() {
  if (lesson != null) return practice(null, lesson);
  if (task != null) return practice(task);
  run();
}
function watch(t) {
  stop();
  saveTape("中断");
  film = t;
  reveal = false;
  playing = false;
  g = grid(...t.size);
  phase = "film";
  scene(
    "film",
    '<div class="desk"><div class="hud"><b id="remaining"></b><strong>' +
      esc(t.name) +
      '</strong><b id="time"></b></div><div class="zone"><div id="board">' +
      "<i></i>".repeat(g.n) +
      '</div></div><input type="range" id="seek" min="0" max="' +
      t.actions.length +
      '"></div><aside><b class="word">REPLAY // 02</b><div id="talk"></div><div class="controls">' +
      [
        "prev",
        "toggle",
        "next",
        "speed",
        "before",
        "map",
        "inspect",
        "retry",
        "export",
        "history",
      ]
        .map((a, i) =>
          btn(
            a,
            [
              "上一步",
              "播放",
              "下一步",
              rate + " ×",
              "失败前",
              "完整雷盘",
              "推理分析",
              "从此重试",
              "导出 JSON",
              "返回档案",
            ][i],
          ),
        )
        .join("") +
      "</div></aside>",
  );
  $("#seek").oninput = (e) => seek(+e.target.value);
  resize();
  seek(0);
}
function halt() {
  clearTimeout(timer);
  playing = false;
  if (page === "film") $("[data-a=toggle]").textContent = "播放";
}
function seek(i, auto = false) {
  if (!auto) halt();
  pos = Math.min(film.actions.length, Math.max(0, i));
  for (let el of $("#board").children) {
    el.onmouseenter = null;
    el.title = "";
  }
  let s = snapshot(film, pos);
  v = s.v;
  b = s.b;
  hit = s.result.hit;
  paint();
  $("#seek").value = pos;
  let a = film.actions[pos - 1];
  $("#time").textContent = score(a?.t || 0);
  $("#talk").textContent =
    pos +
    " / " +
    film.actions.length +
    "　" +
    (a ? ops[a.k] + (a.p >= 0 ? coord(a.p) : "") : "初始局面");
  if (hit != null) $("#board").children[hit].classList.add("hit");
  if (reveal)
    b.forEach((x, j) => {
      if (x < 0) $("#board").children[j].className = "mine";
    });
  if (a?.p >= 0) $("#board").children[a.p].classList.add("target");
  if (auto) schedule();
}
function schedule() {
  clearTimeout(timer);
  if (pos === film.actions.length) return halt();
  playing = true;
  $("[data-a=toggle]").textContent = "暂停";
  timer = setTimeout(
    () => seek(pos + 1, true),
    Math.max(
      35,
      (film.actions[pos].t - (film.actions[pos - 1]?.t || 0)) / rate,
    ),
  );
}
function inspect() {
  seek(pos);
  let { choices, proof } = deduction(g, v),
    all = [...proof, ...choices.filter((x) => !x.mine)];
  for (let a of all) {
    let el = $("#board").children[a.p];
    el.classList.add(a.mine ? "danger" : "safe");
    el.title = a.why;
    el.onmouseenter = () => ($("#talk").textContent = coord(a.p) + " " + a.why);
  }
  $("#talk").textContent = all.length
    ? "红框为雷，青框安全。悬停查看依据。"
    : "未找到确定步骤。";
}
function retry() {
  halt();
  if (pos === film.actions.length && ["胜利", "失败"].includes(film.result))
    seek(pos - 1);

  if (v.filter((x) => x >= 0).length === g.n - g.m) return;
  launch(
    { ...film, initial: [...v] },
    "复练 · " + film.name.slice(-22),
    null,
    null,
    true,
  );
  if (v.every((x) => x < 0)) say(0, "固定原盘，首格不会重新布雷。", true);
}
function extra(code) {
  let [k, num] = code.split(":"),
    i = +num;
  let f = {
    cast: () => {
      if (num) {
        prefs.id = catalog.cast[i].id;
        prefs.skin = 0;
        choose();
      }
      mood = 1;
      wardrobe();
    },
    wear: () => {
      prefs.skin = i;
      choose();
      mood = 6;
      wardrobe("dress");
    },
    face: () => {
      mood = i;
      wardrobe(
        [
          "new",
          "hello",
          "hint",
          "idle",
          "few",
          "chain",
          "fast",
          "touch",
          "losses",
          "win",
          "lose",
          "idle",
        ][i],
      );
    },
    zoom,
    line: () => wardrobe("touch"),
    mods: manager,
    folder: () => library.folder(),
    reset: () => reload(true),
    reload: () => reload(false),
    sound: () => sample(num),
    history: archive,
    stats: report,
    old: historyPage,
    lab: () => lab(),
    teach: () => lab(true),
    tab: () => {
      tab = i;
      lab();
    },
    lesson: () => practice(null, i),
    puzzle: () => practice(i),
    answer,
    film: () => watch(films[i]),
    review: () => watch(tape),
    prev: () => seek(pos - 1),
    next: () => seek(pos + 1),
    map: () => {
      reveal = !reveal;
      seek(pos);
    },
    toggle: () => {
      if (playing) return halt();
      if (pos === film.actions.length) seek(0);
      schedule();
    },
    speed: () => {
      rate = rate === 8 ? 0.5 : rate * 2;
      $("[data-a=speed]").textContent = rate + " ×";
      if (playing) schedule();
    },
    before: () => seek(film.result === "失败" ? film.actions.length - 1 : 0),
    retry,
    inspect,
    export: async () => {
      halt();
      try {
        if (await library.export(film)) $("#talk").textContent = "已导出";
      } catch {
        $("#talk").textContent = "导出失败，请检查写入权限。";
      }
    },
  };
  if (f[k]) {
    f[k]();
    return true;
  }
}
