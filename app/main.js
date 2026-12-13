const { app, BrowserWindow } = require("electron");
const v2test = !app.isPackaged && process.argv.includes("--v2");
const test =
  v2test ||
  (!app.isPackaged &&
    (process.argv.includes("--shots") || process.argv.includes("--input")));
if (test) require("fs").mkdirSync("shots", { recursive: true });
if (test)
  app.setPath(
    "userData",
    require("path").resolve(v2test ? "shots/v2-profile" : "shots"),
  );
require("./resources");
app.whenReady().then(async () => {
  const win = new BrowserWindow({
    width: 1280,
    height: 760,
    minWidth: 760,
    minHeight: 500,
    backgroundColor: "#111014",
    show: !test,
    webPreferences: {
      backgroundThrottling: false,
      preload: require("path").join(__dirname, "preload.js"),
    },
  });
  win.removeMenu();
  let c = win.webContents;
  c.setWindowOpenHandler(() => ({ action: "deny" }));
  c.on("will-navigate", (e) => e.preventDefault());
  c.on("before-input-event", (e, k) => {
    if (k.type === "keyDown" && k.key === "F11" && !k.isAutoRepeat) {
      e.preventDefault();
      win.setFullScreen(!win.isFullScreen());
    }
  });
  if (test) c.on("console-message", (e) => console.log(e.message));
  await win.loadFile("index.html");
  if (test)
    require(
      process.env.ART_QA ? "../tests/art" : v2test
        ? "../tests/v2"
        : process.argv.includes("--input")
          ? "../tests/input"
          : "../tests/screens",
    )(win)
      .then(() => app.quit())
      .catch((e) => {
        console.error(e);
        app.exit(1);
      });
});
app.on("window-all-closed", () => app.quit());
