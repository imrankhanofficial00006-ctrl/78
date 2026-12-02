// cr: Abdul MD
// main/seleksi — satu file: metadata + kode feature (gabungan se engine7/plugins/main/seleksi.js)
const __hm = require("../../lib/adapter/e7.js")
const __meta = {
  "name": "seleksif02",
  "command": [
    "seleksif02",
    "f02",
    "joinf02"
  ],
  "category": "info",
  "desc": "Seleksi masuk F02",
  "usage": ".seleksif02",
  "owner": false,
  "group": false,
  "private": false,
  "premium": false,
  "cooldown": 5,
  "energi": 0,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/main").split('\\').join('/')
module.exports = __hm.plugin("main/seleksi", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/seleksi.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const FEATURE_CREDIT = "Fitur By: Abdul MD\nFitur SC Bot Abdul MD 👑";
  
  
  const config = __hmDef(require("../../lib/ext/config.e7.js"));
  const pluginConfig = {
      name: 'seleksif02',
      alias: ['f02', 'joinf02'],
      category: 'main',
      description: 'Seleksi dakhil hon F02',
      usage: '.seleksif02',
      example: '.seleksif02',
      isOwner: false,
      isPremium: false,
      isGroup: false,
      isPrivate: false,
      cooldown: 5,
      energi: 0,
      isEnabled: true
  }
  
  const sleep = (ms) => new Promise(resolve => setTimeout(resolve, ms))
  
  async function handler(m, { sock }) {
  
      const name = m.pushName || "Darling"
  
      const text1 = `
  ╭━━〔 💖 Abdul MD SELECTION 💖 〕━━⬣
  ┃
  ┃ Wahh *${name}*~
  ┃ Darling chahte hain seleksi *F02* yaa? 😋
  ┃
  ┃ Tapi baca syarat nya dulu ya!
  ┃
  ┃ 📜 *SYARAT Dakhil hon F02*
  ┃
  ┃ • wajib sakta hai ngedit minimal
  ┃   *soft spoken style*
  ┃
  ┃ • umur *14+* wajib minimal 14
  ┃
  ┃ • *no drama basi*
  ┃
  ┃ • *good attitude*
  ┃
  ┃ • minimal punya pengalaman
  ┃   soal dunia editor
  ┃
  ┃ • *wajib CNTIKTOK*
  ┃
  ┃ Thora intezar karein ya darling...
  ┃ Abdul MD ho raha menyiapkan
  ┃ akses dakhil hon F02 💕
  ╰━━━━━━━━⬣
  `
  
      await m.reply(text1)
  
      // delay 20 second
      await sleep(20000)
  
      const text2 = `
  ╭━━〔 🚪 Dakhil hon F02 〕━━⬣
  ┃
  ┃ Agar darling ho chuka
  ┃ memenuhi sab syarat
  ┃
  ┃ Yuk langsung dakhil hon
  ┃ ke group F02 😋
  ┃
  ┃ Tekan tombol di bawah ya~
  ╰━━━━━━━━⬣
  `
  
      await sock.sendMessage(m.chat, {
          text: text2,
          footer: "FAMOUS Abdul MD",
          interactiveButtons: [
              {
                  name: "cta_url",
                  buttonParamsJson: JSON.stringify({
                      display_text: "🚀 Masuk Grup F02",
                      url: "https://chat.whatsapp.com/FMD3px1d5iQ9cxY18SEkZs"
                  })
              }
          ]
      }, { quoted: m })
  
  }
  
  
  
  Object.defineProperty(__hmExports, "FEATURE_CREDIT", { enumerable: true, get: () => FEATURE_CREDIT });
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
