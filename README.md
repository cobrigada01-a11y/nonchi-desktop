# Nonchi Markaz — desktop ilova (Windows + macOS)

Electron. nonchi.uz/markaz ni alohida oynada ochadi (o'z belgisi, menyu, bitta nusxa; begona havolalar tizim brauzerida).

- Ishga tushirish: `npm install`, keyin `npm start`
- macOS: `npm run dist:mac` (dmg qadamida xato bo'lsa: `dist/mac-arm64/Nonchi Markaz.app` ni `ditto -c -k --keepParent` bilan zip qiling)
- Windows: Windows kompyuterida `npm install`, keyin `npm run dist:win` — natija `dist/Nonchi Markaz Setup 1.0.0.exe`
- Imzosiz: macOS birinchi ochilishda ogohlantiradi (o'ng tugma → Open); Windows SmartScreen: «More info» → «Run anyway».
  Imzo: Apple Developer $99/yil (notarization); Windows — Microsoft Store (yakka dasturchiga tekin) yoki kod sertifikati.
- Google kirishi ilova ichida: user-agent'dan Electron belgisi olib tashlangan. Google bloklasa — tizim brauzeri + `nonchi://`
  orqali qaytarish (protokol ro'yxatga olingan, server qismi keyin).
