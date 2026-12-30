const { contextBridge, ipcRenderer } = require("electron");
const call = (op, ...a) => ipcRenderer.invoke("fs", op, ...a).catch(e => { throw new Error((e.code || "EIO") + ": " + e.message); });
let handler = null;
const queue = [];
ipcRenderer.on("open-file", (_e, p) => handler ? handler(p) : queue.push(p));
const desktop = {
  fs: {
    readFile: (p, enc) => call("readFile", p, enc),
    writeFile: (p, d, enc) => call("writeFile", p, d, enc),
    readdir: p => call("readdir", p),
    exists: p => call("exists", p)
  },
  os: { platform: async () => process.platform },
  dialog: { open: dir => ipcRenderer.invoke("dialog-open", dir), save: def => ipcRenderer.invoke("dialog-save", def) },
  shell: { trashItem: p => ipcRenderer.invoke("trash", p), showItemInFolder: p => ipcRenderer.invoke("show-in-folder", p) },
  window: { print: () => ipcRenderer.invoke("print"), cores: c => ipcRenderer.invoke("cores", c) },
  update: { check: () => ipcRenderer.invoke("update-check"), install: f => ipcRenderer.invoke("update-install", f) },
  app: { dock: { setIcon: url => ipcRenderer.invoke("icon", url) } },
  onOpenFile: fn => { handler = fn; queue.splice(0).forEach(fn); ipcRenderer.invoke("ready").then(l => l.forEach(fn)); }
};
contextBridge.exposeInMainWorld("claude", { use: async name => (name === "desktop" ? desktop : null) });
