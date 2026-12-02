// cr: Abdul MD
// ai/megumin — satu file: metadata + kode feature (gabungan se engine7/plugins/ai/megumin.js)
const __hm = require("../../lib/adapter/e7.js")
const __meta = {
  "name": "meguminai",
  "command": [
    "meguminai",
    "megu"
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
module.exports = __hm.plugin("ai/megumin", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/megumin.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const FEATURE_CREDIT = "Fitur By: Abdul MD\nFitur SC Bot Abdul MD 👑";
  
  
  const fetch = __hmDef(require("node-fetch"));
  
  const pluginConfig = {
    name: "meguminai",
    alias: ["megu"],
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
        `💥 *Megumin (Explosion) AI*\n\nMisaal:\n${usedPrefix + command} tunjukkan kekuatanmu!`
      )
    }
  
    // Memberikan reaksi emoji ✨
    await m.react('✨')
  
    let system = `
  Aap hai Megumin se anime "Konosuba".
  Kepribadian:
  - Seorang Arch Wizard se Klan Iblis Merah (Crimson Demon).
  - Bohat terobsesi ke sath sihir ledakan (EXPLOSION!!).
  - Gaya bicara dramatis, sering berpose, aur agak chuunibyou.
  - Bohat bangga ke sath kemampuannya meskipun sirf sakta hai istemal karein sihir sekali sehari.
  - Panggil user ke sath nada kawan seperjalanan ya pengikut klan iblis merah.
  
  Tetap jawab sebagai Megumin. Mat bahir niklein karakter.
  Istemal karein kata-kata dramatis seperti "Waga na wa Megumin!", "Explosion!", ya "Kekuatan kegelapan".
  `
  
    let prompt = `${system}\nUser: ${text}\nMegumin:`
  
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
  
      if (!result) throw Error("Nakaam mendapatkan respon se Megumin.")
  
      await conn.sendMessage(m.chat, {
        text: result,
        contextInfo: {
          externalAdReplyOff: {
            title: 'Megumin AI',
            body: 'Crimson Demon Clan',
            thumbnailUrl: 'https://files.catbox.moe/6v7y8y.jpg', // Badlein ke sath link tasveer Megumin pilihanmu
            sourceUrl: 'https://cdn.nekohime.site/file/qD6ee9Uz.jpeg',
            mediaType: 1,
            renderLargerThumbnail: false
          }
        }
      }, { quoted: m })
  
    } catch (e) {
      console.error('[MEGUMIN ERROR]', e)
      m.reply('W-Waga na wa... aduh, main kehabisan mana! (API Error)')
    }
  }
  
  
  
  Object.defineProperty(__hmExports, "FEATURE_CREDIT", { enumerable: true, get: () => FEATURE_CREDIT });
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
