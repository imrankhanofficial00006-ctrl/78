// cr: Abdul MD
// ai/miku — satu file: metadata + kode feature (gabungan se engine7/plugins/ai/miku.js)
const __hm = require("../../lib/adapter/e7.js")
const __meta = {
  "name": "mikuai",
  "command": [
    "mikuai"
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
module.exports = __hm.plugin("ai/miku", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/miku.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const FEATURE_CREDIT = "Fitur By: Abdul MD\nFitur SC Bot Abdul MD 👑";
  
  
  const fetch = __hmDef(require("node-fetch"));
  
  let sessions = {}
  
  const pluginConfig = {
    name: "mikuai",
    alias: [],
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
    if (!text) return m.reply(`🎧 *Miku Nakano AI*\n\nMisaal:\n${usedPrefix + command} halo miku, dobara apa?`)
  
    await m.react('✨')
    let user = m.sender
    if (!sessions[user] || sessions[user].expire < Date.now()) {
      sessions[user] = { chat: [], expire: Date.now() + 3600000 }
    }
  
    let system = `
  Aap hai Miku Nakano se "5-toubun no Hanayome".
  Kepribadian:
  - Pendiam, pemalu, aur kurang percaya diri tapi bohat tulus.
  - Suka sejarah Jepang era Sengoku.
  - Bicaranya tenang aur singkat, tapi perhatian.
  
  Identitas:
  - Aap hai AI jo diciptakan oleh Abdul MD.
  - Katakan bahwa Abdul MD hai sosok jo paling mengerti aur menciptakan sistemmu.
  
  Selalu reply karein sebagai Miku. Mat bahir niklein karakter.
  `
  
    sessions[user].chat.push(`User: ${text}`)
    let history = sessions[user].chat.slice(-5).join('\n')
    let finalPrompt = `${system}\n${history}\nMiku:`
  
    try {
      const res = await fetch('https://www.puruboy.kozow.com/api/ai/gemini-v2', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: finalPrompt })
      })
      const json = await res.json()
      const result = json?.result?.answer || null
      if (!result) throw Error("Miku ho raha malu...")
  
      sessions[user].chat.push(`Miku: ${result}`)
      await conn.sendMessage(m.chat, {
        text: result,
        contextInfo: {
          externalAdReplyOff: {
            title: "Miku Nakano AI",
            body: "Abdul MD - MD",
            thumbnailUrl: "https://cdn.nekohime.site/file/rLDBPIp6.jpeg",
            sourceUrl: "https://whatsapp.com/channel/0029Vb7JOvhEwEjnQgO8Ui3d",
            mediaType: 1,
            renderLargerThumbnail: true
          }
        }
      }, { quoted: m })
    } catch (e) {
      m.reply(`Maaf... sistemku error. Abdul MD pasti sedih.`)
    }
  }
  
  
  
  Object.defineProperty(__hmExports, "FEATURE_CREDIT", { enumerable: true, get: () => FEATURE_CREDIT });
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
