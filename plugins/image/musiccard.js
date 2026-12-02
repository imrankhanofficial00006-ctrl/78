// cr: Abdul MD
// canvas/musiccard — satu file: metadata + kode feature (gabungan se engine3/plugins/canvas/musiccard.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "musiccard",
  "command": [
    "musiccard",
    "mcard",
    "spotifycard"
  ],
  "category": "image",
  "desc": "banayein kartu Music (music card) keren se Image jo dikirim.",
  "usage": ".musiccard <judul>|<nama artis>",
  "owner": false,
  "group": false,
  "private": false,
  "premium": false,
  "admin": false,
  "botAdmin": false,
  "cooldown": 5,
  "energi": 2,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/canvas").split('\\').join('/')
module.exports = __hm.plugin("canvas/musiccard", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/musiccard.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const { downloadMediaMessage, getContentType } = require("../../lib/ext/src/lib/baileys.js");
  const { ImageUploadService } = require("node-upload-images");
  const axios = __hmDef(require("axios"));
  
  const pluginConfig = {
    name: "musiccard",
    alias: ["mcard", "spotifycard"],
    category: "maker",
    description: "Bana raha kartu Music (music card) keren se tasveer jo bheja gaya.",
    usage: ".musiccard <unwan>|<naam artis>",
    example: ".musiccard Rewrite The Stars|James Arthur",
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 5,
    energi: 2,
    isEnabled: true,
  };
  
  async function handler(m, { sock }) {
    const text = m.text?.trim();
  
    let mediaBuffer = null;
    let mimetype = null;
  
    if (m.quoted?.message) {
      const type = getContentType(m.quoted.message);
      if (type !== "imageMessage") {
        return m.reply("❌ *Waduh, itu bukan gambar!*\n\nKamu harus me-reply (membalas) pesan berupa *gambar* dengan format `.musiccard <unwan>|<naam>`.\n\nContoh: \nBalas gambar temanmu, lalu ketik: `.musiccard Perfect|Ed Sheeran`");
      }
      try {
        mediaBuffer = await downloadMediaMessage(
          { key: m.quoted.key, message: m.quoted.message },
          "buffer",
          {}
        );
        mimetype = m.quoted.message[type]?.mimetype;
      } catch (e) { globalThis.__haimiyaCatch?.(e);
        return m.reply("😔 *Nakaam mendownload tasveer.* Koshish karein bhejein ulang gambarnya ya.");
      }
    } else if (m.message) {
      const type = getContentType(m.message);
      if (type !== "imageMessage") {
        return m.reply("❌ *Waduh, gambarnya mana nih?*\n\nKamu harus mengirim sebuah gambar dengan caption (teks pelengkap) `.musiccard <unwan>|<naam>` atau reply gambar yang sudah ada.\n\nContoh: \nKirim gambar dengan caption: `.musiccard Perfect|Ed Sheeran`");
      }
      try {
        mediaBuffer = await downloadMediaMessage(
          { key: m.key, message: m.message },
          "buffer",
          {}
        );
        mimetype = m.message[type]?.mimetype;
      } catch (e) { globalThis.__haimiyaCatch?.(e);
        return m.reply("😔 *Nakaam mendownload tasveer.* Koshish karein bhejein ulang gambarnya ya.");
      }
    }
  
    if (!mediaBuffer) {
      return m.reply("❌ *Tasveer nahi terdeteksi!* Pastikan aap bhej raha tasveer ke sath sahi.");
    }
  
    if (!text) {
      return m.reply("❌ *Judul lagu dan artis belum diisi!*\n\nFormat penulisan yang benar adalah: `.musiccard <unwan>|<naam>`\nPisahkan judul dan nama artis dengan simbol pita ( | ).");
    }
  
    let judul = text;
    let nama = "Unknown Artist";
  
    if (text.includes("|")) {
      const parts = text.split("|");
      judul = parts[0].trim();
      nama = parts[1].trim() || m.pushName;
    }
  
    await m.react("🕕");
  
    try {
  
      const service = new ImageUploadService("pixhost.to");
      const uploadResult = await service.uploadFromBinary(mediaBuffer, "img.jpg");
  
      if (!uploadResult || !uploadResult.directLink) {
        await m.react("❌");
        return m.reply("⚠️ *Nakaam mengunggah tasveer!* Pastikan ukuran gambarnya nahi terlalu besar aur koshish karein dobara ya.");
      }
  
      const apiUrl = `https://api.nexray.eu.cc/canvas/musiccard?judul=${encodeURIComponent(judul)}&nama=${encodeURIComponent(nama)}&image_url=${encodeURIComponent(uploadResult.directLink)}`;
  
      const res = await axios.get(apiUrl, {
        responseType: "arraybuffer",
        timeout: 30000
      });
  
      if (res.headers["content-type"] && !res.headers["content-type"].includes("image")) {
        await m.react("❌");
        return m.reply("⚠️ *Nakaam bana raha Music Card.* Server merespon ke sath format jo ghalat.");
      }
  
      const cardBuffer = Buffer.from(res.data);
  
      await sock.sendMessage(m.chat, {
        image: cardBuffer,
        caption: `✨ *MUSIC CARD Kamyab Banaya gaya!* ✨\n\n🎧 *Unwan*: ${judul}\n🎤 *Artis*: ${nama}\n\nKeren banget kan hasilnya? Pamerin ke dost-temanmu yuk! 🚀`
      }, { quoted: m });
  
      await m.react("✅");
  
    } catch (err) { globalThis.__haimiyaCatch?.(err);
      console.error("[Music Card]", err.message);
      await m.react("☢");
      m.reply("😔 *Terjadi masalah di sistem kami.* \n\nSistem gagal menghubungi server pembuat kartu. Silakan coba beberapa saat lagi ya.");
    }
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
