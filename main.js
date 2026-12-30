const { app, BrowserWindow, ipcMain, nativeImage, nativeTheme, dialog, shell } = require("electron");
const path = require("path");
const fs = require("fs/promises");

let win = null;
const pending = [];

// Sem a barra de título do Windows: os botões da janela ficam no topo do app, na cor do tema.
// A última cor fica guardada para a janela já abrir certa, sem piscar.
const TOPO = 55;
const arqCores = () => path.join(app.getPath("userData"), "janela.json");
const coresOk = c => c && [c.fundo, c.botoes].every(x => /^#[0-9a-f]{6}$/i.test(x));
const barra = c => ({ color: c.fundo, symbolColor: c.botoes, height: TOPO });
async function lerCores() {
  try { const c = JSON.parse(await fs.readFile(arqCores(), "utf8")); if (coresOk(c)) return c; } catch {}
  return { fundo: "#14161a", botoes: "#f1f2f4", escuro: true };
}
ipcMain.handle("cores", async (_e, c) => {
  if (!win || !coresOk(c)) return;
  nativeTheme.themeSource = c.escuro ? "dark" : "light";
  win.setBackgroundColor(c.fundo);
  win.setTitleBarOverlay(barra(c));
  await fs.writeFile(arqCores(), JSON.stringify({ fundo: c.fundo, botoes: c.botoes, escuro: !!c.escuro })).catch(() => {});
});
const fileArgs = argv => argv.slice(app.isPackaged ? 1 : 2).filter(a => !a.startsWith("-") && a !== ".");

// uma janela só: abrir outro arquivo manda para a janela que já está aberta
if (!app.requestSingleInstanceLock()) app.quit();
else {
  app.on("second-instance", (_e, argv) => {
    for (const f of fileArgs(argv)) send(f);
    if (win) { if (win.isMinimized()) win.restore(); win.focus(); }
  });
  app.whenReady().then(async () => {
    const cores = await lerCores();
    nativeTheme.themeSource = cores.escuro ? "dark" : "light";
    pending.push(...fileArgs(process.argv));
    win = new BrowserWindow({
      width: 1280, height: 820, minWidth: 640, minHeight: 420,
      backgroundColor: cores.fundo, title: "Rascunho", autoHideMenuBar: true,
      titleBarStyle: "hidden", titleBarOverlay: barra(cores),
      icon: path.join(__dirname, "app", "icon.png"),
      webPreferences: { preload: path.join(__dirname, "preload.js"), contextIsolation: true }
    });
    win.loadFile(path.join(__dirname, "app", "index.html"));
  });
  app.on("window-all-closed", () => app.quit());
}
function send(f) { const p = path.resolve(f); if (win?.webContents && ready) win.webContents.send("open-file", p); else pending.push(p); }
let ready = false;
ipcMain.handle("ready", () => { ready = true; const l = pending.splice(0).map(f => path.resolve(f)); return l; });
ipcMain.handle("fs", async (_e, op, ...a) => {
  switch (op) {
    case "readFile": return fs.readFile(a[0], a[1] || "utf8");
    case "writeFile": return fs.writeFile(a[0], a[1], a[2] || "utf8");
    case "readdir": return (await fs.readdir(a[0], { withFileTypes: true })).map(d => ({ name: d.name, isFile: d.isFile(), isDirectory: d.isDirectory(), isSymbolicLink: d.isSymbolicLink() }));
    case "exists": return fs.access(a[0]).then(() => true, () => false);
  }
});
ipcMain.handle("icon", (_e, url) => { win?.setIcon(nativeImage.createFromDataURL(url)); return { written: true }; });

const TEXT_EXT = ["txt", "md", "markdown", "log", "ini", "cfg", "conf", "env", "xml", "xsd", "xsl", "xslt", "wsdl", "config", "csproj", "json", "jsonc", "har", "csv", "tsv", "sql", "yml", "yaml", "toml", "css", "scss", "html", "htm", "js", "mjs", "ts", "tsx", "jsx", "ps1", "bat", "cmd", "sh", "py", "rb", "go", "java", "cs", "c", "cpp", "h", "php", "svg", "rtf", "nfo", "srt", "properties", "gitignore"];
const FILTERS = [{ name: "Arquivos de texto", extensions: TEXT_EXT }, { name: "Markdown (*.md)", extensions: ["md", "markdown"] }, { name: "Texto (*.txt)", extensions: ["txt"] }, { name: "XML", extensions: ["xml", "xsd", "xsl", "wsdl", "config"] }, { name: "JSON", extensions: ["json", "jsonc", "har"] }, { name: "Todos os arquivos (*.*)", extensions: ["*"] }];
const saveFilters = def => { const e = path.extname(def || "").slice(1).toLowerCase(); return e ? [{ name: `Mesmo tipo (*.${e})`, extensions: [e] }, ...FILTERS] : [{ name: "Texto (*.txt)", extensions: ["txt"] }, ...FILTERS]; };
ipcMain.handle("dialog-open", async (_e, dir) => { const r = await dialog.showOpenDialog(win, { defaultPath: dir, properties: ["openFile", "multiSelections"], filters: FILTERS }); return r.canceled ? [] : r.filePaths; });
ipcMain.handle("dialog-save", async (_e, def) => { const r = await dialog.showSaveDialog(win, { defaultPath: def, filters: saveFilters(def) }); return r.canceled ? null : r.filePath; });
ipcMain.handle("trash", (_e, p) => shell.trashItem(p));
ipcMain.handle("show-in-folder", (_e, p) => shell.showItemInFolder(p));
ipcMain.handle("print", () => new Promise(res => win.webContents.print({}, ok => res(ok))));

// atualizações pelo GitHub Releases (repositório público natancoelho/rascunho)
const { autoUpdater } = require("electron-updater");
autoUpdater.autoDownload = false;
autoUpdater.autoInstallOnAppQuit = false;
ipcMain.handle("update-check", async () => {
  if (!app.isPackaged) return null;
  try {
    const r = await autoUpdater.checkForUpdates();
    const v = r?.updateInfo?.version;
    return v && v !== app.getVersion() && r.isUpdateAvailable !== false ? { version: v, current: app.getVersion() } : null;
  } catch { return null; }
});
ipcMain.handle("update-install", async () => {
  try { await autoUpdater.downloadUpdate(); setTimeout(() => autoUpdater.quitAndInstall(false, true), 300); return true; }
  catch { return false; }
});
