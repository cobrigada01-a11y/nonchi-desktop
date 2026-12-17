// Nonchi Markaz — Windows va macOS uchun desktop ilova (Electron). Markaz veb-ilovasini (nonchi.uz/markaz) alohida
// oynada ochadi: o'z belgisi, menyusi, bitta nusxa; begona havolalar tizim brauzerida ochiladi.
const { app, BrowserWindow, Menu, shell, session, ipcMain, net } = require("electron");
const path = require("node:path");
const fs = require("node:fs");

// Egasi 17.12.2026: ilova Markaz emas — har korxona O'Z tizimini ochadi (masalan <manzil>.nonchi.uz).
// Birinchi ochilishda korxona manzili so'raladi va eslab qolinadi; menyuda «Korxonani almashtirish».
const MARKAZ = "https://nonchi.uz/markaz";
// Nonchi'ga o'tmagan eski manzillar (korxona nomi ilovada ko'rsatilmaydi, faqat manzil yozilganda ochiladi).
const LEGACY = { ovela: "https://non-mocha.vercel.app" };
const OWN = new Set(["nonchi.uz", "www.nonchi.uz"]);
const cfgPath = () => path.join(app.getPath("userData"), "korxona.json");
function savedUrl() {
  try {
    const u = JSON.parse(fs.readFileSync(cfgPath(), "utf8")).url;
    return typeof u === "string" && u.startsWith("https://") ? u : null;
  } catch {
    return null;
  }
}
function saveUrl(u) {
  fs.mkdirSync(path.dirname(cfgPath()), { recursive: true });
  if (u) fs.writeFileSync(cfgPath(), JSON.stringify({ url: u }));
  else fs.rmSync(cfgPath(), { force: true });
}
let current = null;
function startUrl() {
  return current;
}
// Google kirishi (redirect oqimi) ilova ichida o'tadi: accounts.google.com va uning sahifalari.
const GOOGLE = /(^|\.)google\.com$|(^|\.)gstatic\.com$|(^|\.)googleusercontent\.com$/;

function allowedInApp(raw) {
  try {
    const u = new URL(raw);
    if (u.protocol !== "https:") return false;
    const cur = current ? new URL(current).hostname : null;
    return OWN.has(u.hostname) || u.hostname === cur || GOOGLE.test(u.hostname);
  } catch {
    return false;
  }
}

let win = null;

function createWindow() {
  win = new BrowserWindow({
    width: 1320,
    height: 860,
    minWidth: 900,
    minHeight: 600,
    title: "Nonchi Markaz",
    backgroundColor: "#141614",
    icon: path.join(__dirname, "build", "icon.png"),
    show: false,
    webPreferences: {
      preload: path.join(__dirname, "preload.js"),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
      spellcheck: false,
    },
  });
  win.once("ready-to-show", () => win.show());
  // Yangi oyna so'rovi (target=_blank): o'z saytimiz — shu oynada, boshqasi — tizim brauzerida.
  win.webContents.setWindowOpenHandler(({ url }) => {
    if (allowedInApp(url)) {
      win.loadURL(url);
    } else if (/^https?:/.test(url)) {
      shell.openExternal(url);
    }
    return { action: "deny" };
  });
  win.webContents.on("will-navigate", (e, url) => {
    if (url.startsWith("file:")) return;
    if (!allowedInApp(url)) {
      e.preventDefault();
      if (/^https?:/.test(url)) shell.openExternal(url);
    }
  });
  current = savedUrl();
  if (current) win.loadURL(current);
  else win.loadFile(path.join(__dirname, "start.html"));
}

async function reachable(url) {
  try {
    const r = await net.fetch(url, { method: "GET", redirect: "follow" });
    return r.status < 400;
  } catch {
    return false;
  }
}

ipcMain.handle("open-company", async (_e, slug) => {
  if (typeof slug !== "string" || !/^[a-z0-9-]{2,40}$/.test(slug)) return { ok: false };
  const url = LEGACY[slug] ?? `https://${slug}.nonchi.uz`;
  if (!(await reachable(url))) return { ok: false };
  current = url;
  saveUrl(url);
  win.loadURL(url);
  return { ok: true };
});
ipcMain.handle("open-markaz", () => {
  current = MARKAZ;
  saveUrl(MARKAZ);
  win.loadURL(MARKAZ);
  return { ok: true };
});

function buildMenu() {
  const isMac = process.platform === "darwin";
  const template = [
    ...(isMac ? [{ role: "appMenu" }] : []),
    { role: "editMenu" },
    {
      label: "Ko'rinish",
      submenu: [
        { label: "Bosh sahifa", accelerator: "CmdOrCtrl+Shift+H", click: () => win && (current ? win.loadURL(current) : null) },
        {
          label: "Korxonani almashtirish",
          click: () => {
            current = null;
            saveUrl(null);
            win && win.loadFile(path.join(__dirname, "start.html"));
          },
        },
        { role: "reload", label: "Yangilash" },
        { type: "separator" },
        { role: "resetZoom" },
        { role: "zoomIn" },
        { role: "zoomOut" },
        { type: "separator" },
        { role: "togglefullscreen" },
      ],
    },
    { role: "windowMenu" },
  ];
  Menu.setApplicationMenu(Menu.buildFromTemplate(template));
}

if (!app.requestSingleInstanceLock()) {
  app.quit();
} else {
  app.on("second-instance", () => {
    if (win) {
      if (win.isMinimized()) win.restore();
      win.focus();
    }
  });
  app.setAsDefaultProtocolClient("nonchi");
  app.whenReady().then(() => {
    // Google ichki brauzerni «Electron» belgisi bo'yicha rad etadi: oddiy Chrome belgisini qoldiramiz.
    const ua = session.defaultSession.getUserAgent().replace(/\s?Electron\/\S+/, "").replace(/\s?nonchi-markaz\/\S+/i, "");
    session.defaultSession.setUserAgent(ua);
    buildMenu();
    createWindow();
    app.on("activate", () => {
      if (BrowserWindow.getAllWindows().length === 0) createWindow();
    });
  });
  app.on("window-all-closed", () => {
    if (process.platform !== "darwin") app.quit();
  });
}
