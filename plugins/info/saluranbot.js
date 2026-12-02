// cr: Abdul MD
// main/saluranbot — satu file: metadata + kode feature (gabungan se engine7/plugins/main/saluranbot.js)
const __hm = require("../../lib/adapter/e7.js")
const __meta = {
  "name": "saluran",
  "command": [
    "saluran",
    "channel",
    "ch",
    "joinch"
  ],
  "category": "info",
  "desc": "Join saluran resmi Abdul MD 😈",
  "usage": ".saluran",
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
module.exports = __hm.plugin("main/saluranbot", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/saluranbot.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const fs = __hmDef(require("fs"));
  const path = __hmDef(require("path"));
  const FEATURE_CREDIT = "Fitur By: Abdul MD\nFitur SC Bot Abdul MD 👑";
  const pluginConfig = {
      name: 'saluran',
      alias: ['channel','ch','joinch'],
      category: 'main',
      description: 'Join saluran resmi Abdul MD 😈',
      usage: '.saluran',
      cooldown: 5,
      isEnabled: true
  }
  
  async function handler(m, { sock }) {
  
      const chBot = 'https://whatsapp.com/channel/0029Vb7JOvhEwEjnQgO8Ui3d'
      const chOwner = 'https://whatsapp.com/channel/0029Vb7JOvhEwEjnQgO8Ui3d'
      const chSticker = 'https://whatsapp.com/channel/0029Vb7JOvhEwEjnQgO8Ui3d'
  
      // 🖼️ ambil tasveer
      const imgPath = path.join(process.cwd(), 'assets', 'images', 'haimiya2.jpg')
      let imageBuffer = null
  
      if (fs.existsSync(imgPath)) {
          imageBuffer = fs.readFileSync(imgPath)
      } else {
          return m.reply('❌ Tasveer haimiya2.jpg gak mila di assets/images/')
      }
  
      const caption = 
  `╭━━━〔 💗 Abdul MD CHANNEL 💗 〕━━━⬣
  ┃
  ┃ Ara ara~ 😏
  ┃ Aap chahte hain tetap dekat denganku kan, darling?
  ┃
  ┃ Mat sampai ketinggalan info penting ya…
  ┃ Main gak suka agar aap telat tau sesuatu 😌
  ┃
  ┣━━━〔 📢 WAJIB DI IKUTI 〕━━━⬣
  ┃ 💗 Saluran Bot (WAJIB)
  ┃ Tempat update, info, aur feature naya!
  ┃
  ┃ ⚠️ Nahi join?
  ┃ ➜ Feature sakta hai dibatasi 😈
  ┃
  ┣━━━〔 🌸 OPTIONAL 〕━━━⬣
  ┃ 👑 Saluran Owner
  ┃ Liat update & behind the scene~
  ┃
  ┃ 🎭 Saluran Sticker Abdul MD
  ┃ Biar chat aap makin hidup 💕
  ┃
  ╰━━━⬣
  “Agar aap mengabaikanku…
  main sakta hai saja mengabaikanmu bhi, darling 😌💔”
  `
  
      try {
  
          await sock.sendMessage(m.chat, {
              image: imageBuffer,
              caption: caption,
              footer: 'Abdul MD 💗',
              interactiveButtons: [
                  {
                      name: 'cta_url',
                      buttonParamsJson: JSON.stringify({
                          display_text: '💗 Join Saluran Bot',
                          url: chBot
                      })
                  },
                  {
                      name: 'cta_url',
                      buttonParamsJson: JSON.stringify({
                          display_text: '👑 Saluran Owner',
                          url: chOwner
                      })
                  },
                  {
                      name: 'cta_url',
                      buttonParamsJson: JSON.stringify({
                          display_text: '🎭 Sticker Abdul MD',
                          url: chSticker
                      })
                  }
              ]
          }, { quoted: m })
  
      } catch (err) {
          console.log(err)
          m.reply('❌ Nakaam bhejein saluran 😢')
      }
  
  }
  
  
  
  Object.defineProperty(__hmExports, "FEATURE_CREDIT", { enumerable: true, get: () => FEATURE_CREDIT });
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
