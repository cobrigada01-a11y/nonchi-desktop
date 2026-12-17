// Sahifaga hech qanday Node imkoniyati berilmaydi (xavfsizlik). Faqat ilova ekanini bildiruvchi belgi.
const { contextBridge } = require("electron");
contextBridge.exposeInMainWorld("nonchiDesktop", { platform: process.platform, version: "1.0.0" });
