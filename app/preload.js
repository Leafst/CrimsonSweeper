const { contextBridge, ipcRenderer } = require("electron");
contextBridge.exposeInMainWorld("library", {
  catalog: (d) => ipcRenderer.sendSync("catalog", d),
  folder: () => ipcRenderer.invoke("folder"),
  export: (t) => ipcRenderer.invoke("export", t),
});
