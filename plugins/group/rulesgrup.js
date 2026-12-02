// cr: Abdul MD
// group/rulesgrup — satu file: metadata + kode feature (gabungan se engine3/plugins/group/rulesgrup.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "rulesgrup",
  "command": [
    "rulesgrup",
    "grouprules",
    "aturangrup",
    "grules"
  ],
  "category": "group",
  "desc": "Menampilkan rules aur Rule Group secara lengkap",
  "usage": ".rulesgrup",
  "owner": false,
  "group": true,
  "private": false,
  "premium": false,
  "admin": false,
  "botAdmin": false,
  "cooldown": 10,
  "energi": 0,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/group").split('\\').join('/')
module.exports = __hm.plugin("group/rulesgrup", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/rulesgrup.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const config = __hmDef(require("../../lib/ext/config.e3.js"));
  const { getDatabase } = require("../../lib/ext/src/lib/haimiya-database.js");
  const { getAssetBuffer } = require("../../lib/ext/src/lib/haimiya-asset-manager.js");
  
  const pluginConfig = {
      name: "rulesgrup",
      alias: ["grouprules", "aturangrup", "grules"],
      category: "group",
      description: "Menampilkan qawaneen aur qawaneen group secara lengkap",
      usage: ".rulesgrup",
      example: ".rulesgrup",
      isOwner: false,
      isPremium: false,
      isGroup: true,
      isPrivate: false,
      cooldown: 10,
      energi: 0,
      isEnabled: true,
  }
  
  const DEFAULT_GROUP_RULES = `📜 *Qawaneen Group*
  
  Khush aamdeed di group ye! Supaya suasana tetap nyaman aur kondusif ke liye sab member, meherbani kar ke patuhi qawaneen-qawaneen neeche diye gaye ye ya.
  
  🔹 *ETIKA BERKOMUNIKASI*
  
  - Istemal karein *bahasa jo sopan* aur saling menghargai satu sama lain. Nahi maujood hai toleransi ke liye kata-kata kasar ya ujaran kebencian.
  - Dilarang melakukan *spam* paigham berulang-ulang, termasuk spam sticker, tasveer, aur awaz note secara berlebihan.
  - Dilarang menyebarkan *konten SARA, pornografi, aur kekerasan* mein bentuk apapun.
  - Mat *menghina, membully, ya mempermalukan* member group lainnya.
  
  🔹 *KONTEN Aur LINK*
  
  - Dilarang *promosi* produk, jasa, ya akun media sosial baghair izin admin group.
  - Dilarang *menyebarkan link* apapun baghair persetujuan admin, termasuk link group WhatsApp lain.
  - Dilarang menyebarkan *berita hoax* ya maloomat jo abhi nahi terverifikasi kebenarannya.
  - Dilarang bhej raha *dokumen ya file mencurigakan* jo berpotensi mengandung virus.
  
  🔹 *PENGGUNAAN BOT*
  
  - Istemal karein command bot *secukupnya*, mat spam command berulang-ulang.
  - *Patuhi instruksi admin* group kapan saja. Keputusan admin hai final.
  - Agar maujood hai masalah, sampaikan ke sath baik-baik ke admin, nahi hai di group.
  
  🔹 *KONSEKUENSI*
  
  - Pelanggaran ringan mendapat *warning (warning)* se admin
  - Pelanggaran berat ya berulang akan di-*kick* se group
  - Admin berhak mengeluarkan member kapan saja baghair pemberitahuan
  
  _Dengan bergabung di group ye, aap dianggap ho chuka menyetujui sab qawaneen di atas._`
  
  async function handler(m, { sock }) {
      const db = getDatabase()
      const groupData = db.getGroup(m.chat) || {}
      const customRules = groupData.groupRules
      const rulesText = customRules || DEFAULT_GROUP_RULES
  
      const imageBuffer = getAssetBuffer("haimiya-rules")
  
      if (imageBuffer) {
          await sock.sendMessage(m.chat, {
              image: imageBuffer,
              caption: rulesText,
          }, { quoted: m })
      } else {
          await m.reply(rulesText)
      }
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  Object.defineProperty(__hmExports, "DEFAULT_GROUP_RULES", { enumerable: true, get: () => DEFAULT_GROUP_RULES });
  return __hmExports
})
