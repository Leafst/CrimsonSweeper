const esc = (s) =>
  String(s)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
const actor = {
  name: "澪",
  color: "#ff526c",
  bio: "喜欢在傍晚沿着河堤散步，正在给这座城画一张只标着长椅和树荫的地图。她说，走累了的时候，这些地方比景点重要。",
  lines: {
    hello: ["这边有个空位，要一起玩一局吗？", "今天想从哪一格开始？"],
    new: ["雨刚停。你来探路，我帮你看着。", "慢慢来，我们有时间。"],
    first: ["嗯，从这里开始。", "我也在看这边。"],
    chain: ["哇，一下子亮了这么多。", "这一带的路都通了！"],
    fast: ["等一下，我的眼睛快跟不上了。"],
    idle: ["我陪你想一会儿。", "不着急。"],
    hint: ["看看标出来的那一格。"],
    few: ["还剩几格，别急。"],
    near: ["快了……我都有点紧张。"],
    touch: [
      "嗯？我在听。",
      "这样看着我……是有什么想说的吗？",
      "今天发现一张长椅，刚好够坐两个人。",
    ],
    win: ["过了！刚才那一步真漂亮。", "赢了。再坐一会儿吧？"],
    lose: ["啊……再来一局？", "没关系，我也没看出来。"],
    losses: ["先歇一会儿吧，我也想伸个懒腰。"],
    record: ["新纪录！这个时间我得记下来。"],
    streak: ["又赢了！看来今天很有默契呢。"],
  },
};
const moods =
  "默认 微笑 思考 疑惑 紧张 惊讶 得意 害羞 沮丧 胜利 失败 闭眼".split(" ");
let prefs = JSON.parse(localStorage.partner || "{}"),
  catalog = library.catalog(prefs.defaults),
  bgm,
  lastTalk = 0,
  lastInput = 0,
  burst = [],
  mood = 0;
function choose() {
  delete prefs.id;
  delete prefs.skin;
  localStorage.partner = JSON.stringify(prefs);
  let s = document.documentElement.style;
  s.setProperty("--accent", actor.color);
  s.setProperty("--opacity", (prefs.alpha ?? 100) / 100);
  s.setProperty("--ratio", (prefs.size ?? 100) / 100);
  s.setProperty("--shift", (prefs.shift ?? 0) + "%");
}
choose();
function picture(el, i = 0) {
  if (el) portrait.mount(el, i);
}
function quote(key) {
  let a = actor.lines[key] || actor.lines.hello;
  return a[Math.floor(Math.random() * a.length)];
}
function speak(key, force = false) {
  if (!force && Date.now() - lastTalk < (prefs.delay ?? 6) * 1000) return;
  if (page === "game" && !force && $("#talk")?.dataset.notice) return;
  lastTalk = Date.now();
  let i = {
    hello: 1,
    new: 0,
    first: 1,
    chain: 5,
    fast: 6,
    idle: 3,
    hint: 2,
    few: 4,
    near: 6,
    touch: 7,
    win: 9,
    lose: 10,
    losses: 8,
    record: 9,
    streak: 9,
  }[key];
  picture($("aside .face"), i);
  let box = $("#talk");
  if (box) {
    delete box.dataset.notice;
    box.textContent =
      opt[4] && !(page === "game" && prefs.quiet) ? gameLine(key) : "";
  }
}
function interact() {
  if (
    Date.now() - lastTalk < 1500 ||
    (page === "game" && (lesson != null || !["live", "ready"].includes(phase)))
  )
    return;
  if (page === "game" && $("#talk").dataset.notice) return;

  audio();
  speak("touch", true);
  fx("tap");
}
setInterval(() => {
  if (
    page === "game" &&
    phase === "live" &&
    lesson == null &&
    Date.now() - lastInput > 45000
  ) {
    lastInput = Date.now();
    speak("idle");
  }
}, 5000);
function wardrobe(event = "hello") {
  if (page === "cast" && $(".poster")) {
    for (const button of document.querySelectorAll(".profile [data-a^=face]"))
      button.classList.toggle("on", button.dataset.a === "face:" + mood);
    $(".bubble").textContent = quote(event);
    picture($(".poster"), mood);
    return;
  }
  scene(
    "cast",
    head("搭档档案", "PARTNER") +
      '<article class="spread"><section><div class="poster" data-a="zoom"></div><div class="bubble"></div></section><section class="profile"><h2>' +
      esc(actor.name) +
      "</h2><p>" +
      esc(actor.bio) +
      "</p><hr>" +
      moods
        .map((n, i) => btn("face:" + i, n, i === mood ? "on" : ""))
        .join("") +
      "<hr>" +
      btn("zoom", "放大立绘") +
      btn("line", "下一句") +
      btn("album", "插画图鉴") +
      btn("journal", "长椅地图") +
      btn("mods", "资源管理") +
      "</section></article>",
  );
  $(".poster").onclick = zoom;
  $(".bubble").textContent = quote(event);
  picture($(".poster"), mood);
}
function zoom() {
  let d = document.createElement("dialog");
  d.innerHTML = '<div class="poster"></div>';
  root.append(d);
  picture(d.firstChild, mood);
  d.onclick = () => d.close();
  d.onclose = () => d.remove();
  d.showModal();
}
function manager() {
  let { mods, errors, media } = catalog;
  scene(
    "mods",
    head("资源管理", "LOCAL MIX") +
      '<article class="paper"><section class="scroll"><h2>' +
      (prefs.defaults ? "仅内置" : "本地混合") +
      "</h2><p>" +
      esc(mods) +
      "</p>" +
      btn("folder", "打开资源目录") +
      btn("reload", "重新加载") +
      btn("reset", "恢复默认") +
      btn("cast", "角色预览") +
      "<p>在此目录的 media.json 中配置背景和音频。</p>" +
      Object.entries(media)
        .map(([k, url]) =>
          ["home", "game"].includes(k)
            ? '<img width="140" src="' + esc(url) + '">'
            : btn("sound:" + k, "试听 " + k),
        )
        .join("") +
      '<p id="errors">' +
      esc(errors.join(" / ")) +
      "</p></section></article>",
  );
}
function reload(defaults) {
  bgm?.pause();
  bgm = null;
  prefs = defaults ? { defaults: true } : { ...prefs, defaults: false };
  catalog = library.catalog(defaults);
  choose();
  manager();
  audio();
}
function sliders() {
  return (
    '<div class="adjust">' +
    [
      ["musicVolume", "音乐音量", 0, 100, 55],
      ["fxVolume", "音效音量", 0, 100, 65],
      ["delay", "互动间隔 / 秒", 2, 40, 6],
      ["size", "立绘大小", 55, 100, 100],
      ["shift", "横向偏移", -8, 8, 0],
      ["alpha", "不透明度", 20, 100, 100],
    ]
      .map(
        ([k, n, min, max, d]) =>
          "<label>" +
          n +
          " <output>" +
          (prefs[k] ?? d) +
          '</output><input type="range" data-pref="' +
          k +
          '" min="' +
          min +
          '" max="' +
          max +
          '" value="' +
          (prefs[k] ?? d) +
          '"></label>',
      )
      .join("") +
    "</div>" +
    '<div class="resourcesRow">' +
    btn("views", "场景切换　 /　 SCENES") +
    btn("mods", "自定义资源　 /　 MODS") +
    "</div>"
  );
}
document.addEventListener("input", (e) => {
  let k = e.target.dataset.pref;
  if (k) {
    prefs[k] = +e.target.value;
    e.target.previousElementSibling.value = prefs[k];
    choose();
    if (k.endsWith("Volume")) audio();
  }
});
function sample(k) {
  let a = new Audio(catalog.media[k]);
  a.volume = (prefs.fxVolume ?? 65) / 100;
  a.play().catch(() => {
    if ($("#errors")) $("#errors").textContent = "音频无法播放 " + k;
  });
  return a;
}
