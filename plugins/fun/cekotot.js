// cr: Abdul MD
// fun/cekotot — satu file: metadata + kode feature (gabungan se engine7/plugins/fun/cekotot.js)
const __hm = require("../../lib/adapter/e7.js")
const __meta = {
  "name": "cekotot",
  "command": [
    "cekotot",
    "ototcheck",
    "cekmuscle"
  ],
  "category": "fun",
  "desc": "check karein seberapa berotot kamu (random)",
  "usage": ".cekotot <nama>",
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
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/fun").split('\\').join('/')
module.exports = __hm.plugin("fun/cekotot", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/cekotot.js'
  const __hmExports = {};
  const pluginConfig = {
      name: 'cekotot',
      alias: ['ototcheck', 'cekmuscle'],
      category: 'fun',
      description: 'Check karein seberapa berotot aap (random)',
      usage: '.cekotot <naam>',
      example: '.cekotot Budi',
      isOwner: false,
      isPremium: false,
      isGroup: false,
      isPrivate: false,
      cooldown: 5,
      energi: 0,
      isEnabled: true
  }
  
  async function handler(m) {
      const nama = m.text?.trim() || m.pushName || 'Kamu'
      const power = Math.floor(Math.random() * 100) + 1
  
      const bentukList = [
          'sixpack samar 😎',
          'berisi dan padat 💪',
          'atlet vibes 🏋️',
          'bodybuilder mode 🔥',
          'lean tapi kuat ⚡',
          'dad bod santai 😌',
          'tipis tapi effort 😅',
          'kenceng kayak batu 🗿'
      ]
  
      const roastList = [
          'ini otot apa bayangan? 😭',
          'tipis banget njir 🗿',
          'angin lewat langsung goyang 😅',
          'push up 1x udah capek 😭',
          'kayak belum unlock fitur 💀'
      ]
  
      const pujianList = [
          'gila ini sih tank 🔥',
          'sekali pukul KO 😎',
          'body idaman 😭',
          'auto jadi sigma 💪',
          'monster gym 🗿'
      ]
  
      const bentuk = bentukList[Math.floor(Math.random() * bentukList.length)]
  
      let komentar = ''
      if (power <= 30) {
          komentar = roastList[Math.floor(Math.random() * roastList.length)]
      } else if (power >= 80) {
          komentar = pujianList[Math.floor(Math.random() * pujianList.length)]
      } else {
          komentar = 'lumayan lah masih progress 👍'
      }
  
      // 🔥 BAR OTOT
      const bar = '💪' + '═'.repeat(Math.floor(power / 5)) + '🔥'
  
      let txt = `💪 *Check karein OTOT*\n\n`
      txt += `> 👤 Naam: *${nama}*\n`
      txt += `> 📊 Power: *${power}%*\n`
      txt += `> 🏋️ Bentuk: *${bentuk}*\n`
      txt += `> ${bar}\n\n`
      txt += `> 💬 ${komentar}`
  
      await m.reply(txt)
  }
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
