# Nonchi — desktop ilova (Windows + macOS)

Electron. nonchi.uz/markaz ni alohida oynada ochadi (o'z belgisi, menyu, bitta nusxa; begona havolalar tizim brauzerida).

- Ishga tushirish: `npm install`, keyin `npm start`
- macOS: `npm run dist:mac` (dmg qadamida xato bo'lsa: `dist/mac-arm64/Nonchi Markaz.app` ni `ditto -c -k --keepParent` bilan zip qiling)
- Windows: Windows kompyuterida `npm install`, keyin `npm run dist:win` — natija `dist/Nonchi Markaz Setup 1.0.0.exe`
- Imzosiz: macOS birinchi ochilishda ogohlantiradi (o'ng tugma → Open); Windows SmartScreen: «More info» → «Run anyway».
  Imzo: Apple Developer $99/yil (notarization); Windows — Microsoft Store (yakka dasturchiga tekin) yoki kod sertifikati.
- Google kirishi ilova ichida: user-agent'dan Electron belgisi olib tashlangan. Google bloklasa — tizim brauzeri + `nonchi://`
  orqali qaytarish (protokol ro'yxatga olingan, server qismi keyin).

## Reliz (avtomatik)
`git tag v1.0.1 && git push --tags` → GitHub Actions (`.github/workflows/reliz.yml`) Windows `.exe` va macOS universal `.dmg`
ni yig'ib Release'ga qo'yadi. Sayt havolalari doim oxirgi relizga:
- https://github.com/cobrigada01-a11y/nonchi-desktop/releases/latest/download/Nonchi-mac.dmg
- https://github.com/cobrigada01-a11y/nonchi-desktop/releases/latest/download/Nonchi-Windows-Setup.exe
Imzosiz: macOS birinchi ochishda «Tizim sozlamalari → Maxfiylik va xavfsizlik → Baribir ochish»; Windows SmartScreen'da
«Batafsil → Baribir ishga tushirish». Imzo: Apple Developer $99/yil, Windows — Microsoft Store (bepul) yoki sertifikat.
