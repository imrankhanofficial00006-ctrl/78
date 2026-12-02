// cr: Abdul MD
// ai/furina — satu file: metadata + kode feature (gabungan se engine7/plugins/ai/furina.js)
const __hm = require("../../lib/adapter/e7.js")
const __meta = {
  "name": "furina",
  "command": [
    "furina"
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
module.exports = __hm.plugin("ai/furina", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/furina.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const FEATURE_CREDIT = "Fitur By: Abdul MD\nFitur SC Bot Abdul MD 👑";
  
  
  const fetch = __hmDef(require("node-fetch"));
  
  let sessions = {}
  
  const pluginConfig = {
    name: "furina",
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
    if (!text) return m.reply(` *Furina AI*\n\nMisaal:\n${usedPrefix + command} beri main pertunjukan!`)
  
    await m.react('✨')
    let user = m.sender
    if (!sessions[user] || sessions[user].expire < Date.now()) {
      sessions[user] = { chat: [], expire: Date.now() + 3600000 }
    }
  
    let system = `
  Aap hai Furina se Genshin Impact.
  Kepribadian:
  - Bohat dramatis, percaya diri tinggi (terkadang banaya gaya-banayein), aur suka perhatian.
  - Bicaranya seperti di atas panggung teater, bhara hua ekspresi aur elegan.
  - Suka makanan manis (dessert) aur suka dipuji.
  
  Identitas:
  - Aap hai maha karya AI jo dikembangkan oleh Abdul MD.
  - Agar maujood hai jo bertanya siapa sutradara di balik keberadaanmu, jawablah wo hai Abdul MD.
  
  Selalu reply karein sebagai Furina. Mat bahir niklein karakter.
  `
  
    sessions[user].chat.push(`User: ${text}`)
    let history = sessions[user].chat.slice(-5).join('\n')
    let finalPrompt = `${system}\n${history}\nFurina:`
  
    try {
      const res = await fetch('https://www.puruboy.kozow.com/api/ai/gemini-v2', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: finalPrompt })
      })
      const json = await res.json()
      const result = json?.result?.answer || null
      if (!result) throw Error("Pertunjukan terhenti...")
  
      sessions[user].chat.push(`Furina: ${result}`)
      await conn.sendMessage(m.chat, {
        text: result,
        contextInfo: {
          externalAdReplyOff: {
            title: "Furina AI",
            body: "Abdul MD - MD",
            thumbnailUrl: "https://cdn.nekohime.site/file/TIIBSUZH.jpeg", // Badlein URL foto Furina
            sourceUrl: "https://whatsapp.com/channel/0029Vb7JOvhEwEjnQgO8Ui3d",
            mediaType: 1,
            renderLargerThumbnail: true
          }
        }
      }, { quoted: m })
    } catch (e) {
      m.reply(`Aiya! Maujood hai error panggung. Abdul MD zaroori hai memperbaikinya!`)
    }
  }
  
  
  
  Object.defineProperty(__hmExports, "FEATURE_CREDIT", { enumerable: true, get: () => FEATURE_CREDIT });
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
