const { app, ipcMain, shell, dialog } = require("electron"),
  fs = require("fs"),
  path = require("path"),
  { pathToFileURL } = require("url");
const mods = path.join(app.getPath("userData"), "mods");
function load(defaults) {
  let errors = [],
    cast = [],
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
    let { name, bio, color, skins, lines = {} } = data;
    if (
      typeof name !== "string" ||
      !name.trim() ||
      !/^#[0-9a-f]{6}$/i.test(color) ||
      !Array.isArray(skins) ||
      !skins.length
    )
      throw Error("检查姓名、色值及服装列表");
    for (let arr of Object.values(lines))
      if (
        !Array.isArray(arr) ||
        !arr.length ||
        arr.some((s) => typeof s !== "string")
      )
        throw Error("台词应为字符串数组");
    for (let s of skins) {
      if (!s.name) throw Error("缺少服装名");
      if (s.hero) s.hero = url(s.hero);
      if (s.atlas) s.atlas = url(s.atlas);
      else {
        if (!s.faces?.length) throw Error("缺少表情图片");
        s.faces = s.faces.map((x) => url(x));
      }
    }
    cast.push({
      id: (dir.startsWith(__dirname) ? "base:" : "mod:") + path.basename(dir),
      name,
      bio: String(bio || ""),
      color,
      skins,
      lines,
    });
  }
  function scan(dir) {
    for (let item of fs.readdirSync(dir, { withFileTypes: true }))
      if (item.isDirectory() && !item.name.startsWith("_"))
        try {
          read(path.join(dir, item.name), "character.json");
        } catch (e) {
          errors.push(item.name + " / " + e.message);
        }
  }
  scan(path.join(__dirname, "cast"));
  cast.sort(
    (a, b) => Number(b.id === "base:rei") - Number(a.id === "base:rei"),
  );
  if (!defaults)
    try {
      fs.mkdirSync(mods, { recursive: true });
      scan(mods);
      if (fs.existsSync(path.join(mods, "media.json")))
        read(mods, "media.json");
    } catch (e) {
      errors.push(e.message);
    }
  return { cast, media, errors, mods };
}
ipcMain.on("catalog", (e, d) => {
  e.returnValue = load(d);
});
ipcMain.handle("folder", async () => {
  fs.mkdirSync(mods, { recursive: true });
  let demo = path.join(mods, "_示例");
  if (!fs.existsSync(demo))
    fs.cpSync(path.join(__dirname, "template"), demo, { recursive: true });
  return shell.openPath(mods);
});
ipcMain.handle("export", async (e, t) => {
  let f = await dialog.showSaveDialog({
    defaultPath: "Crimson-" + Date.now() + ".json",
    filters: [{ name: "回放", extensions: ["json"] }],
  });
  if (!f.canceled) {
    fs.writeFileSync(f.filePath, JSON.stringify(t));
    return true;
  }
});
