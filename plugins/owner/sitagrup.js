// cr: Abdul MD
// owner/sitagrup — satu file: metadata + kode feature (gabungan se engine7/plugins/owner/sitagrup.js)
const __hm = require("../../lib/adapter/e7.js")
const __meta = {
  "name": "sitagrup",
  "command": [
    "sitagrup",
    "kudeta"
  ],
  "category": "owner",
  "desc": "Sistem pengambilalihan Group (Kudeta)",
  "usage": ".sitagrup",
  "owner": true,
  "group": true,
  "private": false,
  "premium": false,
  "cooldown": 0,
  "energi": 0,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/owner").split('\\').join('/')
module.exports = __hm.plugin("owner/sitagrup", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/sitagrup.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const fs = __hmDef(require("fs"));
  const path = __hmDef(require("path"));
  const { getDatabase } = require("../../lib/ext/src/lib/haimiya-database.e4.js");
  const te = __hmDef(require("../../lib/ext/src/lib/haimiya-error.e7.js"));
  
  const pluginConfig = {
      name: 'sitagrup',
      alias: ['kudeta'],
      category: 'owner',
      description: 'Sistem pengambilalihan group (Kudeta)',
      usage: '.sitagrup',
      example: '.sitagrup set namagrup Pwned',
      isOwner: true,
      isPremium: false,
      isGroup: true,
      isPrivate: false,
      isAdmin: false,
      isBotAdmin: true,
      cooldown: 0,
      energi: 0,
      isEnabled: true
  }
  
  async function handler(m, { sock }) {
      const db = getDatabase()
      let sitaCfg = db.setting('sitagrup') || {
          kickall: false,
          namagrup: 'OWNED BY OWNER',
          deskripsi: 'Grup ini telah disita.',
          katakata: '',
          katakataAktif: false
      }
  
      const args = m.args
      const action = args[0]?.toLowerCase()
      
      const ppPath = path.join(process.cwd(), 'database', 'sitagrup_pp.jpg')
  
      if (!action || action === 'status' || action === 'info' || action === 'help') {
          let statusMsg = `👑 *SISTEM KUDETA Group*\n\n`
          statusMsg += `Sistem ye memungkinkan owner ke liye mengambil alih group secara paksa ke sath satu command.\n\n`
          statusMsg += `*Settings Waqt Ye:*\n`
          statusMsg += `- Kick All: *${sitaCfg.kickall ? 'Aktif' : 'Nonaktif'}*\n`
          statusMsg += `- Naam Group: *${sitaCfg.namagrup}*\n`
          statusMsg += `- Tafseel: *${sitaCfg.deskripsi ? 'Telah diatur' : 'Kosong'}*\n`
          statusMsg += `- Foto Profil: *${fs.existsSync(ppPath) ? 'Tersimpan' : 'Belum diatur'}*\n`
          statusMsg += `- Kata Kata: *${sitaCfg.katakataAktif ? 'Aktif' : 'Nonaktif'}*\n\n`
          statusMsg += `*Command Settings:*\n`
          statusMsg += `- \`${m.prefix}sitagrup kickall on/off\`\n`
          statusMsg += `- \`${m.prefix}sitagrup set namagrup <naam>\`\n`
          statusMsg += `- \`${m.prefix}sitagrup set tafseel <text>\`\n`
          statusMsg += `- \`${m.prefix}sitagrup set pp\` (reply tasveer)\n`
          statusMsg += `- \`${m.prefix}sitagrup set katakata <text>\`\n`
          statusMsg += `- \`${m.prefix}sitagrup delete karein katakata\`\n\n`
          statusMsg += `*EKSEKUSI KUDETA:*\n`
          statusMsg += `Ketik \`${m.prefix}sitagrup ye\` ke liye memulai pengambilalihan group secara paksa.`
  
          return m.reply(statusMsg)
      }
  
      if (action === 'ini') {
          m.react('🕕')
          await m.reply('🚨 *PROSES KUDETA DIMULAI!* 🚨\n\n> Memulai proses pengambilalihan grup...')
  
          try {
              const groupMetadata = await sock.groupMetadata(m.chat)
              const participants = groupMetadata.participants
              const botId = sock.user.id.split(':')[0] + '@s.whatsapp.net'
              const ownerId = m.sender
  
              const adminsToDemote = participants
                  .filter(p => p.admin && p.id !== botId && p.id !== ownerId)
                  .map(p => p.id)
  
              if (adminsToDemote.length > 0) {
                  await sock.groupParticipantsUpdate(m.chat, adminsToDemote, 'demote')
                  await new Promise(resolve => setTimeout(resolve, 2000))
              }
  
              if (sitaCfg.kickall) {
                  const membersToKick = participants
                      .filter(p => p.id !== botId && p.id !== ownerId)
                      .map(p => p.id)
  
                  for (let i = 0; i < membersToKick.length; i++) {
                      await sock.groupParticipantsUpdate(m.chat, [membersToKick[i]], 'remove')
                      await new Promise(resolve => setTimeout(resolve, 1500)) 
                  }
              }
  
              if (sitaCfg.namagrup) {
                  await sock.groupUpdateSubject(m.chat, sitaCfg.namagrup)
                  await new Promise(resolve => setTimeout(resolve, 1500))
              }
  
              if (sitaCfg.deskripsi) {
                  await sock.groupUpdateDescription(m.chat, sitaCfg.deskripsi)
                  await new Promise(resolve => setTimeout(resolve, 1500))
              }
  
              if (fs.existsSync(ppPath)) {
                  await sock.updateProfilePicture(m.chat, { url: ppPath })
                  await new Promise(resolve => setTimeout(resolve, 1500))
              }
  
              m.react('✅')
              
              if (sitaCfg.katakataAktif && sitaCfg.katakata) {
                  await sock.sendMessage(m.chat, { text: sitaCfg.katakata })
              } else {
                  await m.reply('✅ *KUDETA Kamyab!* Group ye abhi sepenuhnya berada di bawah kendalimu.')
              }
  
          } catch (error) {
              m.react('❌')
              m.reply(`❌ *Nakaam MELAKUKAN KUDETA*\n\n> Pastikan bot memiliki akses admin bhara hua.\n> Error: ${error.message}`)
          }
          return
      }
  
      if (action === 'kickall') {
          const state = args[1]?.toLowerCase()
          if (state === 'on') {
              sitaCfg.kickall = true
              db.setting('sitagrup', sitaCfg)
              m.reply('✅ *Feature Kick All diaktifkan ke liye Kudeta.*')
          } else if (state === 'off') {
              sitaCfg.kickall = false
              db.setting('sitagrup', sitaCfg)
              m.reply('✅ *Feature Kick All dinonaktifkan ke liye Kudeta.*')
          } else {
              m.reply(`⚠️ *PENGGUNAAN Ghalat*\n\n> Istemal karein: ${m.prefix}sitagrup kickall on/off`)
          }
          return
      }
  
      if (action === 'set') {
          const subAction = args[1]?.toLowerCase()
          if (!subAction) {
              return m.reply(`⚠️ *PENGGUNAAN Ghalat*\n\n> Misaal:\n- ${m.prefix}sitagrup set namagrup <naam>\n- ${m.prefix}sitagrup set tafseel <text>\n- ${m.prefix}sitagrup set pp (reply tasveer)\n- ${m.prefix}sitagrup set katakata <text>`)
          }
  
          if (subAction === 'namagrup') {
              const newName = m.text.replace(/^(set\s+namagrup\s+)/i, '').trim()
              if (!newName || newName === m.text) return m.reply(`⚠️ Naam likhein group jo naya.`)
              sitaCfg.namagrup = newName
              db.setting('sitagrup', sitaCfg)
              m.reply(`✅ *Naam group kudeta diatur menjadi:* ${newName}`)
          } 
          else if (subAction === 'deskripsi') {
              const newDesc = m.text.replace(/^(set\s+deskripsi\s+)/i, '').trim()
              if (!newDesc || newDesc === m.text) return m.reply(`⚠️ Daalein tafseel group jo naya.`)
              sitaCfg.deskripsi = newDesc
              db.setting('sitagrup', sitaCfg)
              m.reply(`✅ *Tafseel group kudeta kamyab diatur.*`)
          }
          else if (subAction === 'pp') {
              const qmsg = m.quoted || m
              if (qmsg.isImage || qmsg.mimetype?.startsWith('image/')) {
                  try {
                      const buffer = await qmsg.download()
                      fs.writeFileSync(ppPath, buffer)
                      m.reply(`✅ *Foto profil kudeta kamyab disimpan.*`)
                  } catch (e) {
                      m.reply(`❌ *Nakaam menyimpan tasveer.*`)
                  }
              } else {
                  m.reply(`⚠️ *Meherbani kar ke reply tasveer jo chahte hain dijadikan ikon group waqt kudeta.*`)
              }
          }
          else if (subAction === 'katakata') {
              const newWords = m.text.replace(/^(set\s+katakata\s+)/i, '').trim()
              if (!newWords || newWords === m.text) return m.reply(`⚠️ Daalein kata-kata jo akan bheja gaya baad kudeta.`)
              sitaCfg.katakata = newWords
              sitaCfg.katakataAktif = true
              db.setting('sitagrup', sitaCfg)
              m.reply(`✅ *Kata-kata kamyab diatur aur diaktifkan.*\n\n> Text: ${newWords}`)
          }
          return
      }
  
      if (action === 'hapus') {
          const subAction = args[1]?.toLowerCase()
          if (subAction === 'katakata') {
              sitaCfg.katakataAktif = false
              db.setting('sitagrup', sitaCfg)
              m.reply(`✅ *Kata-kata baad kudeta kamyab dinonaktifkan.*`)
          } else {
              m.reply(`⚠️ *PENGGUNAAN Ghalat*\n\n> Istemal karein: ${m.prefix}sitagrup delete karein katakata`)
          }
          return
      }
  
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
