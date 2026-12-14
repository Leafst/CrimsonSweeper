const { app, ipcMain, shell, dialog } = require("electron"),
  fs = require("fs"),
  path = require("path"),
  { pathToFileURL } = require("url");
const mods = path.join(app.getPath("userData"), "mods");
function load(defaults) {
  let errors = [],
    media = {};
  function read(dir, file) {
    let data = JSON.parse(
      fs.readFileSync(path.join(dir, file), "utf8").replace(/^\uFEFF/, ""),
    );
    function url(name, sound = false) {
      if (
        typeof name !== "string" ||
        !/^[^\\/:*?"<>|]+$/.test(name) ||
        !(sound ? /\.(ogg|mp3|wav)$/i : /\.(png|webp|jpe?g)$/i).test(name)
      )
        throw Error("文件名或类型错误 " + name);
      let p = path.join(dir, name);
      if (
        !fs.statSync(p).isFile() ||
        fs.realpathSync(p) !== path.join(fs.realpathSync(dir), name)
      )
        throw Error("资源路径错误 " + name);
      return pathToFileURL(p).href;
    }
    if (file === "media.json") {
      for (let key of [
        "home",
        "game",
        "music",
        "open",
        "tap",
        "flag",
        "win",
        "lose",
        "hint",
      ])
        if (data[key])
          media[key] = url(data[key], !["home", "game"].includes(key));
      return;
    }
  }
  if (!defaults)
    try {
      fs.mkdirSync(mods, { recursive: true });

      if (fs.existsSync(path.join(mods, "media.json")))
        read(mods, "media.json");
    } catch (e) {
      errors.push(e.message);
    }
  return { media, errors, mods };
}
ipcMain.on("catalog", (e, d) => {
  e.returnValue = load(d);
});
ipcMain.handle("folder", async () => {
  fs.mkdirSync(mods, { recursive: true });
  return shell.openPath(mods);
});
ipcMain.handle("export", async (e, t) => {
  let f = await dialog.showSaveDialog({
    defaultPath: "MioMap-" + Date.now() + ".json",
    filters: [{ name: "回放", extensions: ["json"] }],
  });
  if (!f.canceled) {
    fs.writeFileSync(f.filePath, JSON.stringify(t));
    return true;
  }
});
