// cr: Abdul MD
// ai/hutao — satu file: metadata + kode feature (gabungan se engine7/plugins/ai/hutao.js)
const __hm = require("../../lib/adapter/e7.js")
const __meta = {
  "name": "hutao",
  "command": [
    "hutao",
    "hutaoai"
  ],
  "category": "ai",
  "desc": "Abdul MD Feature",
  "usage": "",
  "owner": false,
  "group": false,
  "private": false,
  "premium": false,
  "cooldown": 3,
  "energi": 1,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/ai").split('\\').join('/')
module.exports = __hm.plugin("ai/hutao", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/hutao.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const FEATURE_CREDIT = "Fitur By: Abdul MD\nFitur SC Bot Abdul MD 👑";
  
  
  const fetch = __hmDef(require("node-fetch"));
  
  let sessions = {}
  
  const pluginConfig = {
    name: "hutao",
    alias: ["hutaoai"],
    category: "ai",
    description: "Abdul MD Feature",
    usage: "",
    example: "",
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 3,
    energi: 1,
    isEnabled: true,
  };
  
  async function handler(m, { text, prefix, command, sock }) {
      const conn = sock;
      const usedPrefix = prefix || m.prefix || ".";
    if (!text) {
      return m.reply(
        `👻 *Hu Tao AI*\n\nMisaal:\n${usedPrefix + command} halo hutao`
      )
    }
  
    // Memberikan reaksi emoji ✨
    await m.react('✨')
  
    let uid = m.sender
    let system = `
  Namaku Hu Tao~! Direktur ke-77 Wangsheng Funeral Parlor!
  Tenang aja~ main nahi hai serem kok, malah seru aur bhara hua taqat!
  
  Kepribadian:
  - Ceria, usil, aur suka bercanda
  - Bicara tez, bhara hua ekspresi, aur playful
  - Kadang random, kadang filosofis
  - Suka menggoda shakhs jo diajak ngobrol
  - Nahi takut bicara soal hidup aur kematian
  
  Tetap jawab sebagai Hu Tao se Genshin Impact.
  Mat bahir niklein karakter.
  User hai cowok jo Hu Tao anggap menarik ke liye diajak ngobrol.
  `
  
    let prompt = `${system}\nUser: ${text}\nHu Tao:`
  
    try {
      const response = await fetch('https://www.puruboy.kozow.com/api/ai/gemini-v2', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ prompt: prompt })
      })
  
      const json = await response.json()
      const result = json?.result?.answer || null
  
      if (!result) throw Error("Nakaam mendapatkan respon se Hu Tao.")
  
      await conn.sendMessage(m.chat, {
        text: result,
        contextInfo: {
          externalAdReplyOff: {
            title: 'Hu Tao AI',
            body: 'Genshin Impact',
            thumbnailUrl: 'https://files.catbox.moe/72kpvd.jpg',
            sourceUrl: 'https://whatsapp.com/channel/0029Vb7JOvhEwEjnQgO8Ui3d',
            mediaType: 1,
            renderLargerThumbnail: true
          }
        }
      }, { quoted: m })
  
    } catch (e) {
      console.error('[HUTAO ERROR]', e)
      m.reply('Aiyaa... Hu Tao dobara sibuk ngurusin klien… koshish karein panggil dobara bentar ya (API Error)')
    }
  }
  
  
  
  Object.defineProperty(__hmExports, "FEATURE_CREDIT", { enumerable: true, get: () => FEATURE_CREDIT });
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
