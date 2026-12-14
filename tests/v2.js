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
  await c.insertCSS(
    "*,*::before,*::after{animation:none!important;transition:none!important}",
  );
  console.log(await js("catalog.errors"));

  await js(
    "localStorage.partner=JSON.stringify({id:'base:rei',skin:2,size:87,delay:9});localStorage.records=JSON.stringify({wins:3,total:7,run:0,best:1,times:{},log:[]});localStorage.removeItem('river')",
  );
  const loaded = new Promise((resolve) => c.once("did-finish-load", resolve));
  c.reload();
  await loaded;
  assert(
    await js(
      "!prefs.id&&!prefs.skin&&prefs.size===87&&prefs.delay===9&&records.wins===3&&records.total===7&&river.games===0",
    ),
  );
  console.log("v2 profile migration PASS");
  await c.insertCSS(
    "*,*::before,*::after{animation:none!important;transition:none!important}",
  );
  await js("prefs.defaults=false;choose();opt.fill(true);mode=1;diff=0");
  let dir = await js("catalog.mods");
  assert(dir.includes("v2-profile"));
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(dir + "/media.json", "{");
  assert(await js("reload(false);catalog.errors.length===1"));
  fs.copyFileSync("app/art/partner.png", dir + "/test.png");
  fs.writeFileSync(dir + "/media.json", JSON.stringify({ game: "test.png" }));
  assert(await js("reload(false);!!catalog.media.game"));
  assert(await js("reload(true);!catalog.media.game"));
  await js(
    "river.games=0;river.answers=[];storeRiver();extra('cast');opt[2]=false",
  );
  for (let i = 0; i < 12; i++) {
    await js("extra('face:" + i + "')");
    await wait(i === 11 || !i ? 600 : 90);
    assert(
      await js(
        "+$('.poster').dataset.mood===" +
          i +
          "&&!$('[data-a^=wear]')&&!$('[data-a^=\"cast:\"]')",
      ),
    );
    if ([5, 9, 10, 11].includes(i)) {
      await c.capturePage();
      await wait(300);
      if (i === 9 || i === 11) {
        const closure = await js("$('.poster').model.values[4]");
        assert(
          i === 9 ? closure <= 0 : closure === 1,
          "unexpected eyelid state " + i,
        );
      }
      const rect = await js(
        "(()=>{let {x,y,width:w}=document.querySelector('.poster').getBoundingClientRect();return {x:Math.floor(x+w*.26),y:Math.floor(y+w*.27),width:Math.floor(w*.5),height:Math.floor(w*.24)}})()",
      );
      fs.writeFileSync(
        "shots/eye" + i + ".png",
        (await c.capturePage(rect)).toPNG(),
      );
    }
  }
  assert(await js("!!$('.poster canvas')"));
  await js("zoom()");
  await c.capturePage();
  await wait(320);
  assert(await js("!!$('dialog canvas')"));
  await js("$('dialog').close();opt[2]=false;extra('face:3')");
  await c.capturePage();
  await wait(320);
  assert(
    await js("!!$('.poster canvas') && $('.poster').model.values[0]===.09"),
  );
  await js("opt[2]=true");
  console.log("solo model PASS");
  await js("home();act('journal');act('read:0')");
  assert(await js("page==='journal'&&reading===0"));
  await c.capturePage();
  await wait(350);
  fs.writeFileSync("shots/story.png", (await c.capturePage()).toPNG());
  for (let i = 0; i < 6; i++) {
    await js(
      "river.games=chapters[" +
        i +
        "][0];journal();act('read:" +
        i +
        "');act('reply:" +
        (i % 2) +
        "');act('reply:0')",
    );
    assert(
      await js("JSON.parse(localStorage.river).answers.length===" + (i + 1)),
    );
  }
  assert(await js("bond()==='恋人'&&!riverReady()"));
  await js(
    "river.games=0;river.answers=[];storeRiver();home();run();act('quiet');say(1,'TEST',true);speak('idle')",
  );
  assert(await js("$('#talk').textContent==='TEST'"));
  await js("act('quiet');home()");
  console.log("journal and quiet PASS");
  await js(
    "home();act('views');document.querySelector('[data-slot=home][data-value=random]').click();document.querySelector('[data-slot=game][data-value=bridge]').click()",
  );
  assert(
    await js("sceneChoice('game')==='bridge'&&sceneChoice('home')==='random'"),
  );
  await c.capturePage();
  await wait(400);
  fs.writeFileSync("shots/views.png", (await c.capturePage()).toPNG());
  assert(
    await js(
      "let prevView=recentScene.home;home();prevView!==recentScene.home",
    ),
  );
  await js("prefs.homeScene='station';choose();journal(2);act('memory')");
  assert(await js("!!document.querySelector('dialog.memory img')"));
  await js("document.querySelector('dialog.memory').close()");
  await c.capturePage();
  await wait(450);
  fs.writeFileSync("shots/rain.png", (await c.capturePage()).toPNG());
  await js("home()");
  await js("wardrobe();act('album');void 0");
  assert(
    await js(
      "(async()=>{let images=[...document.querySelectorAll('.album img')];await Promise.all(images.map(img=>img.decode()));return images.length===8&&new Set(images.map(img=>img.src)).size===8})()",
    ),
  );
  await c.capturePage();
  await wait(350);
  fs.writeFileSync("shots/album.png", (await c.capturePage()).toPNG());
  await js("$('.album').close();home()");
  console.log("scenes and art PASS");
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
  assert(await js("river.games===0"));
  console.log("40 puzzle solutions & playback PASS");
  await js("mode=2;diff=1;run();generate(88)");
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
  assert(await js("river.games===1"));
  console.log("loss, flag, undo, hint, retry PASS");
  for (let [w, h] of [
    [1280, 720],
    [800, 600],
    [1680, 720],
  ]) {
    win.setContentSize(w, h);
    for (let [name, command] of Object.entries({
      title: "home()",
      journal: "journal()",
      select: "select()",
      custom: "diff=4;select()",
      cast: "wardrobe()",
      mods: "manager()",
      lab: "lab()",
      teach: "practice(null,8)",
      puzzle: "practice(36)",
      archive: "archive()",
      film: 'watch(films.find(t=>t.result==="失败"));extra("before");inspect()',
      stats: "report()",
      settings: "settings()",
      game: "diff=1;run();generate(99)",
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
      c.invalidate();
      await c.capturePage();
      await wait(320);
      let im = await c.capturePage();
      fs.writeFileSync("shots/v2-" + w + name + ".png", im.toPNG());
      let overflow = await js(
        `[...document.querySelectorAll('button,#board,#talk,.poster')].filter(e=>!e.closest(".scroll")).filter(e=>e.getBoundingClientRect().bottom>innerHeight+1||e.getBoundingClientRect().right>innerWidth+1||e.scrollWidth>e.clientWidth+3).map(e=>e.textContent.slice(0,10))`,
      );
      assert.deepStrictEqual(overflow, [], w + " " + name + " " + overflow);
    }
  }
  console.log(
    "48 shots PASS",
    "end working set KB",
    require("electron")
      .app.getAppMetrics()
      .reduce((s, a) => s + a.memory.workingSetSize, 0),
  );
};
