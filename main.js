// Nonchi Markaz — Windows va macOS uchun desktop ilova (Electron). Markaz veb-ilovasini (nonchi.uz/markaz) alohida
// oynada ochadi: o'z belgisi, menyusi, bitta nusxa; begona havolalar tizim brauzerida ochiladi.
const { app, BrowserWindow, Menu, shell, session } = require("electron");
const path = require("node:path");

const START = "https://nonchi.uz/markaz";
const OWN = new Set(["nonchi.uz", "www.nonchi.uz"]);
// Google kirishi (redirect oqimi) ilova ichida o'tadi: accounts.google.com va uning sahifalari.
const GOOGLE = /(^|\.)google\.com$|(^|\.)gstatic\.com$|(^|\.)googleusercontent\.com$/;

function allowedInApp(raw) {
  try {
    const u = new URL(raw);
    if (u.protocol !== "https:") return false;
    return OWN.has(u.hostname) || GOOGLE.test(u.hostname);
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
    if (!allowedInApp(url)) {
      e.preventDefault();
      if (/^https?:/.test(url)) shell.openExternal(url);
    }
  });
  win.loadURL(START);
}

function buildMenu() {
  const isMac = process.platform === "darwin";
  const template = [
    ...(isMac ? [{ role: "appMenu" }] : []),
    { role: "editMenu" },
    {
      label: "Ko'rinish",
      submenu: [
        { label: "Markaz bosh sahifasi", accelerator: "CmdOrCtrl+Shift+H", click: () => win && win.loadURL(START) },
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
