const areas = ["樱堤小径", "河畔街区", "车站沿线", "暮色港湾", "自由绘制"];
const landscapes = ["sakura", "river", "station", "harbor", "bridge"];
const descriptions = [
  "随机分布积水，有时需要凭直觉选路。",
  "用邻格数字和简单的区域比较就能通过。",
  "交叉核对多个区域，还要留意全图的积水余量。",
  "枚举复杂区域的可能组合，找出唯一确定的落点。",
];
function refreshSurvey() {
  const [x, y, m] = sizes[diff];
  const panel = $(".mapCard");
  panel.style.setProperty("--cols", Math.min(40, x));
  panel.style.setProperty("--rows", Math.min(30, y));
  $(".mapReadout").textContent =
    x + " × " + y + "　 /　可通行 " + (x * y - m) + " 格";
}
function select(action) {
  saveTape("中断");
  const first = page !== "select";
  scene(
    "select",
    head("河岸踏勘", "ROUTE SELECT") +
      `<article class="survey ${first ? "arrival" : ""}"><section class="modes">
 <div class="mapCard" style="background-image:url(art/${landscapes[diff]}.png)">
 <svg viewBox="0 0 400 150" preserveAspectRatio="none" aria-hidden="true"><path d="M18 118 96 85 170 106 248 44 294 68 370 20" pathLength="1"/><circle cx="370" cy="20" r="8"/></svg>
 <strong>${areas[diff]}</strong><div class="mapReadout"></div></div>
 <div class="stepTitle"><b>01</b> 选择模式</div>
 <div class="switches">${btn("t1", "推理踏勘　<b>LOGIC</b>", mode ? "on" : "")}${btn("t0", "自由探索　<b>FREE</b>", !mode ? "on" : "")}</div>
 <div class="tiers">${mode ? [1, 2, 3].map((i) => btn("t" + i, levels[i], mode === i ? "on" : "")).join("") : "首格可通行　 /　随机地图"}</div>
 <p>${descriptions[mode]}</p>
 </section><section class="sizes"><div class="stepTitle"><b>02</b> 选择地图 <em>SIZE　 /　 WATER　 /　 BEST</em></div>
 ${sizes.map(([x, y, m], i) => btn("d" + i, "<b>" + pad(i + 1) + "</b><strong>" + names[i] + "</strong><span>" + x + " × " + y + "　/　" + m + " 处积水</span><small>BEST　" + (records.times[tag(i)] != null ? score(records.times[tag(i)]) : "--:--") + "</small>", i === diff ? "on" : "")).join("")}
 <div class="custom">${diff === 4 ? ["宽", "高", "积水"].map((label, i) => "<label>" + label + ' <input type="number" min="' + (i === 2 ? 1 : 4) + '" max="' + [40, 30, 1199][i] + '" value="' + sizes[4][i] + '"></label>').join("") : "数字表示周围八格的积水数。探明所有可通行格即可完成。"}</div>
 ${btn("play", "出发踏勘　<b>START　▶</b>", "go")}</section></article>
 <footer>左键　探路　　 右键　放置或撤销路标　　 双击　展开相邻格</footer>`,
  );
  refreshSurvey();
  if (action) {
    const el = $('[data-a="' + action + '"]');
    el?.focus({ preventScroll: true });
    if (opt[2] && !matchMedia("(prefers-reduced-motion: reduce)").matches)
      el?.animate([{ translate: "-1em 0" }, { translate: "0 0" }], {
        duration: 230,
      });
  }
}
