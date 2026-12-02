// cr: Abdul MD
// maker/sertifikatcinta — satu file: metadata + kode feature (gabungan se engine7/plugins/maker/sertifikatcinta.js)
const __hm = require("../../lib/adapter/e7.js")
const __meta = {
  "name": "sertifikatcinta",
  "command": [
    "sertifikatcinta"
  ],
  "category": "maker",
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
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/maker").split('\\').join('/')
module.exports = __hm.plugin("maker/sertifikatcinta", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/sertifikatcinta.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const FEATURE_CREDIT = "Fitur By: Abdul MD\nFitur SC Bot Abdul MD 👑";
  
  
  const { createCanvas, loadImage } = require("@napi-rs/canvas");
  const fs = __hmDef(require("fs"));
  const path = __hmDef(require("path"));
  
  const pluginConfig = {
    name: "sertifikatcinta",
    alias: [],
    category: "maker",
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
  
  async function handler(m, { text, sock }) {
      const conn = sock;
    const nama = text || m.pushName || 'Kamu'
    const alasan = pick([
      'karena terlalu tampan hingga memicu pemanasan global',
      'karena senyumnya bikin resah warga +62',
      'karena cinta palsunya berhasil menyakiti banyak hati',
      'karena telah membuat 7 dari 10 orang gagal move on',
      'karena berhasil ghosting dengan cara elegan'
    ])
  
    try {
      const width = 800, height = 600
      const canvas = createCanvas(width, height)
      const ctx = canvas.getContext('2d')
  
      // Background
      ctx.fillStyle = '#fff0f5'
      ctx.fillRect(0, 0, width, height)
  
      // Unwan
      ctx.fillStyle = '#e91e63'
      ctx.font = 'bold 36px Sans'
      ctx.textAlign = 'center'
      ctx.fillText('💘 SERTIFIKAT CINTA PALSU 💘', width / 2, 100)
  
      // Naam
      ctx.fillStyle = '#000'
      ctx.font = '28px Sans'
      ctx.fillText(`Diberikan kepada: ${nama}`, width / 2, 200)
  
      // Alasan
      ctx.font = '22px Sans'
      ctx.fillText(`Sebagai penghargaan`, width / 2, 260)
      ctx.fillText(`karena ${alasan}`, width / 2, 300)
  
      // Footer
      ctx.font = '18px Sans'
      ctx.fillText(`Nikala gaya oleh: Dinas Cinta Palsu Internasional`, width / 2, 450)
      ctx.fillText(`Tareekh: ${new Date().toLocaleDateString('id-ID')}`, width / 2, 490)
  
      // TTD
      ctx.fillText(`____________________`, width / 2, 550)
      ctx.fillText(`Direktur Patah Hati Nasional`, width / 2, 575)
  
      const buffer = canvas.toBuffer()
      await conn.sendFile(m.chat, buffer, 'sertifikat-cinta.jpg', `📜 Sertifikat ke liye *${nama}* kamyab banaya gaya.`, m)
    } catch (e) {
      console.error(e)
      m.reply('❌ Nakaam bana raha sertifikat cinta palsu.')
    }
  }
  
  function pick(arr) {
    return arr[Math.floor(Math.random() * arr.length)]
  }
  
  
  
  Object.defineProperty(__hmExports, "FEATURE_CREDIT", { enumerable: true, get: () => FEATURE_CREDIT });
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
