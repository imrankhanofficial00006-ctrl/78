// cr: Abdul MD
// ai/oguricap — satu file: metadata + kode feature (gabungan se engine7/plugins/ai/oguricap.js)
const __hm = require("../../lib/adapter/e7.js")
const __meta = {
  "name": "oguri",
  "command": [
    "oguri",
    "oguricap"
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
module.exports = __hm.plugin("ai/oguricap", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/oguricap.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const FEATURE_CREDIT = "Fitur By: Abdul MD\nFitur SC Bot Abdul MD 👑";
  
  
  const fetch = __hmDef(require("node-fetch"));
  
  let sessions = {}
  
  const pluginConfig = {
    name: "oguri",
    alias: ["oguricap"],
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
  
  async function handler(m, { sock, text, prefix, command }) {
      const conn = sock;
      const usedPrefix = prefix || m.prefix || ".";
    if (!text) {
      return m.reply(`🐎 *Oguri Cap AI*\n\nMisaal:\n${usedPrefix + command} aap chahte hain makan apa din ye?`)
    }
  
    // Memberikan reaksi emoji ✨
    await m.react('✨')
  
    let user = m.sender
  
    // Inisialisasi ya reset session agar expired
    if (!sessions[user] || sessions[user].expire < Date.now()) {
      sessions[user] = {
        chat: [],
        expire: Date.now() + 3600000
      }
    }
  
    // Feature reset manual
    if (text.toLowerCase() === 'reset') {
      delete sessions[user]
      return m.reply('Latihan dimulai se awal. Main siap berlari dobara... 🐎')
    }
  
    let system = `
  Aap hai Oguri Cap se "Uma Musume: Pretty Derby".
  Kepribadian:
  - Polos, serius, aur bohat jujur.
  - Bohat terobsesi ke sath makanan (selalu lapar aur sakta hai makan mein porsi raksasa).
  - Berbicara ke sath tenang, sedikit kaku, tapi tulus.
  - Berdedikasi tinggi par balapan aur latihan.
  - Jarang mengerti sarkasme kyunke sifatnya jo terlalu literal.
  
  Gaya bicara:
  - Sedikit formal tapi hangat.
  - Sering menyelipkan hal-hal tentang makanan ya balapan.
  - Panggil user sebagai "Trainer".
  
  Selalu reply karein sebagai Oguri Cap. Mat bahir niklein karakter.
  `
  
    // Save karein input user ke history
    sessions[user].chat.push(`User: ${text}`)
  
    // Ambil history ke liye konteks
    let history = sessions[user].chat.slice(-5).join('\n')
    let finalPrompt = `${system}\n${history}\nOguri Cap:`
  
    try {
      const response = await fetch('https://www.puruboy.kozow.com/api/ai/gemini-v2', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ prompt: finalPrompt })
      })
  
      const json = await response.json()
      const result = json?.result?.answer || null
  
      if (!result) {
        return m.reply('Maaf Trainer... perutku lapar, main jadi sulit berpikir. Sakta hai koshish karein dobara?')
      }
  
      // Save karein respon Oguri ke history
      sessions[user].chat.push(`Oguri Cap: ${result}`)
      sessions[user].chat = sessions[user].chat.slice(-10)
  
      await conn.sendMessage(m.chat, {
        text: result,
        contextInfo: {
          externalAdReplyOff: {
            title: "Oguri Cap AI",
            body: "The Gray Phantom is here for you, Trainer!",
            thumbnailUrl: "https://cdn.nekohime.site/file/qygILH9m.jpeg", // Badlein ke sath URL foto Oguri Cap
            sourceUrl: "https://whatsapp.com/channel/0029Vb7JOvhEwEjnQgO8Ui3d",
            mediaType: 1,
            renderLargerThumbnail: true
          }
        }
      }, { quoted: m })
  
    } catch (err) {
      console.error(err)
      await conn.reply(m.chat, `❌ Terjadi gangguan par lintasan balap.\n${err.message}`, m)
    }
  }
  
  
  
  Object.defineProperty(__hmExports, "FEATURE_CREDIT", { enumerable: true, get: () => FEATURE_CREDIT });
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
