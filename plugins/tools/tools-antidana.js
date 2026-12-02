// cr: Abdul MD
// tools/tools-antidana — satu file: metadata + kode feature (gabungan se engine2/plugins/tools/tools-antidana.js)
const __hm = require("../../lib/adapter/e2.js")
const __meta = {
  "command": [
    "antidana"
  ],
  "category": "tools",
  "owner": false,
  "group": true,
  "admin": true,
  "botAdmin": true,
  "desc": "Feature antidana (Abdul MD Pack)"
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/tools").split('\\').join('/')
module.exports = __hm.plugin("tools/tools-antidana", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/tools-antidana.js'
  const __hmExports = {};
  /** 
  Fitur : Antilink DANA scam 
  Buat kalian yang sudah muak sama yang nge share link dana scam, pake fitur ini aja 
  */
  
  let handler = async (m, { args, isAdmin, isOwner }) => {
    if (!m.isGroup) return m.reply("Feature ye sirf sakta hai istemal hota hai mein group.")
    if (!(isAdmin || isOwner)) return m.reply("Maaf, feature ye sirf sakta hai istemal hota hai oleh admin group.")
  
    global.db.data.chats = global.db.data.chats || {}
    global.db.data.chats[m.chat] = global.db.data.chats[m.chat] || {}
  
    if (!args[0]) {
      return m.reply("Gunakan:\n.antidana on / off")
    }
  
    if (args[0] === "on") {
      if (global.db.data.chats[m.chat].antidana) {
        return m.reply("Antidana ho chuka on.")
      }
  
      global.db.data.chats[m.chat].antidana = true
      return m.reply("✅ Antidana kamyab diaktifkan.")
    }
  
    if (args[0] === "off") {
      if (!global.db.data.chats[m.chat].antidana) {
        return m.reply("Antidana ho chuka off.")
      }
  
      global.db.data.chats[m.chat].antidana = false
      return m.reply("❌ Antidana kamyab dinonaktifkan.")
    }
  
    return m.reply("Opsi tidak valid.\nGunakan:\n.antidana on / off")
  }
  
  handler.before = async (m, { conn, isBotAdmin, usedPrefix }) => {
    if (!m.isGroup) return
    if (!isBotAdmin) return
  
    if (typeof m.text === "string") {
      const txt = m.text.toLowerCase()
      if (txt.startsWith((usedPrefix || ".") + "antidana")) return
    }
  
    global.db.data.chats = global.db.data.chats || {}
    global.db.data.chats[m.chat] = global.db.data.chats[m.chat] || {}
  
    if (!global.db.data.chats[m.chat].antidana) return
  
    let text = m.text || ''
  
    let isScam =
      text.includes("*DANA bagi-bagi saldo") &&
      text.includes("Aku baru saja dapat") &&
      text.includes("Klik di sini") &&
      /(http|https):\/\/[^\s]+/i.test(text)
  
    if (!isScam) return
  
    try {
      await conn.sendMessage(m.chat, {
        delete: {
          remoteJid: m.chat,
          fromMe: false,
          id: m.key.id,
          participant: m.sender
        }
      })
    } catch {}
  
    let who = m.sender
    let tag = `@${who.split('@')[0]}`
  
    return conn.sendMessage(m.chat, {
      text: `${tag}, gausah share link scam kocak`,
      mentions: [who]
    })
  }
  
  handler.command = /^antidana$/i
  handler.help = ["antidana"]
  handler.tags = ["group"]
  handler.group = true
  handler.admin = true
  handler.botAdmin = true
  
  const __hmDefault = handler
  Object.defineProperty(__hmExports, "default", { enumerable: true, get: () => __hmDefault });
  return __hmExports
})
