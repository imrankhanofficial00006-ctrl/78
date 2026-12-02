// cr: Abdul MD
// maker/sertifikatnasa — satu file: metadata + kode feature (gabungan se engine7/plugins/maker/sertifikatnasa.js)
const __hm = require("../../lib/adapter/e7.js")
const __meta = {
  "name": "sertifikatnasa",
  "command": [
    "sertifikatnasa",
    "nasacert",
    "sertifnasa",
    "sertifikat-nasa"
  ],
  "category": "maker",
  "desc": "Generate Image Sertifikat NASA ke sath Name custom",
  "usage": ".sertifikatnasa <nama>",
  "owner": false,
  "group": false,
  "private": false,
  "premium": false,
  "cooldown": 5,
  "energi": 1,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/maker").split('\\').join('/')
module.exports = __hm.plugin("maker/sertifikatnasa", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/sertifikatnasa.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const fetch = __hmDef(require("node-fetch"));
  const { withNetworkRetry, formatNetworkError } = require("../../lib/ext/src/lib/haimiya-network.js");
  
  const pluginConfig = {
    name: "sertifikatnasa",
    alias: ["nasacert", "sertifnasa", "sertifikat-nasa"],
    category: "maker",
    description: "Generate tasveer Sertifikat NASA ke sath naam custom",
    usage: ".sertifikatnasa <naam>",
    example: ".sertifikatnasa John Doe",
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 5,
    energi: 1,
    isEnabled: true,
  };
  
  async function handler(m, { sock, text }) {
    // Ambil naam se input ya istemal karein pushName pengirim agar nahi diisi
    const nameQuery = text ? text.trim() : m.pushName;
  
    if (!nameQuery) {
      return m.reply(`⚠️ *Format Ghalat*\n\nPenggunaan:\n\`.sertifikatnasa <naam>\`\n\nMisaal:\n\`.sertifikatnasa John Doe\``);
    }
  
    const apiUrl = `https://api.nexray.web.id/maker/sertifikat-nasa?nama=${encodeURIComponent(nameQuery)}`;
  
    await m.react('⏳');
  
    try {
      const response = await withNetworkRetry(() => fetch(apiUrl, { timeout: 30000 }));
      const contentType = response.headers.get('content-type') || '';
  
      // Agar API mengembalikan tasveer langsung (Buffer)
      if (contentType.includes('image')) {
        const imageBuffer = await response.buffer();
        await sock.sendMessage(m.chat, {
          image: imageBuffer,
          caption: `📜 *SERTIFIKAT NASA GENERATED* 🚀\n\n👤 *Atas Naam:* ${nameQuery}`
        }, { quoted: m });
        await m.react('✅');
        return;
      }
  
      // Agar API mengembalikan JSON
      const resJson = await response.json();
      if ((resJson.status || resJson.success) && resJson.result) {
        const imageUrl = typeof resJson.result === 'string' ? resJson.result : resJson.result.url;
        await sock.sendMessage(m.chat, {
          image: { url: imageUrl },
          caption: `📜 *SERTIFIKAT NASA GENERATED* 🚀\n\n👤 *Atas Naam:* ${nameQuery}`
        }, { quoted: m });
        await m.react('✅');
      } else {
        await m.react('❌');
        m.reply(`❌ *Nakaam generate:* ${resJson.message || 'Terjadi kesalahan pada server API.'}`);
      }
  
    } catch (err) {
      console.error('[SERTIFIKAT NASA ERROR]', err);
      await m.react('❌');
      await m.reply(`❌ *Nakaam:* ${formatNetworkError(err, 'AlwaysCodex Sertifikat NASA')}`);
    }
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
