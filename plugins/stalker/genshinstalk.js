// cr: Abdul MD
// stalker/genshinstalk — satu file: metadata + kode feature (gabungan se engine3/plugins/stalker/genshinstalk.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "genshinstalk",
  "command": [
    "genshinstalk",
    "genshin",
    "stalkgenshin",
    "gi"
  ],
  "category": "stalker",
  "desc": "dekhein Info akun Genshin Impact berdasarkan UID.",
  "usage": ".genshinstalk <uid>",
  "owner": false,
  "group": false,
  "private": false,
  "premium": false,
  "admin": false,
  "botAdmin": false,
  "cooldown": 10,
  "energi": 1,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/stalker").split('\\').join('/')
module.exports = __hm.plugin("stalker/genshinstalk", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/genshinstalk.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const axios = __hmDef(require("axios"));
  const te = __hmDef(require("../../lib/ext/src/lib/haimiya-error.js"));
  
  const pluginConfig = {
    name: "genshinstalk",
    alias: ["genshin", "stalkgenshin", "gi"],
    category: "stalker",
    description: "dekhein maloomat akun Genshin Impact berdasarkan UID.",
    usage: ".genshinstalk <uid>",
    example: ".genshinstalk 856012067",
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 10,
    energi: 1,
    isEnabled: true,
  };
  
  async function handler(m, { sock }) {
    const uid = m.text?.trim() || m.args[0];
  
    if (!uid) {
      return m.reply("❌ *UID Genshin-nya mana nih?*\n\nKamu harus memasukkan UID pemain Genshin Impact yang ingin di-stalk. \n\nContoh: `.genshinstalk 856012067`");
    }
  
    await m.react("🕕");
  
    try {
      const res = await axios.get(`https://api.nexray.eu.cc/stalker/genshin?id=${uid}`, {
        timeout: 30000,
        headers: {
          "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64)"
        }
      });
      
      const data = res.data;
  
      if (!data.status || !data.result) {
        await m.react("❌");
        return m.reply(`⚠️ *Talash Nakaam!*\n\nUID *${uid}* nahi mila ya profilnya diprivat. Pastikan UID jo aap daalein ho chuka sahi ya.`);
      }
  
      const r = data.result.player_info;
      const imageUrl = data.result.image_url;
      
      let caption = `🌟 *GENSHIN IMPACT STALK* 🌟\n\n`;
      caption += `Halo Traveler! Ye dia maloomat akun ke liye UID *${data.result.id}*:\n\n`;
      
      caption += `👤 *INFO PEMAIN*\n`;
      caption += `  - Nickname: *${r.nickname || "-"}*\n`;
      caption += `  - Adventure Rank (AR): ${r.level || "-"}\n`;
      caption += `  - World Level (WL): ${r.world_level || "-"}\n`;
      caption += `  - Signature: ${r.signature || "-"}\n\n`;
      
      caption += `🏆 *PENCAPAIAN*\n`;
      caption += `  - Total Achievement: ${r.achievements || "-"}\n`;
      caption += `  - Spiral Abyss: ${r.spiral_abyss || "Belum ada data"}\n`;
      if (r.theater) caption += `  - Imaginarium Theater: ${r.theater}\n`;
      if (r.stygian_onslaught) caption += `  - Stygian Onslaught: ${r.stygian_onslaught}\n`;
      caption += `\n`;
      
      caption += `Gimana, statnya bagus nggak? Pamerin ke dost-temanmu yuk! 🚀`;
  
      if (imageUrl) {
        await sock.sendMessage(m.chat, {
          image: { url: imageUrl },
          caption: caption
        }, { quoted: m });
      } else {
        await m.reply(caption);
      }
  
      await m.react("✅");
  
    } catch (error) { globalThis.__haimiyaCatch?.(error);
      console.error("[Genshin Stalk]", error.message);
      await m.react("☢");
      m.reply("😔 *Terjadi masalah di sistem kami.* \n\nSistem gagal menarik data dari server Genshin Impact. Silakan coba beberapa saat lagi ya.");
    }
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
