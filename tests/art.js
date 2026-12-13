module.exports = async (win) => {
  const c = win.webContents,
    js = (s) => c.executeJavaScript(s),
    wait = (ms) => new Promise((r) => setTimeout(r, ms));
  await c.insertCSS("*{animation:none!important;transition:none!important}");
  for (let [w, h] of [
    [1280, 720],

  ]) {
    win.setContentSize(w, h);
    async function shot(n, s) {
      await js(s);
      await wait(270);
      await js("document.getAnimations().forEach(a=>a.finish());void 0");
      await wait(150);
      if (n === "hint")
        console.log(await js("document.querySelector('#talk').textContent"));
      let im = await c.capturePage();
      console.log(
        n,
        im.getSize(),
        await js(
          '[innerWidth,innerHeight,...Array.from(document.querySelectorAll("button,.hud,#board,#talk")).filter(x=>x.scrollWidth>x.clientWidth+2||x.getBoundingClientRect().bottom>innerHeight).map(x=>x.className)]',
        ),
      );
      require("fs").writeFileSync("shots/"+process.env.ART_QA+"/" + w + n + ".png", im.toPNG());
    }
    require("fs").mkdirSync("shots/"+process.env.ART_QA,{recursive:true});
    for(let i=0;i<4;i++)for(let j=0;j<3;j++){
      await shot("cast"+i+j,"extra('cast:"+i+"');extra('wear:"+j+"')")
      await shot("cover"+i+j,"home()")
    }
    await shot("home", "home()");
    await shot("menu", "mode=3;diff=3;select()");
    await shot("custom", "diff=4;select()");
    await js("diff=3");
    await shot("game", "run();generate(375)");
    for (let i = 0; i < 100 && (await js("phase==='wait'")); i++)
      await wait(100);
    await shot("hint", "requestHint()");
    await shot("pause", "pause()");
    await shot("lose", "pause();move([b.indexOf(-1)])");
    await shot(
      "win",
      "run(true);move(Array.from(b.keys()).filter(i=>b[i]>=0))",
    );
    await shot("records", "historyPage()");
    await shot("settings", "settings()");
    await shot("small", "mode=1;diff=0;run();generate(40)");
  }
};
