module.exports = async (win) => {
  const fs = require("fs"),
    assert = require("assert"),
    c = win.webContents,
    js = (s) => c.executeJavaScript(s),
    wait = (n) => new Promise((r) => setTimeout(r, n));
  console.log(
    "ready ms",
    Math.round(process.uptime() * 1000),
    "working set KB",
    require("electron")
      .app.getAppMetrics()
      .reduce((s, a) => s + a.memory.workingSetSize, 0),
  );
  await c.insertCSS("*{animation:none!important;transition:none!important}");
  console.log(await js("catalog.errors"));
  assert(
    await js('catalog.cast.filter(a=>a.id.startsWith("base:")).length===4'),
  );
  await js("prefs.defaults=false;choose();opt.fill(true);mode=1;diff=0");
  let dir = await js("catalog.mods");
  assert(dir.includes("v2-profile"));
  fs.mkdirSync(dir + "/custom", { recursive: true });
  fs.cpSync("app/template", dir + "/custom", { recursive: true });
  fs.mkdirSync(dir + "/bad", { recursive: true });
  fs.writeFileSync(dir + "/bad/character.json", "{");
  fs.copyFileSync("app/art/rei.png", dir + "/test.png");
  fs.writeFileSync(dir + "/media.json", JSON.stringify({ game: "test.png" }));
  assert(
    await js(
      "reload(false);catalog.errors.length===1&&catalog.cast.length===5&&!!catalog.media.game",
    ),
  );
  await js('extra("cast:4");extra("face:9")');
  assert(await js('actor.name.includes("NOVA")'));
  await js("reload(true)");
  assert(await js("catalog.cast.length===4&&!catalog.media.game"));
  console.log("custom, bad JSON, reset PASS");
  await js(
    `(async()=>{for(let i=0;i<4;i++){extra('cast:'+i);for(let j=0;j<3;j++){extra('wear:'+j);let img=new Image();img.src=skin.atlas;await img.decode();if(!img.width)throw Error("decode");for(let k=0;k<12;k++){extra('face:'+k);if(+$('.poster').dataset.mood!==k)throw Error('expression')}}}})()`,
  );
  console.log("144 expression selections PASS");
  for (let i = 0; i < 10; i++) {
    let result = await js(
      `practice(null,${i});(()=>{let n=0;while(phase==='live'&&n++<90){if(!guide)break;let {p,k}=guide;$('#board').onmousedown({target:$('#board').children[p],button:k==='flag'||k==='undo'?2:0,detail:k==='chord'?2:1});if(v.join()!==snapshot(tape.result?tape:{...tape,board:[...b]},tape.actions.length).v.join())throw Error('snapshot')}return [phase,n]})()`,
    );
    assert.equal(result[0], "win", "chapter " + i + result);
  }
  console.log("10 chapters & each step playback PASS");
  assert(
    await js(
      `(()=>{for(let i=0;i<40;i++){practice(i);let route=walkthrough(g,b,v);if(!route)return false;for(let {k,p} of route){$('#board').onmousedown({target:$('#board').children[p],button:k==='open'?0:2,detail:1});if(v.join()!==snapshot({...tape,board:[...b]},tape.actions.length).v.join())return false}if(phase!=='win')return false}return true})()`,
    ),
  );
  console.log("40 puzzle solutions & playback PASS");
  await js('extra("cast:2");extra("wear:1");mode=2;diff=1;run();generate(88)');
  for (let i = 0; i < 200 && (await js("phase==='wait'")); i++) await wait(50);
  await js(
    'let flagPos=v.indexOf(-2);for(let i=0;i<2;i++)$("#board").onmousedown({target:$("#board").children[flagPos],button:2});requestHint()',
  );
  await wait(350);
  assert(
    await js(
      "move([b.indexOf(-1)]);let finalMap=v.join();watch(tape);seek(film.actions.length);v.join()===finalMap&&hit===b.indexOf(-1)",
    ),
  );
  await js('extra("before");let prior=v.join();retry()');
  assert(await js('replay&&v.join()===prior&&phase==="live"'));
  console.log("loss, flag, undo, hint, retry PASS");
  for (let [w, h] of [
    [1280, 720],
    [800, 600],
    [1680, 720],
  ]) {
    win.setContentSize(w, h);
    for (let [name, command] of Object.entries({
      title: "home()",
      cast: "wardrobe()",
      mods: "manager()",
      lab: "lab()",
      teach: "practice(null,8)",
      puzzle: "practice(36)",
      archive: "archive()",
      film: 'watch(films.find(t=>t.result==="失败"));extra("before");inspect()',
      stats: "report()",
      settings: "settings()",
      game: 'extra("cast:3");extra("wear:2");run();generate(99)',
      lose: "move([b.indexOf(-1)])",
      win: "practice(null,0);move([15])",
    })) {
      await js(command + ";void 0");
      await wait(510);
      if (name === "win" || name === "lose") {
        assert.equal(await js("phase"), name);
        win.webContents.invalidate();
        await wait(480);
      }
      let im = await c.capturePage();
      fs.writeFileSync("shots/v2-" + w + name + ".png", im.toPNG());
      let overflow = await js(
        `[...document.querySelectorAll('button,#board,#talk,.poster')].filter(e=>!e.closest(".scroll")).filter(e=>e.getBoundingClientRect().bottom>innerHeight+1||e.getBoundingClientRect().right>innerWidth+1||e.scrollWidth>e.clientWidth+3).map(e=>e.textContent.slice(0,10))`,
      );
      if (overflow.length) console.log(w, name, overflow);
    }
  }
  console.log(
    "39 shots PASS",
    "end working set KB",
    require("electron")
      .app.getAppMetrics()
      .reduce((s, a) => s + a.memory.workingSetSize, 0),
  );
};
