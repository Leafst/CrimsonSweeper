const scenery = {
  station: "晴空车站",
  bridge: "星夜河桥",
  river: "河畔工作室",
  sakura: "樱堤小径",
  harbor: "暮色港湾",
};
const recentScene = {};
function sceneChoice(p) {
  const value = prefs[p + "Scene"];
  if ((!value || value === "custom") && catalog.media[p]) return "custom";
  if (Object.hasOwn(scenery, value) || value === "random") return value;
  return p === "game" ? "bridge" : "station";
}
function backdrop(p) {
  root.style.backgroundImage = "";
  root.style.removeProperty("--view");
  if (!["game", "home"].includes(p)) return;
  let key = sceneChoice(p);
  if (key === "random") {
    const pool = Object.keys(scenery).filter((k) => k !== recentScene[p]);
    key = pool[Math.floor(Math.random() * pool.length)];
  }
  recentScene[p] = key;
  const src = key === "custom" ? catalog.media[p] : "art/" + key + ".png";
  root.style.setProperty("--view", 'url("' + src + '")');
  root.style.backgroundImage = "var(--view)";
}
function sceneLabel(p) {
  return (
    (sceneChoice(p) === "random" ? "随机 · " : "") +
    (scenery[recentScene[p]] || "本地背景")
  );
}
function openViews() {
  const d = document.createElement("dialog");
  d.className = "views";
  d.innerHTML =
    "<h2>场景切换　<b>LOCATIONS</b></h2>" +
    ["home", "game"]
      .map((p) => {
        const choices = { ...scenery, random: "每次随机" };
        if (catalog.media[p]) choices.custom = "本地背景";
        return (
          "<section><h3>" +
          (p === "home" ? "主菜单" : "游玩时") +
          "</h3><div>" +
          Object.entries(choices)
            .map(([key, name]) => {
              const url =
                key === "custom" ? catalog.media[p] : "art/" + key + ".png";
              return (
                '<button data-slot="' +
                p +
                '" data-value="' +
                key +
                '" aria-pressed="' +
                (key === sceneChoice(p)) +
                '">' +
                (key === "random"
                  ? "<strong>?</strong>"
                  : '<img alt="" src="' + esc(url) + '">') +
                name +
                "</button>"
              );
            })
            .join("") +
          "</div></section>"
        );
      })
      .join("") +
    '<form method="dialog"><span>选择后自动保存，随机模式在进入页面时换景</span><button>完成　ESC</button></form>';
  d.onclick = (e) => {
    const b = e.target.closest("[data-slot]");
    if (!b) return;
    const { slot, value } = b.dataset;
    e.stopPropagation();
    prefs[slot + "Scene"] = value;
    choose();
    fx("tap");
    for (const item of b.parentElement.children)
      item.setAttribute("aria-pressed", item === b);
    if (slot === page) {
      backdrop(page);
      const label = $(".viewLabel");
      if (label) label.textContent = sceneLabel(slot);
    }
  };
  d.onclose = () => d.remove();
  root.append(d);
  d.showModal();
}
const illustrations = [
  "meet",
  "bakery",
  "rain",
  "pencil",
  "promise",
  "library",
  "picnic",
  "fireworks",
];
let victoryIndex = -1;
function artTitle(i) {
  return chapters[i]?.[1] ?? (i === 6 ? "盛夏野餐" : "河畔花火");
}
function artPath(i) {
  return "art/" + illustrations[i] + ".png";
}
function album() {
  const d = document.createElement("dialog");
  d.className = "album";
  d.innerHTML =
    "<h2>插画图鉴　<b>MEMORIES　/　08</b></h2><div>" +
    illustrations
      .map(
        (key, i) =>
          '<button data-photo="' +
          i +
          '"><img src="' +
          artPath(i) +
          '" alt=""><span><b>' +
          pad(i + 1) +
          "</b>　" +
          artTitle(i) +
          "</span></button>",
      )
      .join("") +
    '</div><form method="dialog"><button>返回　ESC</button></form>';
  d.onclick = (e) => {
    const b = e.target.closest("[data-photo]");
    if (b) viewMemory(+b.dataset.photo);
  };
  d.onclose = () => d.remove();
  root.append(d);
  d.showModal();
}
function viewMemory(index = reading, clean = false) {
  const d = document.createElement("dialog");
  d.className = "memory";
  d.innerHTML =
    '<img><section><button data-step="-1">← 上一张</button><span></span><button data-step="1">下一张 →</button><button>返回　ESC</button></section>';
  const render = (delta) => {
    index = (index + delta + illustrations.length) % illustrations.length;
    const pic = d.querySelector("img");
    pic.alt = artTitle(index);
    pic.src = artPath(index);
    d.querySelector("span").textContent =
      pad(index + 1) + " / 08　" + artTitle(index);
  };
  function toggle() {
    d.classList.toggle("clean");
  }
  d.onclick = (e) => {
    const step = e.target.dataset.step;
    if (clean || (e.target.tagName === "BUTTON" && !step)) d.close();
    else if (step) render(+step);
    else toggle();
  };
  d.onkeydown = (e) => {
    if (e.code === "KeyV") {
      if (!e.repeat) clean ? d.close() : toggle();
      e.preventDefault();
      e.stopPropagation();
    }
    if (!clean && ["ArrowLeft", "ArrowRight"].includes(e.key))
      render(e.key === "ArrowLeft" ? -1 : 1);
  };
  if (clean) toggle();
  render(0);
  d.onclose = () => d.remove();
  root.append(d);
  d.showModal();
}
function showCelebration() {
  victoryIndex = 6 + Math.floor(Math.random() * 2);
  const section = $(".result");
  section.querySelector(".face")?.remove();
  section.classList.add("celebration");
  section.style.setProperty("--art", 'url("' + artPath(victoryIndex) + '")');
  section.insertAdjacentHTML(
    "beforeend",
    btn("celebrate", "隐藏信息　V", "hideScore"),
  );
}
