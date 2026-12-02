// cr: Abdul MD
// maker/fakett — satu file: metadata + kode feature (gabungan se engine7/plugins/maker/fakett.js)
const __hm = require("../../lib/adapter/e7.js")
const __meta = {
  "name": "fakett",
  "command": [
    "fakett",
    "faketiktok",
    "fakettprofile"
  ],
  "category": "maker",
  "desc": "banayein Image tampilan Profile TikTok palsu",
  "usage": ".fakett nama|username|verified|mengikuti|pengikut|suka|bio (sambil kirim/reply gambar)",
  "owner": false,
  "group": false,
  "private": false,
  "premium": false,
  "cooldown": 10,
  "energi": 2,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/maker").split('\\').join('/')
module.exports = __hm.plugin("maker/fakett", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/fakett.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const fetch = __hmDef(require("node-fetch"));
  const FormData = __hmDef(require("form-data"));
  
  const pluginConfig = {
    name: "fakett",
    alias: ["faketiktok", "fakettprofile"],
    category: "maker",
    description: "Banayein tasveer tampilan Profile TikTok palsu",
    usage: ".fakett naam|username|verified|mengikuti|pengikut|suka|bio (sambil bhejein/reply tasveer)",
    example: ".fakett Tes|Tes1|false|10|100|1000|Bio Saya",
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 10,
    energi: 2,
    isEnabled: true,
  };
  
  async function handler(m, { sock, text }) {
    // 1. Ambil target paigham (Paigham jo di-reply Ya paigham wo sendiri)
    const q = m.quoted ? m.quoted : m;
  
    // 2. Parse argumen se text (Pemisah tanda '|')
    if (!text) {
      return m.reply(
        `⚠️ *Format Ghalat*\n\n` +
        `Bhejein ya reply karein tasveer ke sath caption/text:\n` +
        `\`.fakett naam|username|verified|mengikuti|pengikut|suka|bio\`\n\n` +
        `Contoh:\n` +
        `\`.fakett Geto|getosuguru|true|15|10.5K|1M|Suguru Geto Official\``
      );
    }
  
    const [nama, username, verified, mengikuti, pengikut, suka, bio] = text.split('|').map(v => v ? v.trim() : '');
  
    if (!nama || !username) {
      return m.reply(`⚠️ Naam aur Username minimal zaroori hai diisi!\nMisaal: \`.fakett Geto|getosuguru|true|10|100|1000|Bio Main\``);
    }
  
    await m.react('⏳');
  
    try {
      // 3. Download Buffer Tasveer menggunakan fungsi download bawaan paigham
      let imageBuffer;
      if (typeof q.download === 'function') {
        imageBuffer = await q.download();
      } else if (typeof m.download === 'function') {
        imageBuffer = await m.download();
      } else {
        await m.react('❌');
        return m.reply("❌ Pastikan aap men-reply ya bhej raha **tasveer**!");
      }
  
      if (!imageBuffer || !Buffer.isBuffer(imageBuffer)) {
        await m.react('❌');
        return m.reply("❌ Nakaam mengambil buffer tasveer se paigham.");
      }
  
      // 4. Banayein Form Data Multipart
      const formData = new FormData();
      formData.append('apikey', '4ZtwE');
      formData.append('image', imageBuffer, { filename: 'tiktok_profile.jpg', contentType: 'image/jpeg' });
      formData.append('nama', nama);
      formData.append('username', username);
      formData.append('verified', verified || 'false');
      formData.append('mengikuti', mengikuti || '0');
      formData.append('pengikut', pengikut || '0');
      formData.append('suka', suka || '0');
      formData.append('bio', bio || '');
  
      // 5. Bhejein Request POST ke API
      const response = await fetch('https://api.theresav.biz.id/canvas/faketiktok', {
        method: 'POST',
        body: formData,
        headers: formData.getHeaders()
      });
  
      const contentType = response.headers.get('content-type') || '';
  
      // Agar Response Tasveer Buffer/Binary
      if (contentType.includes('image')) {
        const resultBuffer = await response.buffer();
        await sock.sendMessage(m.chat, {
          image: resultBuffer,
          caption: `✨ *Fake TikTok Profile Generated!*`
        }, { quoted: m });
        await m.react('✅');
        return;
      }
  
      // Agar Response JSON
      const resJson = await response.json();
      if (resJson.result && typeof resJson.result === 'string' && resJson.result.startsWith('http')) {
        await sock.sendMessage(m.chat, {
          image: { url: resJson.result },
          caption: `✨ *Fake TikTok Profile Generated!*`
        }, { quoted: m });
        await m.react('✅');
      } else {
        await m.react('❌');
        m.reply(`❌ *Nakaam generate:* ${resJson.message || 'Terjadi kesalahan pada server API.'}`);
      }
  
    } catch (err) {
      console.error('[FAKE TIKTOK ERROR]', err);
      await m.react('❌');
      await m.reply(`❌ *Terjadi Error:* ${err.message}`);
    }
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
