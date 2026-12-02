// cr: Abdul MD
// owner/setbgwelcome — satu file: metadata + kode feature (gabungan se engine8/plugins/owner/setbgwelcome.js)
const __hm = require("../../lib/adapter/e8.js")
const __meta = {
  "name": "setbgwelcome",
  "command": [
    "setbgwelcome",
    "bgwelcome",
    "changebgwelcome"
  ],
  "category": "owner",
  "desc": "change karein background welcome/goodbye/statsgc",
  "usage": ".setbgwelcome set/del/info/reset",
  "owner": true,
  "group": false,
  "private": false,
  "premium": false,
  "admin": false,
  "botAdmin": false,
  "cooldown": 0,
  "energi": 0,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/owner").split('\\').join('/')
module.exports = __hm.plugin("owner/setbgwelcome", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/setbgwelcome.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const fs = __hmDef(require("fs"));
  const path = __hmDef(require("path"));
  
  const pluginConfig = {
    name: "setbgwelcome",
    alias: ["bgwelcome", "changebgwelcome"],
    category: "owner",
    description: "Badlein background welcome/goodbye/statsgc",
    usage: ".setbgwelcome set/del/info/reset",
    example: ".setbgwelcome set",
    isOwner: true,
    isPremium: false,
    isEnabled: true,
  };
  
  const BG_DIR = path.join(process.cwd(), "assets", "images");
  const BG_PATH = path.join(BG_DIR, "bg-welcome.jpg");
  const BG_BACKUP_PATH = path.join(BG_DIR, "bg-welcome.backup.jpg");
  
  async function handler(m) {
    const action = (m.args?.[0] || "").toLowerCase();
  
    if (!action) {
      return m.reply(
  `🖼️ *SET BG WELCOME*
  
  • .setbgwelcome set
  > Reply tasveer ke liye mengganti background welcome/goodbye/statsgc
  
  • .setbgwelcome info
  > Check karein status background waqt ye
  
  • .setbgwelcome del
  > Delete karein background (fallback ke error/khali)
  
  • .setbgwelcome reset
  > Kembalikan ke background sebelumnya (backup terakhir)`
      );
    }
  
    if (action === "info") {
      if (!fs.existsSync(BG_PATH)) {
        return m.reply("❌ Background welcome abhi nahi tersedia.");
      }
  
      const stat = fs.statSync(BG_PATH);
      const hasBackup = fs.existsSync(BG_BACKUP_PATH);
  
      return m.reply(
  `✅ Background welcome tersedia
  
  📁 File   : bg-welcome.jpg
  📦 Size   : ${(stat.size / (1024 * 1024)).toFixed(2)} MB
  🗓️ Tabdeel kiya gaya : ${stat.mtime.toLocaleString("id-ID")}
  🔄 Backup : ${hasBackup ? "ada" : "tidak ada"}`
      );
    }
  
    if (action === "del") {
      if (!fs.existsSync(BG_PATH)) {
        return m.reply("❌ Background welcome nahi mila.");
      }
  
      try {
        fs.unlinkSync(BG_PATH);
        return m.reply("✅ Background welcome kamyab delete kiya gaya.");
      } catch (err) {
        return m.reply(`❌ Nakaam delete kar raha file: ${err.message}`);
      }
    }
  
    if (action === "reset") {
      if (!fs.existsSync(BG_BACKUP_PATH)) {
        return m.reply("❌ Nahi maujood hai backup background sebelumnya.");
      }
  
      try {
        fs.copyFileSync(BG_BACKUP_PATH, BG_PATH);
        return m.reply("✅ Background welcome dikembalikan ke versi sebelumnya.");
      } catch (err) {
        return m.reply(`❌ Nakaam reset background: ${err.message}`);
      }
    }
  
    if (action === "set") {
      if (!m.quoted) {
        return m.reply(
          "Reply gambar lalu ketik:\n*.setbgwelcome set*"
        );
      }
  
      const quotedMsg = m.quoted.msg || m.quoted;
      const mime = m.quoted.mimetype || quotedMsg?.mimetype || "";
      const isImageType =
        m.quoted.type === "imageMessage" ||
        m.quoted.msgType === "image" ||
        !!quotedMsg?.image;
  
      if (!mime.startsWith("image/") && !isImageType) {
        return m.reply(
          `❌ Jo direply zaroori hai berupa tasveer (jpg/png).\nTipe terdeteksi: ${mime || m.quoted.type || "unknown"}`
        );
      }
  
      await m.reply("⏳ Ho raha download kar raha aur menyimpan background naya, meherbani kar ke intezar karein...");
  
      try {
        let downloadFunc = m.quoted.download || m.quoted.downloadMediaMessage || m.download;
        let buffer;
  
        if (typeof downloadFunc === "function") {
          buffer = await downloadFunc.call(m.quoted);
        } else if (m.msg?.download && typeof m.msg.download === "function") {
          buffer = await m.msg.download();
        }
  
        if (!buffer) {
          return m.reply("❌ Nakaam download kar raha tasveer. Metode download nahi didukung oleh struktur base bot Aap.");
        }
  
        if (!fs.existsSync(BG_DIR)) {
          fs.mkdirSync(BG_DIR, { recursive: true });
        }
  
        if (fs.existsSync(BG_PATH)) {
          fs.copyFileSync(BG_PATH, BG_BACKUP_PATH);
        }
  
        fs.writeFileSync(BG_PATH, buffer);
  
        return m.reply(
          "✅ Background welcome berhasil diganti.\nBerlaku otomatis untuk fitur welcome, goodbye, dan statsgc.\n\nGunakan *.setbgwelcome reset* jika ingin kembali ke background sebelumnya."
        );
      } catch (error) {
        console.error(error);
        return m.reply(`❌ Koi error aa gaya hai waqt menyimpan background: ${error.message}`);
      }
    }
  
    return m.reply(
      "❌ Pilihan ghalat hai. Istemal karein: *set*, *del*, *info*, ya *reset*"
    );
  }
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
