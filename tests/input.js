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
  await wait(900);
  await click("nav button");
  assert.equal(await js("page"), "select");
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
  await key("Escape");
  assert.equal(await js("phase"), "live");
  await key("F2");
  assert.equal(await js("phase"), "ready");
  await key("F11");
  assert(win.isFullScreen());
  await key("F11");
  assert(!win.isFullScreen());
  console.log("INPUT PASS");
};
