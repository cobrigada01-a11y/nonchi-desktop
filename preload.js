// Sahifaga Node imkoniyati berilmaydi (xavfsizlik). Faqat korxona tanlash uchun ikki chaqiruv.
const { contextBridge, ipcRenderer } = require("electron");
contextBridge.exposeInMainWorld("nonchiDesktop", {
  platform: process.platform,
  openCompany: (slug) => ipcRenderer.invoke("open-company", slug),
  openMarkaz: () => ipcRenderer.invoke("open-markaz"),
});
