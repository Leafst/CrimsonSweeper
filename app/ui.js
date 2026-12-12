const $ = (s) => document.querySelector(s),
  root = $("main");
let opt = JSON.parse(localStorage.opt || "[true,true,true,true,true]"),
  records = JSON.parse(
    localStorage.records ||
      '{"wins":0,"total":0,"run":0,"best":0,"times":{},"log":[]}',
  );
const names = ["初级", "中级", "高级", "专家", "自定义"],
  levels = ["经典", "休闲", "进阶", "大师"],
  sizes = [
    [9, 9, 10],
    [16, 16, 40],
    [30, 16, 99],
    [30, 24, 150],
    [12, 12, 22],
  ];
let mode = 1,
  diff = 0,
  page,
  g,
  v,
  b,
  start,
  worker,
  phase,
  elapsed,
  stamp,
  replay,
  stage,
  hit,
  used;
const btn = (a, l, c = "") =>
    '<button class="' + c + '" data-a="' + a + '">' + l + "</button>",
  pad = (x) => String(x).padStart(2, "0"),
  clock = (ms) =>
    pad(Math.floor(ms / 60000)) + ":" + pad(Math.floor(ms / 1000) % 60),
  score = (ms) => clock(ms) + "." + Math.floor((ms % 1000) / 100);
const tag = (i) => levels[mode] + " · " + names[i] + " " + sizes[i].join("×");
function scene(p, html) {
  page = p;
  root.className = p;
  root.innerHTML = html;
  document.body.className = opt[2] ? "" : "still";
}
function home() {
  stop();
  scene(
    "home",
    '<div class="slash"></div>' +
      (opt[3]
        ? '<img class="hero" src="art/rei.png">'
        : '<strong class="ghost">CS</strong>') +
      '<section class="brand"><img src="art/logo.png"><em>CRIMSON SWEEPER</em></section><nav>' +
      ["开始游戏", "战绩档案", "系统设置", "退出游戏"]
        .map((n, i) =>
          btn(
            ["select", "history", "settings", "quit"][i],
            "<small>0" +
              (i + 1) +
              "</small>" +
              n +
              "<b>" +
              ["PLAY", "RECORDS", "OPTIONS", "EXIT"][i] +
              "</b>",
          ),
        )
        .join("") +
      "</nav><footer>CS / 01　 ★　 OFFLINE EDITION <span>F11　全屏　　↑ ↓　选择　　ENTER　确认</span></footer>",
  );
  $("nav button").focus();
}
function head(c, e) {
  return (
    "<header><h1>" +
    c +
    " <b>" +
    e +
    "</b></h1>" +
    btn("home", "返回　ESC") +
    "</header>"
  );
}
function select() {
  scene(
    "select",
    head("作战选择", "MISSION SELECT") +
      '<article><section class="modes">' +
      btn("t1", "<b>NO GUESS</b>无猜模式", mode ? "on" : "") +
      btn("t0", "<b>CLASSIC</b>经典模式", !mode ? "on" : "") +
      '<div class="tiers">' +
      (mode
        ? [1, 2, 3]
            .map((i) => btn("t" + i, levels[i], mode === i ? "on" : ""))
            .join("")
        : "") +
      "</div><p>" +
      [
        "随机布雷，僵局时相信你的直觉。",
        "基础数字与简单差集推理。",
        "需要重叠约束、连续差集或全局计数。",
        "必须动用分区枚举，排除矛盾解。",
      ][mode] +
      "</p>" +
      btn("play", "出击　 /　 START　▶", "go") +
      '</section><section class="sizes">' +
      sizes
        .map(([x, y, m], i) =>
          btn(
            "d" + i,
            "<b>0" +
              (i + 1) +
              "</b>" +
              names[i] +
              "<span>" +
              x +
              " × " +
              y +
              "　/　" +
              m +
              " 雷</span><small>BEST　" +
              (records.times[tag(i)] != null
                ? score(records.times[tag(i)])
                : "--:--") +
              "</small>",
            i === diff ? "on" : "",
          ),
        )
        .join("") +
      '<div class="custom">' +
      (diff === 4
        ? ["宽", "高", "雷"]
            .map(
              (n, i) =>
                n +
                ' <input type="number" min="' +
                (i === 2 ? 1 : 4) +
                '" max="' +
                [40, 30, 1199][i] +
                '" value="' +
                sizes[4][i] +
                '">',
            )
            .join("　")
        : "左键翻开　 /　右键标记　 /　双击数字展开") +
      "</div></section></article>",
  );
}
document.oninput = () => {
  if (page !== "select" || diff !== 4) return;
  let [w, h, m] = Array.from(
    document.querySelectorAll("input"),
    (e) => e.valueAsNumber,
  );
  if (
    [w, h, m].every(Number.isInteger) &&
    w >= 4 &&
    w <= 40 &&
    h >= 4 &&
    h <= 30 &&
    m >= 1 &&
    m < w * h
  ) {
    sizes[4] = [w, h, m];
    $(".sizes .on span").textContent = w + " × " + h + "　/　" + m + " 雷";
    $(".sizes .on small").textContent =
      "BEST　" +
      (records.times[tag(4)] != null ? score(records.times[tag(4)]) : "--:--");
  }
};
function settings() {
  scene(
    "settings",
    head("系统设置", "OPTIONS") +
      '<article class="paper">' +
      [
        "背景音乐　 BGM",
        "游戏音效　 SFX",
        "动态效果　 MOTION",
        "角色立绘　 PARTNER",
        "互动台词　 VOICE TEXT",
      ]
        .map((n, i) =>
          btn(
            "o" + i,
            n + "<b>" + (opt[i] ? "ON" : "OFF") + "</b>",
            opt[i] ? "on" : "",
          ),
        )
        .join("") +
      "</article>",
  );
}
function historyPage() {
  let r = records;
  scene(
    "history",
    head("战绩档案", "ARCHIVE") +
      '<article class="paper"><h2>完成 ' +
      r.total +
      "　 胜率 " +
      ((100 * r.wins) / (r.total || 1)).toFixed(1) +
      "%　 连胜 " +
      r.run +
      "　 最高连胜 " +
      r.best +
      '</h2><div class="logs">' +
      (r.log
        .map(
          ([date, name, time, win]) =>
            "<p><b>" +
            (win ? "CLEAR" : "LOST") +
            "</b>　" +
            date +
            "　　" +
            name +
            "<span>" +
            score(time) +
            "</span></p>",
        )
        .join("") || "尚无结算记录。重玩不计入战绩。") +
      "</div></article>",
  );
}
function stop() {
  worker?.terminate();
  worker = null;
}
function run(again = false) {
  stop();
  replay = again;
  if (!again) {
    g = grid(...sizes[diff]);
    b = null;
  }
  elapsed = 0;
  stage = 0;
  hit = null;
  used = false;
  v = new Int8Array(g.n).fill(-2);
  phase = "ready";
  scene(
    "game",
    '<div class="desk"><div class="hud"><b id="remaining"></b><strong>' +
      names[diff] +
      "　/　" +
      (mode ? "无猜 · " : "") +
      levels[mode] +
      (again ? "　重玩" : "") +
      '</strong><b id="time">00:00</b></div><div class="zone"><div id="board">' +
      "<i></i>".repeat(g.n) +
      '</div></div><div class="help">左键 翻开　　 右键 插旗　　 双击 展开　　 F11 全屏</div></div><aside><b class="word">REI <span>//</span> 01</b>' +
      (opt[3] ? '<div class="face"></div>' : "") +
      '<div id="talk"></div><div class="controls">' +
      btn("hint", "提示　 H") +
      btn("new", "新局　 F2") +
      btn("pause", "暂停　 ESC") +
      btn("select", "更换模式") +
      '</div></aside><div id="overlay"></div>',
  );
  resize();
  paint();
  say(0, "第一步，你来选。");
  let board = $("#board");
  board.onmousedown = (e) => {
    let i = Array.prototype.indexOf.call(board.children, e.target);
    if (i < 0 || !["ready", "live"].includes(phase)) return;
    if (e.button === 2) {
      stop();
      if (v[i] < 0) {
        v[i] = v[i] === -1 ? -2 : -1;
        paint();
        fx("flag");
      }
    } else if (e.button === 0) {
      if (v[i] === -2) {
        if (phase === "ready") generate(i);
        else move([i]);
      } else if (e.detail === 2 && v[i] > 0) move(chord(g, v, i));
    }
  };
  if (again) begin();
}
function resize() {
  if (page !== "game") return;
  let zone = $(".zone"),
    size = Math.floor(
      Math.min(
        zone.clientWidth / g.w,
        zone.clientHeight / g.h,
        innerHeight * 0.083,
      ),
    );
  $("#board").style.cssText =
    "--s:" + size + "px;grid-template-columns:repeat(" + g.w + ",var(--s))";
}
onresize = resize;
function generate(i) {
  start = i;
  phase = "wait";
  const msg = (n) =>
    ($("#overlay").innerHTML =
      "<section><h2>正在验证雷盘　#" +
      n +
      "</h2>" +
      btn("new", "取消　F2") +
      "</section>");
  msg(1);
  worker = new Worker("worker.js");
  worker.onmessage = ({ data: d }) => {
    if (d.fail) {
      run();
      say(1, "未找到匹配盘，请调整参数或首格。", true);
    } else if (d.b) {
      b = d.b;
      stop();
      begin();
    } else msg(d.i);
  };
  worker.onerror = () => {
    run();
    say(1, "生成异常，请重试。", true);
  };
  worker.postMessage({ g, s: i, t: mode });
}
function begin() {
  $("#overlay").innerHTML = "";
  phase = "live";
  stamp = performance.now();
  move([start]);
}
function now() {
  return elapsed + (phase === "live" ? performance.now() - stamp : 0);
}
function say(i, line, force = false) {
  if ($(".face"))
    $(".face").style.backgroundPosition =
      (i % 3) * 50 + "% " + (i >= 3 ? "100%" : "0%");
  $("#talk").textContent = opt[4] || force ? line : "";
}
function move(targets) {
  if (!targets.length) return;
  stop();
  let r = openCells(g, b, v, targets);
  hit = r.hit;
  if (r.win || hit != null) {
    elapsed = now();
    phase = r.win ? "win" : "lose";
    if (!replay) {
      let a = records;
      a.total++;
      a.run = r.win ? a.run + 1 : 0;
      a.best = Math.max(a.best, a.run);
      if (r.win) {
        a.wins++;
        a.times[tag(diff)] = Math.min(a.times[tag(diff)] ?? Infinity, elapsed);
      }
      a.log.unshift([
        new Date().toLocaleDateString(),
        tag(diff) + (used ? " · 提示" : ""),
        elapsed,
        r.win,
      ]);
      a.log.length = Math.min(100, a.log.length);
      localStorage.records = JSON.stringify(a);
    }
    paint();
    fx(phase);
    say(r.win ? 4 : 5, r.win ? "漂亮！" : "就差那么一点。");
    endScreen();
    return;
  }
  paint();
  fx("open");
  let progress = v.filter((x) => x >= 0).length / (g.n - g.m),
    s = progress > 0.84 ? 3 : progress > 0.55 ? 2 : 1;
  if (stage !== s || used)
    say(
      [0, 0, 1, 3][s],
      [
        "",
        "看数字，别靠运气。",
        "交叉的地方，再看一眼。",
        "收尾了，别得意太早。",
      ][s],
    );
  stage = s;
  if (opt[2])
    r.opened.forEach((i, j) =>
      $("#board").children[i].animate([{ opacity: 0.35 }, { opacity: 1 }], {
        duration: 125,
        delay: Math.min(j * 3, 95),
      }),
    );
}
function paint() {
  let flags = 0;
  v.forEach((x, i) => {
    let el = $("#board").children[i];
    if (x === -1) flags++;
    el.className =
      phase === "lose" && b[i] < 0
        ? i === hit
          ? "mine hit"
          : "mine"
        : phase === "lose" && x === -1
          ? "wrong"
          : x === -1 || (phase === "win" && x < 0)
            ? "flag"
            : x === -2
              ? "closed"
              : "n" + x;
    el.textContent = x > 0 ? x : "";
  });
  $("#remaining").textContent = "MINES　" + (phase === "win" ? 0 : g.m - flags);
}
function endScreen() {
  let win = phase === "win";
  $("#overlay").innerHTML =
    '<section class="result ' +
    phase +
    '">' +
    (opt[3] ? '<div class="face"></div>' : "") +
    "<div><b>" +
    (win ? "VICTORY" : "GAME OVER") +
    "</b><h2>" +
    (win ? "雷区清空" : "行动失败") +
    "　" +
    score(elapsed) +
    "</h2>" +
    btn("new", "新局 F2") +
    btn("again", "重玩") +
    btn("review", "复盘") +
    btn("home", "主页") +
    "</div></section>";
}
function pause() {
  if (phase === "live" || phase === "ready") {
    elapsed = now();
    phase = "pause";
    $("#overlay").innerHTML =
      "<section><h2>暂 停　 /　 PAUSE</h2>" +
      btn("pause", "继续 ESC") +
      btn("new", "新局 F2") +
      (b ? btn("again", "重玩") : "") +
      btn("home", "主页") +
      "</section>";
  } else if (phase === "pause") {
    phase = b ? "live" : "ready";
    stamp = performance.now();
    $("#overlay").innerHTML = "";
  }
}
function requestHint() {
  if (phase === "ready") {
    say(0, "任选一格，首击安全。", true);
    return;
  }
  if (phase !== "live") return;
  stop();
  paint();
  used = true;
  worker = new Worker("worker.js");
  worker.onmessage = ({ data: { hint: a } }) => {
    stop();
    if (!a) {
      say(2, "当前没有找到确定步骤。", true);
      return;
    }
    $("#board").children[a.p].classList.add("mark");
    say(
      1,
      a.why +
        "。黄框" +
        (a.mine ? "必为雷。" : v[a.p] === -1 ? "旗子插错了。" : "可安全翻开。"),
      true,
    );
    fx("hint");
  };
  worker.postMessage({ g, v });
}
setInterval(() => {
  if (page === "game") $("#time").textContent = clock(now());
}, 150);
function act(a) {
  audio();
  fx("tap");
  if (/^t\d/.test(a)) {
    mode = +a[1];
    select();
  } else if (/^d\d/.test(a)) {
    diff = +a[1];
    select();
  } else if (/^o\d/.test(a)) {
    opt[a[1]] = !opt[a[1]];
    localStorage.opt = JSON.stringify(opt);
    audio();
    settings();
  } else if (a === "play") {
    if (diff === 4) {
      let [x, y, m] = Array.from(
        document.querySelectorAll("input"),
        (e) => e.valueAsNumber,
      );
      if (
        ![x, y, m].every(Number.isInteger) ||
        x < 4 ||
        x > 40 ||
        y < 4 ||
        y > 30 ||
        m < 1 ||
        m >= x * y
      ) {
        $(".modes p").textContent = "宽 4–40，高 4–30，雷数至少 1 且小于格数。";
        return;
      }
      sizes[4] = [x, y, m];
    }
    run();
  } else
    ({
      home,
      select: () => {
        stop();
        select();
      },
      history: historyPage,
      settings,
      quit: () => window.close(),
      hint: requestHint,
      pause,
      new: () => run(),
      again: () => run(true),
      review: () => {
        $("#overlay").innerHTML = "";
        $(".controls").innerHTML =
          btn("again", "重玩") +
          btn("new", "新局 F2") +
          btn("home", "主页") +
          btn("select", "更换模式");
      },
    })[a]?.();
}
document.onclick = (e) => {
  let a = e.target.closest("button")?.dataset.a;
  if (a) act(a);
};
document.oncontextmenu = (e) => e.preventDefault();
document.onkeydown = (e) => {
  if (e.repeat) return;
  if (page === "home" && ["ArrowUp", "ArrowDown"].includes(e.key)) {
    let list = [...document.querySelectorAll("nav button")];
    list[
      (list.indexOf(document.activeElement) + (e.key === "ArrowUp" ? 3 : 1)) % 4
    ].focus();
  }
  if (e.key === "Escape") {
    if (page === "game") {
      if (phase === "wait") run();
      else if (["win", "lose"].includes(phase)) home();
      else pause();
    } else home();
  }
  if (page === "game") {
    if (e.key === "F2") run();
    if (e.code === "KeyH") requestHint();
  }
};
window.onblur = () => {
  if (page === "game" && phase === "live") pause();
};
home();
