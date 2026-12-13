const esc = (s) =>
  String(s)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
const moods =
  "默认 微笑 思考 疑惑 紧张 惊讶 得意 害羞 沮丧 胜利 失败 闭眼".split(" ");
let prefs = JSON.parse(localStorage.partner || "{}"),
  catalog = library.catalog(prefs.defaults),
  actor,
  skin,
  bgm,
  lastTalk = 0,
  lastInput = 0,
  burst = [],
  mood = 0;
function choose() {
  actor = catalog.cast.find((a) => a.id === prefs.id) || catalog.cast[0];
  skin = actor.skins[prefs.skin] || actor.skins[0];
  localStorage.partner = JSON.stringify(prefs);
  let s = document.documentElement.style;
  s.setProperty("--accent", actor.color);
  s.setProperty("--opacity", (prefs.alpha ?? 100) / 100);
  s.setProperty("--ratio", (prefs.size ?? 100) / 100);
  s.setProperty("--shift", (prefs.shift ?? 0) + "%");
}
choose();
function picture(el, i = 0, hero = false) {
  if (!el) return;
  let single =
    (hero &&
      (skin.hero ||
        (actor.id === "base:rei" && skin === actor.skins[0]
          ? "art/rei.png"
          : null))) ||
    (!skin.atlas && (skin.faces[i] || skin.faces[0]));
  el.style.backgroundImage = 'url("' + (single || skin.atlas) + '")';
  el.style.backgroundSize = single ? "contain" : "400% 300%";
  el.style.backgroundPosition = single
    ? "center"
    : ((i % 4) * 100) / 3 + "% " + Math.floor(i / 4) * 50 + "%";
  el.dataset.mood = i;
}
function quote(key) {
  let a = actor.lines[key] || catalog.cast[0].lines[key];
  return a[Math.floor(Math.random() * a.length)];
}
function speak(key, force = false) {
  if (!force && Date.now() - lastTalk < (prefs.delay ?? 6) * 1000) return;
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
    switch: 1,
    dress: 6,
  }[key];
  let el = $("aside .face") || $(".poster") || $(".hero");
  if (el && (key !== "hello" || !el.classList.contains("hero"))) picture(el, i);
  let box = $("#talk") || $(".bubble");
  if (box) box.textContent = opt[4] || page === "cast" ? quote(key) : "";
}
function interact() {
  if (
    Date.now() - lastTalk < 1500 ||
    (page === "game" && (lesson != null || !["live", "ready"].includes(phase)))
  )
    return;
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
  let el = $("aside .face");
  if (opt[2] && el && el.dataset.mood === "0" && skin.atlas) {
    picture(el, 11);
    setTimeout(() => {
      if (el.dataset.mood === "11") picture(el, 0);
    }, 155);
  }
}, 5300);
function wardrobe(event = "switch") {
  scene(
    "cast",
    head("搭档档案", "CAST / II") +
      '<article class="spread"><section><div class="poster" data-a="zoom"></div><div class="bubble"></div></section><section class="profile"><div>' +
      catalog.cast
        .map((a, i) =>
          btn("cast:" + i, esc(a.name.split(" ·")[0]), a === actor ? "on" : ""),
        )
        .join("") +
      "</div><h2>" +
      esc(actor.name) +
      "</h2><p>" +
      esc(actor.bio) +
      "</p><div>" +
      actor.skins
        .map((a, i) => btn("wear:" + i, esc(a.name), a === skin ? "on" : ""))
        .join("") +
      "</div><hr>" +
      moods
        .map((n, i) => btn("face:" + i, n, i === mood ? "on" : ""))
        .join("") +
      "<hr>" +
      btn("zoom", "放大立绘") +
      btn("line", "下一句") +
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
  d.onclick = () => d.remove();
  d.showModal();
}
function manager() {
  let { mods, errors, media } = catalog;
  scene(
    "mods",
    head("资源管理", "LOCAL MIX") +
      '<article class="paper"><section class="scroll"><h2>' +
      catalog.cast.length +
      " 位搭档　/　" +
      (prefs.defaults ? "仅内置" : "本地混合") +
      "</h2><p>" +
      esc(mods) +
      "</p>" +
      btn("folder", "打开目录与模板") +
      btn("reload", "重新加载") +
      btn("reset", "恢复默认") +
      btn("cast", "角色预览") +
      "<p>复制 _示例 并改名，编辑 character.json。背景与音频写入 media.json。</p>" +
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
  for (let a of catalog.cast.filter((a) => a.id.startsWith("mod:")))
    for (let s of a.skins)
      for (let src of [s.hero, s.atlas, ...(s.faces || [])].filter(Boolean)) {
        let img = new Image();
        img.onerror = () => {
          if ($("#errors")) $("#errors").textContent += " 图片无法解码 " + src;
        };
        img.src = src;
      }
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
    btn("mods", "自定义资源　 /　 MODS")
  );
}
function backdrop(p) {
  root.style.backgroundImage = catalog.media[p]
    ? 'url("' + catalog.media[p] + '")'
    : "";
}
document.addEventListener("input", (e) => {
  let k = e.target.dataset.pref;
  if (k) {
    prefs[k] = +e.target.value;
    e.target.previousElementSibling.value = prefs[k];
    choose();
  }
});
function sample(k) {
  let a = new Audio(catalog.media[k]);
  a.play().catch(() => {
    if ($("#errors")) $("#errors").textContent = "音频无法播放 " + k;
  });
  return a;
}
