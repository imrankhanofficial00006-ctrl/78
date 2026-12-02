// cr: Abdul MD
// group/notiftidur — satu file: metadata + kode feature (gabungan se engine7/plugins/group/notiftidur.js)
const __hm = require("../../lib/adapter/e7.js")
const __meta = {
  "name": "notiftidur",
  "command": [
    "notiftidur",
    "jadwaltidur",
    "tidurreminder",
    "sleepreminder"
  ],
  "category": "group",
  "desc": "Atur pengingat waktu tidur automatic",
  "usage": ".notiftidur on <jam1,jam2,...> / off / edit <jam1,jam2,...>",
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
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/group").split('\\').join('/')
module.exports = __hm.plugin("group/notiftidur", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/notiftidur.js'
  const __hmExports = {};
  const { setNotifTidur, toggleNotif, getNotif, deleteNotif, parseJadwal } = require("../../lib/ext/src/lib/haimiya-notif-scheduler.js");
  
  const pluginConfig = {
      name: 'notiftidur',
      alias: ['jadwaltidur', 'tidurreminder', 'sleepreminder'],
      category: 'group',
      description: 'Atur pengingat waqt tidur automatic',
      usage: '.notiftidur on <jam1,jam2,...> / off / edit <jam1,jam2,...>',
      example: '.notiftidur on 22.00',
      isOwner: false,
      isPremium: false,
      isGroup: false,
      isPrivate: false,
      cooldown: 5,
      energi: 0,
      isEnabled: true
  }
  
  function handler(m) {
      const args = m.args || []
      const sub = args[0]?.toLowerCase()
      const chatJid = m.chat
      const sender = m.sender
  
      const existing = getNotif('tidur', sender, chatJid)
  
      if (!sub || !['on', 'off', 'edit'].includes(sub)) {
          const status = existing
              ? (existing.enabled ? '✅ Aktif' : '❌ Nonaktif')
              : '⚪ Belum diatur'
  
          let info = `🌙 *PENGINGAT TIDUR*\n\n`
          info += `📌 *Status:* ${status}\n`
  
          if (existing) {
              info += `⏰ *Jadwal:* ${existing.jadwal.map(j => `*${j}* WIB`).join(', ')}\n`
          }
  
          info += `\n*📋 Cara Istemal karein:*\n`
          info += `> \`${m.prefix}notiftidur on 22.00\`\n`
          info += `> \`${m.prefix}notiftidur on 22.00,23.30\`\n`
          info += `> \`${m.prefix}notiftidur edit 23.00\`\n`
          info += `> \`${m.prefix}notiftidur off\`\n`
          info += `\n> 💡 _Jam sakta hai istemal karein titik ya titik dua (22.00 / 22:00)_\n`
          info += `> 💡 _Bisa multiple ghanta, pisahkan istemal karein koma_`
  
          return m.reply(info)
      }
  
      if (sub === 'off') {
          if (!existing) {
              return m.reply(`❌ *Abhi nahi maujood hai pengingat tidur* jo on di chat ye`)
          }
          toggleNotif('tidur', sender, chatJid, false)
          return m.reply(`✅ *Pengingat tidur dinonaktifkan* 🔕\n\n> Ketik \`${m.prefix}notiftidur on\` ke liye mengaktifkan wapis`)
      }
  
      if (sub === 'on') {
          if (existing?.enabled && args.length === 1) {
              return m.reply(`⚠️ *Pengingat tidur ho chuka on!*\n\n⏰ Jadwal: ${existing.jadwal.map(j => `*${j}*`).join(', ')} WIB\n\n> Istemal karein \`${m.prefix}notiftidur edit\` ke liye mengubah jadwal`)
          }
  
          if (existing && args.length === 1) {
              toggleNotif('tidur', sender, chatJid, true)
              return m.reply(`✅ *Pengingat tidur diaktifkan wapis!* 🔔\n\n⏰ Jadwal: ${existing.jadwal.map(j => `*${j}*`).join(', ')} WIB`)
          }
  
          const timeInput = args[1]
          if (!timeInput) {
              return m.reply(`❌ *Daalein jadwal tidur!*\n\n> Misaal: \`${m.prefix}notiftidur on 22.00\``)
          }
  
          const jadwal = parseJadwal(timeInput)
          if (jadwal.length === 0) {
              return m.reply(`❌ *Format ghanta ghalat!*\n\n> Istemal karein format *HH.MM* ya *HH:MM*\n> Misaal: \`22.00\` ya \`23.30\``)
          }
  
          setNotifTidur(sender, chatJid, jadwal)
  
          let reply = `✅ *Pengingat tidur on!* 🔔\n\n`
          reply += `⏰ *Jadwal:*\n`
          for (const j of jadwal) {
              reply += `> 🕐 *${j}* WIB\n`
          }
          reply += `\n> 💡 _Notifikasi akan bheja gaya ke chat ye har hari_`
  
          return m.reply(reply)
      }
  
      if (sub === 'edit') {
          if (!existing) {
              return m.reply(`❌ *Abhi nahi maujood hai pengingat tidur!*\n\n> On karein dulu: \`${m.prefix}notiftidur on 22.00\``)
          }
  
          const timeInput = args[1]
          if (!timeInput) {
              return m.reply(`❌ *Daalein jadwal naya!*\n\n> Misaal: \`${m.prefix}notiftidur edit 23.00\``)
          }
  
          const jadwal = parseJadwal(timeInput)
          if (jadwal.length === 0) {
              return m.reply(`❌ *Format ghanta ghalat!*\n\n> Istemal karein format *HH.MM* ya *HH:MM*\n> Misaal: \`23.00\` ya \`22.30\``)
          }
  
          setNotifTidur(sender, chatJid, jadwal)
  
          let reply = `✅ *Jadwal tidur diperbarui!* ✏️\n\n`
          reply += `⏰ *Jadwal naya:*\n`
          for (const j of jadwal) {
              reply += `> 🕐 *${j}* WIB\n`
          }
  
          return m.reply(reply)
      }
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
