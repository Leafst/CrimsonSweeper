module.exports = async (win) => {
  const c = win.webContents,
    js = (s) => c.executeJavaScript(s),
    wait = (ms) => new Promise((r) => setTimeout(r, ms)),
    assert = require("assert");
  win.show();
  win.focus();
  async function click(sel, button = "left") {
    let pt = await js(
      "(()=>{let r=document.querySelector('" +
        sel +
        "').getBoundingClientRect();return {x:Math.round(r.left+r.width/2),y:Math.round(r.top+r.height/2)}})()",
    );
    for (let type of ["mouseDown", "mouseUp"])
      c.sendInputEvent({ type, ...pt, button, clickCount: 1 });
    await wait(550);
  }
  async function key(keyCode) {
    for (let type of ["keyDown", "keyUp"]) c.sendInputEvent({ type, keyCode });
    await wait(350);
  }
  await js("opt.fill(true);home()");
  await wait(900);
  assert(await js("!!$('.hero canvas')"));
  if (!(await js("matchMedia('(prefers-reduced-motion: reduce)').matches"))) {
    for (const side of [-1, 1]) {
      c.sendInputEvent({
        type: "mouseMove",
        x: side < 0 ? 50 : await js("innerWidth-10"),
        y: 200,
      });
      for (let i = 0; i < 20; i++) {
        await wait(100);
        if ((await js("$('.hero').model.values[5]")) * side > 1) break;
      }

      assert((await js("$('.hero').model.values[5]")) * side > 1);
    }
    console.log("gaze PASS");
  }
  assert(await js("!$('.wipe')"));
  await js("document.querySelector('nav button').focus()");
  await key("Down");
  assert(await js("$('.current').dataset.a==='journal'"));
  await key("Up");
  await click(".chooseView");
  assert(await js("!!$('dialog.views[open]')"));
  await key("Escape");
  await click("nav button:nth-child(6)");
  assert.equal(await js("page"), "settings");
  await js(
    "for(let el of document.querySelectorAll('[data-pref$=Volume]')){el.value=32;el.dispatchEvent(new Event('input',{bubbles:true}))}",
  );
  await js("fx('story')");
  await wait(260);
  assert(
    await js(
      "ctx.state==='running'&&Math.abs(track.gain.value-.32)<.01&&Math.abs(effects.gain.value-.32)<.01",
    ),
  );
  await click(".settings .paper button");
  assert(await js("track.gain.value<.001"));
  await click(".settings .paper button");
  await key("Escape");
  await click("nav button:nth-child(2)");
  assert.equal(await js("page"), "journal");
  await click(".openCG");
  assert(await js("document.querySelectorAll('.album img').length===8"));
  await click(".album button");
  await key("Right");
  assert(await js("$('.memory img').src.endsWith('bakery.png')"));
  await key("V");
  assert(await js("!!$('.memory.clean')"));
  await key("V");
  await key("Escape");
  await key("Escape");
  await click(".sheet button");
  assert.equal(await js("reading"), 0);
  await key("Escape");
  await key("Escape");
  console.log("audio and journal PASS");
  await click("nav button");
  assert.equal(await js("page"), "select");
  await click(".switches button:last-child");
  assert(await js("mode===0"));
  await click(".sizes button:nth-of-type(5)");
  await js("document.querySelectorAll('.custom input')[2].value=144");
  await click(".go");
  assert(
    await js("page==='select'&&$('.modes p').textContent.includes('积水')"),
  );
  await js(
    "document.querySelectorAll('.custom input')[2].value=24;document.oninput()",
  );
  assert(await js("$('.mapReadout').textContent.includes('120')"));
  await click(".sizes button:first-of-type");
  await click(".switches button:first-child");
  await click(".go");
  assert.equal(await js("phase"), "ready");
  await click("i", "right");
  assert.equal(await js("v[0]"), -1);
  await click("i", "right");
  assert.equal(await js("v[0]"), -2);
  await click("i:nth-child(41)");
  assert.equal(await js("phase"), "live");
  await key("H");
  assert(await js("!!document.querySelector('.mark')"));
  await key("Escape");
  assert.equal(await js("phase"), "pause");
  await click("#overlay button:nth-of-type(2)");
  assert(await js("!!$('dialog.views[open]')"));
  await click(".views section:nth-of-type(2) button");
  assert(await js("recentScene.game==='station'&&phase==='pause'"));
  await click(".views form button");
  await key("Escape");
  assert.equal(await js("phase"), "live");
  await key("F2");
  assert.equal(await js("phase"), "ready");
  await key("F11");
  assert(win.isFullScreen());
  await key("F11");
  assert(!win.isFullScreen());
  await js("practice(null,0);move([15])");
  await wait(450);
  await key("V");
  assert(await js("!!$('dialog.clean[open]')"));
  await key("V");
  assert(await js("!$('dialog[open]')&&phase==='win'"));
  await click(".hideScore");
  await click(".memory img");
  assert(await js("!$('dialog[open]')&&phase==='win'"));
  console.log("INPUT PASS");
};
