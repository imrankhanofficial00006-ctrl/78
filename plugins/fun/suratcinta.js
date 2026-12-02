// cr: Abdul MD
// fun/suratcinta — satu file: metadata + kode feature (gabungan se engine7/plugins/fun/suratcinta.js)
const __hm = require("../../lib/adapter/e7.js")
const __meta = {
  "name": "suratcinta",
  "command": [
    "suratcinta"
  ],
  "category": "fun",
  "desc": "Abdul MD Feature",
  "usage": "",
  "owner": false,
  "group": false,
  "private": false,
  "premium": false,
  "cooldown": 3,
  "energi": 0,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/fun").split('\\').join('/')
module.exports = __hm.plugin("fun/suratcinta", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/suratcinta.js'
  const __hmExports = {};
  const FEATURE_CREDIT = "Fitur By: Abdul MD\nFitur SC Bot Abdul MD 👑";
  
  
  const pluginConfig = {
    name: "suratcinta",
    alias: [],
    category: "fun",
    description: "Abdul MD Feature",
    usage: "",
    example: "",
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 3,
    energi: 0,
    isEnabled: true,
  };
  
  async function handler(m, { text }) {
    if (!text) return m.reply('💌 Masukkan nama orang yang mau kamu kirimi surat cinta palsu.\n\nContoh: .suratcinta Abdul MD')
  
    const target = text
    const pembuka = [
      `Untukmu jo selalu hadir mein lamunanku, ${target},`,
      `Dear ${target},`,
      `Kepada ${target} jo diam-diam kucintai,`,
      `Hai ${target}, bintang di langit malamku,`,
      `Wahai ${target}, owner senyum jo menghancurkan dompetku,`
    ]
  
    const isi = [
      `Har kali main melihat status-mu, hatiku bergetar seperti sinyal WiFi tetangga.`,
      `Kau hadir mein hidupku bagaikan notif Shopee di tengah malam, mengejutkan tapi bikin senang.`,
      `Main tau aap nahi hai SPBU, tapi kenapa aap selalu ngisi hatiku?`,
      `Agar cinta wo buta, maka main ho chuka purana tersesat di labirin wajahmu.`,
      `Tanpamu hidupku seperti Indomie baghair micin, hambar aur menyedihkan.`
    ]
  
    const penutup = [
      `Salam terhangat, se seseorang jo bahkan aap gak save nomornya.`,
      `Se main, jo sirf sakta hai memandangmu se status WhatsApp.`,
      `Ke sath bhara hua cinta palsu,`,
      `Jo mencintaimu mein diam aur chat jo tak pernah aap reply karein.`,
      `Sekian, pehle aap buang surat ye ke spam.`
    ]
  
    const surat = `${pick(pembuka)}\n\n${pick(isi)}\n\n${pick(penutup)}`
    m.reply(`💌 *Surat Cinta Palsu*\n\n${surat}`)
  }
  
  function pick(arr) {
    return arr[Math.floor(Math.random() * arr.length)]
  }
  
  
  
  Object.defineProperty(__hmExports, "FEATURE_CREDIT", { enumerable: true, get: () => FEATURE_CREDIT });
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
