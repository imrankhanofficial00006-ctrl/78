// cr: Abdul MD
// canvas/iqc — satu file: metadata + kode feature (gabungan se engine3/plugins/canvas/iqc.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "qc2",
  "command": [
    "qc2"
  ],
  "category": "maker",
  "desc": "Kartu chat iPhone (iQC)",
  "usage": ".qc2",
  "owner": false,
  "group": false,
  "admin": false,
  "botAdmin": false,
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
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/canvas").split('\\').join('/')
module.exports = __hm.plugin("canvas/iqc", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/iqc.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const axios = __hmDef(require("axios"));
  const te = __hmDef(require("../../lib/ext/src/lib/haimiya-error.js"));
  
  const pluginConfig = {
      name: "iqc",
      alias: ["qc2"],
      category: "canvas",
      description: "Bana raha Fake Quote iOS style secara instan.",
      usage: ".iqc [text/reply]",
      isOwner: false,
      isPremium: false,
      isGroup: false,
      isPrivate: false,
      cooldown: 5,
      energi: 2,
      isEnabled: true,
  };
  
  async function handler(m, { sock, text }) {
      try {
          const targetText = text || (m.quoted && m.quoted.text ? m.quoted.text : "");
          
          if (!targetText) {
              let help = `💬 *Feature FAKE QUOTE iOS*\n\n`
              help += `Feature ye istemal hota hai ke liye bana raha tasveer quote elegan bergaya iOS ke sath bohat tez.\n\n`
              help += `*Cara Penggunaan:*\n`
              help += `- Ketik *${m.prefix}iqc <text aap>*\n`
              help += `- Ya aap sakta hai membalas (reply) paigham text shakhs lain ke sath command *${m.prefix}iqc*\n\n`
              help += `_Pesan tersebut akan khud-ba-khud tabdeel kiya gaya menjadi quote keren!_`
              return m.reply(help)
          }
  
          await m.react('🕕');
  
          const apiUrl = `https://my.izuka-api.xyz/api/canvas/iqc?text=${encodeURIComponent(targetText)}`
          
          await sock.sendMessage(m.chat, { image: { url: apiUrl } }, { quoted: m });
          
          await m.react('✅');
  
      } catch (error) {
          console.error("[IQC Plugin Error]", error)
          await m.react('❌')
          m.reply(`Maaf, koi error aa gaya hai waqt mencoba bana raha tasveer quote. Meherbani kar ke dobara koshish karein beberapa waqt.`)
      }
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
