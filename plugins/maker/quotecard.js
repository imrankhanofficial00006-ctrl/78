// cr: Abdul MD
// maker/quotecard — satu file: metadata + kode feature (gabungan se engine7/plugins/maker/quotecard.js)
const __hm = require("../../lib/adapter/e7.js")
const __meta = {
  "name": "quotecard",
  "command": [
    "quotecard",
    "qcard",
    "cardquote",
    "makerquote"
  ],
  "category": "maker",
  "desc": "Generate quote card ke sath background gradient aur tipografi elegan",
  "usage": ".quotecard teks|author",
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
module.exports = __hm.plugin("maker/quotecard", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/quotecard.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const fetch = __hmDef(require("node-fetch"));
  const { withNetworkRetry, formatNetworkError } = require("../../lib/ext/src/lib/haimiya-network.js");
  
  const pluginConfig = {
    name: "quotecard",
    alias: ["qcard", "cardquote", "makerquote"],
    category: "maker",
    description: "Generate quote card ke sath background gradient aur tipografi elegan",
    usage: ".quotecard text|author",
    example: ".quotecard Jangan ragu menggapai bintang|@AlwaysCodex",
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 5,
    energi: 1,
    isEnabled: true,
  };
  
  async function handler(m, { sock, text }) {
    if (!text) {
      return m.reply(
        `⚠️ *Format Ghalat*\n\n` +
        `Penggunaan:\n\`.quotecard text|author\`\n\n` +
        `Misaal:\n\`.quotecard Mat ragu menggapai bintang|@AlwaysCodex\``
      );
    }
  
    // Parse argumen text aur author (pemisah menggunakan "|")
    let [quoteText, authorName] = text.split('|').map(v => v ? v.trim() : '');
  
    if (!quoteText) {
      return m.reply(`⚠️ Text likhein quote jo chahte hain banaya gaya!\n\nMisaal:\n\`.quotecard Tetap semangat mencapai mimpi|@Geto\``);
    }
  
    // Agar author nahi diisi, automatic menggunakan pushname / naam pengirim
    const authorQuery = authorName || m.pushName || 'Anonymous';
    const apiUrl = `https://api.nexray.web.id/maker/quotecard?text=${encodeURIComponent(quoteText)}&author=${encodeURIComponent(authorQuery)}`;
  
    await m.react('⏳');
  
    try {
      const response = await withNetworkRetry(() => fetch(apiUrl, { timeout: 30000 }));
      const contentType = response.headers.get('content-type') || '';
  
      // Agar API mengembalikan tasveer langsung (Buffer)
      if (contentType.includes('image')) {
        const imageBuffer = await response.buffer();
        await sock.sendMessage(m.chat, {
          image: imageBuffer,
          caption: `✨ *Quote Card Generated!*`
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
          caption: `✨ *Quote Card Generated!*`
        }, { quoted: m });
        await m.react('✅');
      } else {
        await m.react('❌');
        m.reply(`❌ *Nakaam generate:* ${resJson.message || 'Terjadi kesalahan pada server API.'}`);
      }
  
    } catch (err) {
      console.error('[QUOTE CARD ERROR]', err);
      await m.react('❌');
      await m.reply(`❌ *Nakaam:* ${formatNetworkError(err, 'AlwaysCodex Quote Card')}`);
    }
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
