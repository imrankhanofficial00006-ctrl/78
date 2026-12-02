// cr: Abdul MD
// group/Group-ammode — satu file: metadata + kode feature (gabungan se engine2/plugins/group/Group-ammode.js)
const __hm = require("../../lib/adapter/e2.js")
const __meta = {
  "command": [
    "ammode",
    "modeam"
  ],
  "category": "group",
  "owner": true,
  "group": true,
  "admin": false,
  "botAdmin": false,
  "desc": "Feature ammode (Abdul MD Pack)"
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/group").split('\\').join('/')
module.exports = __hm.plugin("group/Group-ammode", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/Group-ammode.js'
  const __hmExports = {};
  /*
  ==========================================================
  Plugins By © Abdul MD — Toggle AM Mode 
  ==========================================================
  */
  
  let handler = async (m, { args, isAdmin, isOwner }) => {
    // Pengecekan manual seperti di code antitagsw
    if (!m.isGroup) return m.reply("Feature ye sirf sakta hai istemal hota hai mein group.")
    if (!(isAdmin || isOwner)) return m.reply("Maaf, feature ye sirf ke liye owner.")
  
    // init db chats
    if (!global.db.data.chats) global.db.data.chats = {}
    if (!global.db.data.chats[m.chat]) global.db.data.chats[m.chat] = {}
  
    let chat = global.db.data.chats[m.chat]
  
    if (!args[0]) {
      return m.reply(
  `Istemal karein:
  .ammode on / off
  
  Note:
  Mengaktifkan mode Alight Motion Premium gratis ke liye tamam member group.`
      )
    }
  
    if (args[0] === "on") {
      if (chat.am_mode) return m.reply("AM Mode ho chuka on di group ye.")
  
      chat.am_mode = true
  
      return m.reply(`✅ *AM MODE On!*\n\nGrup ye abhi beralih ke Mode Sirf Alight Motion Premium.\nSeluruh member sakta hai menggunakan feature AM Prem secara gratis! Ketik *.ammenu* ke liye melihat feature.`)
    }
  
    if (args[0] === "off") {
      if (!chat.am_mode) return m.reply("AM Mode ho chuka off.")
  
      chat.am_mode = false
      return m.reply("❌ *AM MODE DIMATIKAN!*\n\nFitur Alight Motion kembali normal (Khusus Premium).")
    }
  
    return m.reply("Opsi tidak valid. Gunakan 'on' atau 'off'.")
  }
  
  handler.command = /^(ammode|modeam)$/i
  handler.help = [
    "ammode on",
    "ammode off"
  ]
  handler.tags = ["group"]
  handler.group = true
  handler.owner = true
  
  const __hmDefault = handler
  Object.defineProperty(__hmExports, "default", { enumerable: true, get: () => __hmDefault });
  return __hmExports
})
