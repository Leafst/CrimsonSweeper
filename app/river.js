// Story progress is independent of leaderboard statistics and replay data.
const chapters = [
  [
    0,
    "靠窗的空位",
    "初识",
    "风把一张画满红圈的地图吹到了你脚边。",
    "谢谢你捡回来。我叫澪。这些圈？是可以坐下来歇脚的地方。你愿意帮我试试第一张长椅吗？",
    ["靠河那头吧。", "好，我坐外侧。你留心看，桥底下有只白鹭。"],
    [
      "想坐树荫下。",
      "那得等一等。三点过后，梧桐的影子才会移过来。正好够玩一局。",
    ],
  ],
  [
    1,
    "漏掉的一站",
    "相识",
    "地图上，从车站到图书馆的路被橡皮擦得很薄。",
    "我爸膝盖不好。上次他说图书馆太远，我才发现，整条街连一把椅子都没有。我想画一条他能走完的路。",
    ["从面包店绕过去呢？", "对呀，那边有个矮台阶。明天我去量一下高度。"],
    [
      "我陪你再走一遍。",
      "那我带卷尺，你帮我拿着地图。风大的时候我总是少一只手。",
    ],
  ],
  [
    3,
    "桥下的雨",
    "熟悉",
    "雨点敲在桥面上。澪把地图卷进外套，肩头湿了一小块。",
    "找到第三张了。就是……下雨的时候，只有中间这一小段是干的。",
    ["那就挤一挤。", "你往这边一点。嗯……刚才是我心跳的声音，别找了。"],
    ["我的外套借你垫。", "会弄湿的。你拿着这半边，我们把它撑起来吧。"],
  ],
  [
    5,
    "背面的铅笔字",
    "牵挂",
    "她父亲发来一张借书证的照片。地图背面，多了一行很小的字。",
    "他自己走到了，还借了本推理小说。可我最近画了好多根本不顺路的长椅。你知道为什么吗？",
    ["因为那里的风景好？", "也对。尤其是你坐在风景里的时候。"],
    ["因为还想和我一起走？", "……你都知道了，还让我一个人找这么久的借口。"],
  ],
  [
    8,
    "两个人的图例",
    "心意",
    "澪把两支红铅笔并排放在窗台。街对面，路灯一盏接一盏地亮起来。",
    "地图印好了，明天送去图书馆。还有件私心没画进去。我喜欢你。以后我们出门，能叫它约会吗？",
    [
      "好。第一次约会就定在明天。",
      "说好了。那我明天可以理直气壮地牵你的手了。",
    ],
    ["我也喜欢你。今天就算吧。", "那等一下……我想把今天的日期写在这张图上。"],
  ],
  [
    12,
    "留一处空白",
    "恋人",
    "图书馆里，第一批地图已经取完。有人寄来一封信，说照着它走到了久违的河边。",
    "第二版我想留一块空白，让大家添上自己喜欢的地方。至于我们那张……想在上面写点什么？",
    ["走累了就回家。", "嗯。回去的路我记得，厨房还留了两块小蛋糕。"],
    [
      "这里永远有你的位子。",
      "那我也写一句。无论走多远，旁边那个位置都是你的。",
    ],
  ],
];
const river = JSON.parse(localStorage.river || '{"games":0,"answers":[]}');
const riverReady = () =>
  river.games >= (chapters[river.answers.length]?.[0] ?? Infinity);
const storeRiver = () => (localStorage.river = JSON.stringify(river));
function advanceRiver() {
  river.games++;
  storeRiver();
}
function bond() {
  return ["初见", "相识", "熟悉", "牵挂", "暧昧", "恋人", "恋人"][
    river.answers.length
  ];
}
function chapterLabel() {
  const n = river.answers.length;
  return n === chapters.length
    ? "全篇回顾"
    : riverReady()
      ? "新故事 · " + chapters[n][1]
      : "再完成 " + (chapters[n][0] - river.games) + " 局";
}
function hello() {
  const h = new Date().getHours();
  if (!river.answers.length) return "你好，我是澪。窗边还有一个空位。";
  if (river.answers.length === 6)
    return river.answers[5]
      ? "在你旁边，还是我最喜欢的位置。"
      : "蛋糕我留了一半。吃完我们再出门吧。";
  if (river.answers.length >= 5)
    return h >= 22 || h < 6
      ? "最后一局，打完一起去睡吧。"
      : "你来啦。今天也要坐得离我近一点。";
  if (river.answers.length === 1)
    return river.answers[0]
      ? "我看过时间了，树荫刚好能遮住两个人。"
      : "你上次选的河边，今天又有白鹭了。";
  if (river.answers.length === 3 && h >= 12 && h < 18)
    return river.answers[2]
      ? "那天的外套晾干了，还带着一点雨的味道。"
      : "今天带伞了。要是又下雨……还是一起撑吧。";
  return h < 6
    ? "还没睡呀。把台灯调暗一点吧。"
    : h < 12
      ? "早呀。趁面包还热，先吃一口？"
      : h < 18
        ? "下午好。来看看我今天画的新路线？"
        : "灯给你留着呢。今天过得怎么样？";
}
let touchIndex = 0;
function riverTouch(event) {
  audio();
  fx("tap");
  lastTalk = Date.now();
  const r = $(".hero").getBoundingClientRect();
  const y = event ? (event.clientY - r.top) / r.height : 0.5;
  if (y < 0.14) {
    picture($(".hero"), 3);
    if (opt[4]) $(".bubble").textContent = "帽子又歪了？等一下，别笑。";
    return;
  }
  const k = y < 0.32 ? 0 : 1 + (touchIndex++ % 2);
  picture($(".hero"), [3, 6, 7][k]);
  if (opt[4])
    $(".bubble").textContent = [
      "这两个发夹？刚好是地图上那座桥的颜色。",
      riverReady()
        ? "有件事想跟你说。一起翻翻长椅地图吧？"
        : "要不要比一比，谁先找到能坐下来的地方？",
      river.answers.length >= 5
        ? "手给我。嗯，暖和多了。"
        : "再看下去，下一局就轮到你先开了。",
    ][k];
}
function riverHome() {
  const items = [
    ["select", "开始游戏", "EXPLORE"],
    ["journal", "长椅地图", chapterLabel()],
    ["lab", "挑战课堂", "TRAINING"],
    ["cast", "搭档档案", "MIO"],
    ["history", "战绩回放", "RECORDS"],
    ["settings", "系统设置", "OPTIONS"],
  ];
  scene(
    "home",
    `<div class="sun"></div><section class="mast"><div class="kicker">MIO　 /　 THE UNFINISHED MAP</div><h1><span>澪</span>与未完的地图</h1><svg class="flight" viewBox="0 0 160 85" aria-hidden="true"><path d="M0 81Q60 75 94 35" fill="none" stroke="white" stroke-width="2" stroke-dasharray="4 6"/><path d="M72 17 156 2 98 49 100 29Z" fill="white"/><path d="M100 29 156 2 106 33 98 49Z" fill="#00b6ff"/></svg></section>
 <nav>${items.map(([a, n, t], i) => btn(a, "<b>" + pad(i + 1) + "</b><span>" + n + "</span><small>" + t + "</small>", a === "journal" && riverReady() ? "unread" : "")).join("")}</nav>
 ${opt[3] ? '<div class="hero" role="button" tabindex="0" aria-label="和澪聊天"></div>' : ""}
 ${opt[4] ? '<section class="greeting"><strong>澪　 <small>MIO</small></strong><div class="bubble"></div></section>' : ""}
 <div class="bar">↑ ↓ 选择　↵ 确认　 F11 全屏</div>${btn("quit", "退出　×", "leave")}`,
  );
  root.insertAdjacentHTML(
    "beforeend",
    btn(
      "views",
      '<b>SCENE</b>　<span class="viewLabel">' +
        sceneLabel("home") +
        "</span>　⇄",
      "chooseView",
    ),
  );
  const selectStop = (b) => {
    $("nav .current")?.classList.remove("current");
    b.classList.add("current");
  };
  $("nav").addEventListener("focusin", (e) =>
    selectStop(e.target.closest("button")),
  );
  selectStop($("nav button"));
  $("nav button").focus();
  $("nav").onpointermove = (e) => {
    const b = e.target.closest("button");
    if (b && document.activeElement !== b) b.focus({ preventScroll: true });
  };
  if ($(".bubble")) $(".bubble").textContent = hello();
  if ($(".hero")) {
    picture($(".hero"), 1);
    $(".hero").onclick = riverTouch;
    $(".hero").onkeydown = (e) => {
      if (e.key === "Enter" || e.key === " ") riverTouch();
    };
  }
}
function storyButton() {
  const b = document.createElement("button");
  b.dataset.a = "journal";
  b.textContent = chapterLabel();
  return b;
}
let reading = -1;
function journalExit() {
  if (reading >= 0) journal();
  else home();
}
function journal(i = -1, answer) {
  reading = i;
  const n = river.answers.length;
  let html;
  if (i < 0) {
    html =
      `<div class="kicker">RIVERSIDE　 /　 ${pad(n)} · 06</div><h2>长椅地图</h2><p>和澪走过的路　 ·　 ${bond()}　 /　 普通对局 ${river.games} 局</p>` +
      chapters
        .map(
          ([at, name], j) =>
            `<button data-a="read:${j}" ${j > n || at > river.games ? "disabled" : ""}><span>${pad(j + 1)}　${name}</span><small>${j < n ? "回顾" : at > river.games ? "还需 " + (at - river.games) + " 局" : j === n ? "翻开　→" : "待续"}</small></button>`,
        )
        .join("") +
      "<p>完成普通对局即可推进，胜负都算。按顺序阅读手记。</p>";
  } else {
    let [, title, tag, setting, line, ...choices] = chapters[i];
    const pick = answer ?? river.answers[i];
    html =
      `<div class="kicker">PAGE　${pad(i + 1)}　 /　 ${tag}</div><h2>${title}</h2><p>${setting}</p><h3>澪</h3><div class="line">${line}</div>` +
      (pick == null
        ? choices.map(([text], j) => btn("reply:" + j, text)).join("")
        : `<p>你　 /　${choices[pick][0]}</p><div class="line">${choices[pick][1]}</div>` +
          btn("journal", "收好手记　→"));
  }
  const cg = opt[3] && illustrations[i];
  scene(
    "journal",
    `<div class="sheet">${html}</div>${cg ? btn("memory", "欣赏插画　⛶", "openCG") : opt[3] ? '<div class="hero"></div>' : ""}${(i < 0 ? btn("album", "插画图鉴　 /　 ALBUM", "openCG") : "") + btn("backRiver", i < 0 ? "返回主页" : "返回目录", "leave")}`,
  );
  picture($(".hero"), i < 0 ? 1 : i >= 3 ? 7 : answer == null ? 2 : 6);
  root.dataset.chapter = String(i);
  if (cg) {
    root.classList.add("artPage");
    root.style.backgroundImage = "url(art/" + cg + ".png)";
  }
  (
    $('.sheet [data-a="read:' + n + '"]:enabled') ||
    $(".sheet button:not(:disabled)")
  )?.focus({ preventScroll: true });
}
function riverAction(a) {
  let [k, s] = a.split(":"),
    i = Number(s);
  if (k === "album") album();
  else if (k === "celebrate") viewMemory(victoryIndex, true);
  else if (k === "views") openViews();
  else if (k === "memory") viewMemory();
  else if (k === "journal") journal();
  else if (k === "backRiver") journalExit();
  else if (
    k === "read" &&
    chapters[i] &&
    i <= river.answers.length &&
    chapters[i][0] <= river.games
  )
    journal(i);
  else if (
    k === "reply" &&
    reading === river.answers.length &&
    riverReady() &&
    [0, 1].includes(i)
  ) {
    river.answers.push(i);
    storeRiver();
    fx("story");
    journal(reading, i);
  } else if (k === "quiet") {
    prefs.quiet = !prefs.quiet;
    choose();
    companionTools();
    if (!$("#talk").dataset.notice && lesson == null)
      $("#talk").textContent = prefs.quiet || !opt[4] ? "" : "好，我们接着聊。";
  } else return false;
  return true;
}
function companionTools() {
  $(".word").innerHTML =
    "澪 <small> / " +
    bond() +
    "</small>" +
    btn("quiet", prefs.quiet ? "安静中" : "陪伴中");
  $(".word button").setAttribute("aria-pressed", String(!!prefs.quiet));
  $(".word button").title = "切换安静陪伴，保留提示和教学";
}
function updateRoute() {
  const route = $("#route");
  if (!route) return;
  const open = v.reduce((n, x) => n + (x >= 0), 0),
    total = g.n - g.m;
  route.innerHTML = `<span>已踏勘　${open} / ${total}</span><progress value="${open}" max="${total}"></progress>`;
}
function gameLine(key) {
  if (key === "first" && river.answers.length >= 3)
    return "老规矩，第一步你来，下一步一起想。";
  if (key === "touch" && river.answers.length >= 5)
    return "在呢。玩完这局去河边约会，好不好？";
  if (key === "idle" && stats.loss >= 2)
    return "歇一下也好。你看，窗帘被风吹起来了。";
  if (key === "new" && records.run >= 2)
    return "已经连赢 " + records.run + " 局了。这局也慢慢来。";
  return quote(key);
}
function afterGame(event) {
  if (replay) return quote(event);
  if (phase === "win" && !used && event === "win")
    return "一次提示都没用。我都忘了喝茶。";
  if (phase === "lose" && v.filter((x) => x >= 0).length / (g.n - g.m) > 0.9)
    return "差一点就到终点了。一起回看最后几步吧？";
  return quote(event);
}
