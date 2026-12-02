// cr: Abdul MD
// ai/humanizer — satu file: metadata + kode feature (gabungan se engine7/plugins/ai/humanizer.js)
const __hm = require("../../lib/adapter/e7.js")
const __meta = {
  "name": "humanize",
  "command": [
    "humanize",
    "humanizer",
    "aihumanize",
    "zerogpt"
  ],
  "category": "ai",
  "desc": "change karein teks AI-generated jadi lebih natural (Humanized)",
  "usage": ".humanize <teks> (atau reply teks)",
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
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/ai").split('\\').join('/')
module.exports = __hm.plugin("ai/humanizer", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/humanizer.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const fetch = __hmDef(require("node-fetch"));
  const { withNetworkRetry, formatNetworkError } = require("../../lib/ext/src/lib/haimiya-network.js");
  
  const pluginConfig = {
    name: "humanize",
    alias: ["humanizer", "aihumanize", "zerogpt"],
    category: "ai",
    description: "Tabdeel karein text AI-generated jadi zyada natural (Humanized)",
    usage: ".humanize <text> (ya reply text)",
    example: ".humanize Berdasarkan analisis yang mendalam...",
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 5,
    energi: 1,
    isEnabled: true,
  };
  
  async function handler(m, { sock, text }) {
    // Ambil text se input langsung Ya se paigham jo di-reply (quoted text)
    let queryText = text || (m.quoted && m.quoted.text ? m.quoted.text : '');
  
    if (!queryText) {
      return m.reply(
        `⚠️ *Format Ghalat*\n\n` +
        `Penggunaan:\n\`.humanize <text>\` ya reply paigham text AI ke sath \`.humanize\`\n\n` +
        `Misaal:\n\`.humanize Berdasarkan analisis jo mendalam, sakta hai disimpulkan bahwa... (min. 50 karakter)\``
      );
    }
  
    queryText = queryText.trim();
  
    // Validasi limit minimal karakter (sesuai dokumentasi API: min 50 karakter)
    if (queryText.length < 50) {
      return m.reply(`⚠️ *Text Terlalu Pendek!*\nMinimal text jo di-humanize hai *50 karakter*. Text aap waqt ye: ${queryText.length} karakter.`);
    }
  
    const apiUrl = `https://api.nexray.web.id/ai/humanizer?teks=${encodeURIComponent(queryText)}`;
  
    await m.react('⏳');
  
    try {
      const response = await withNetworkRetry(() => fetch(apiUrl, { timeout: 30000 }));
      const res = await response.json();
  
      // Mengakomodasi respons 'kamyab' sesuai spesifikasi JSON API
      if ((!res.success && !res.status) || !res.result) {
        await m.react('❌');
        return m.reply(`❌ *Nakaam:* Nahi mendapat respon se server Humanizer.`);
      }
  
      const humanizedResult = res.result;
  
      await m.react('✅');
      await m.reply(
        `✨ *AI TEXT HUMANIZER* ✨\n\n` +
        `${humanizedResult}\n\n` +
        `📊 *Panjang Awal:* ${res.input_length || queryText.length} karakter | *Panjang Nateeja:* ${res.output_length || humanizedResult.length} karakter`
      );
  
    } catch (err) {
      console.error('[HUMANIZER ERROR]', err);
      await m.react('❌');
      await m.reply(`❌ *Nakaam:* ${formatNetworkError(err, 'AlwaysCodex Humanizer')}`);
    }
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
