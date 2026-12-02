// cr: Abdul MD
// owner/antipm — satu file: metadata + kode feature (gabungan se engine7/plugins/owner/antipm.js)
const __hm = require("../../lib/adapter/e7.js")
const __meta = {
  "name": "antipm",
  "command": [
    "antipm",
    "apm",
    "nopm"
  ],
  "category": "owner",
  "desc": "Anti PM - cuma Number tertentu jo bisa chat ke bot (BLOKIR ASLI)",
  "usage": ".antipm <on/off/status>",
  "owner": true,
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
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/owner").split('\\').join('/')
module.exports = __hm.plugin("owner/antipm", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/antipm.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const config = __hmDef(require("../../lib/ext/config.e7.js"));
  const { getDatabase } = require("../../lib/ext/src/lib/haimiya-database.e4.js");
  const pluginConfig = {
      name: 'antipm',
      alias: ['apm', 'nopm'],
      category: 'owner',
      description: 'Anti PM - sirf number tertentu jo sakta hai chat ke bot (BLOKIR ASLI)',
      usage: '.antipm <on/off/status>',
      example: '.antipm on',
      isOwner: true,
      isPremium: false,
      isGroup: false,
      isPrivate: false,
      isAdmin: false,
      cooldown: 5,
      energi: 0,
      isEnabled: true
  }
  
  // Banayein nyimpen pelanggar aur counter
  let pmViolations = new Map()
  
  // Ambil number jo boleh chat se config
  function getAllowedNumbers() {
      const allowed = []
      
      // Number bot sendiri
      if (config.bot?.number) {
          const botNum = config.bot.number.replace(/[^0-9]/g, '')
          if (botNum) allowed.push(botNum)
      }
      
      // Number owner (sakta hai array ya string)
      if (config.owner?.number) {
          if (Array.isArray(config.owner.number)) {
              for (const num of config.owner.number) {
                  const cleanNum = num.toString().replace(/[^0-9]/g, '')
                  if (cleanNum) allowed.push(cleanNum)
              }
          } else {
              const cleanNum = config.owner.number.toString().replace(/[^0-9]/g, '')
              if (cleanNum) allowed.push(cleanNum)
          }
      }
      
      // Delete karein duplikat
      return [...new Set(allowed)]
  }
  
  async function handler(m, { sock }) {
      const db = getDatabase()
      const args = m.args || []
      const sub = args[0]?.toLowerCase()
      
      if (!db.data.antipm) {
          db.data.antipm = {
              enabled: false,
              blockedUsers: []
          }
      }
      
      const allowedNumbers = getAllowedNumbers()
      
      if (sub === 'on') {
          db.data.antipm.enabled = true
          db.save()
          
          let daftarAllowed = ''
          for (const num of allowedNumbers) {
              daftarAllowed += `> • wa.me/${num}\n`
          }
          
          return m.reply(
              `🦋 *ANTI PM On* 🦋\n\n` +
              `> Abdul MD: "Siap darling~ Abhi sirf ${allowedNumbers.length} shakhs jo sakta hai chat ke main!\n\n` +
              `📋 *List jo boleh chat:*\n${daftarAllowed}\n` +
              `💀 *Siapapun selain wo bakal diblokir ASLI di WhatsApp!*\n` +
              `⚠️ *Warning 3x chat → BLOKIR PERMANEN!*\n\n` +
              `💫 *Yosh!* Awas ya darling~ 🎐`
          )
      }
      
      if (sub === 'off') {
          db.data.antipm.enabled = false
          db.save()
          
          return m.reply(
              `❌ *ANTI PM Off* ❌\n\n` +
              `> Abdul MD: "Hmph~ Yaudah, abhi sab shakhs sakta hai chat ke main. Tapi mat aneh-aneh ya darling~ 🦋"`
          )
      }
      
      if (sub === 'status') {
          const blockedCount = db.data.antipm.blockedUsers?.length || 0
          
          let daftarAllowed = ''
          for (const num of allowedNumbers) {
              daftarAllowed += `> wa.me/${num}\n`
          }
          
          return m.reply(
              `🛡️ *STATUS ANTI PM* 🛡️\n\n` +
              `📊 Status: ${db.data.antipm.enabled ? '✅ AKTIF' : '❌ NONAKTIF'}\n` +
              `👑 Jo boleh chat: ${allowedNumbers.length} shakhs\n` +
              `🚫 User diblokir (ASLI): ${blockedCount} shakhs\n\n` +
              `📋 *List jo boleh chat:*\n${daftarAllowed}\n` +
              `> ${m.prefix}antipm on → on karein\n` +
              `> ${m.prefix}antipm off → off karein\n` +
              `> ${m.prefix}antipm unblock @user → kholein blokir\n` +
              `> ${m.prefix}antipm blocklist → dekhein list blokir`
          )
      }
      
      if (sub === 'blocklist') {
          const blockedList = db.data.antipm.blockedUsers || []
          
          if (blockedList.length === 0) {
              return m.reply(`📋 *List BLOKIR*\n\n> Abhi nahi maujood hai number jo diblokir darling~ 🦋`)
          }
          
          let text = `🚫 *List Number DIBLOKIR* 🚫\n\n`
          for (let i = 0; i < blockedList.length; i++) {
              const num = blockedList[i].split('@')[0]
              text += `${i+1}. wa.me/${num}\n`
          }
          text += `\n> Total: ${blockedList.length} number diblokir ASLI!\n`
          text += `> ${m.prefix}antipm unblock @user → kholein blokir`
          
          return m.reply(text)
      }
      
      if (sub === 'unblock') {
          const mention = m.mentionedJid?.[0]
          const targetNumber = m.args[1]?.replace(/[^0-9]/g, '')
          let target = mention || (targetNumber ? `${targetNumber}@s.whatsapp.net` : null)
          
          if (!target) {
              return m.reply(`⚠️ Tag user jo chahte hain diunblock: ${m.prefix}antipm unblock @user\nAtau: ${m.prefix}antipm unblock 628xxxxxx`)
          }
          
          const blockedList = db.data.antipm.blockedUsers || []
          const index = blockedList.indexOf(target)
          
          if (index === -1) {
              return m.reply(`❌ User @${target.split('@')[0]} gak maujood hai di list blokiran~`, { mentions: [target] })
          }
          
          blockedList.splice(index, 1)
          db.data.antipm.blockedUsers = blockedList
          db.save()
          
          try {
              await sock.updateBlockStatus(target, 'unblock')
              console.log(`✅ AntiPM: ${target} kamyab diunblock`)
              
              return m.reply(`✅ *UNBLOCK Kamyab*\n\n> @${target.split('@')[0]} abhi sakta hai chat dobara~\n> Blokir WhatsApp telah dibuka! 🦋`, { mentions: [target] })
          } catch (err) {
              console.error('Unblock error:', err)
              return m.reply(`⚠️ *UNBLOCK Nakaam*\n\n> Error: ${err.message}\n> Koshish karein manual di WhatsApp darling~ 🦋`)
          }
      }
      
      let daftarAllowed = ''
      for (const num of allowedNumbers.slice(0, 3)) {
          daftarAllowed += `> wa.me/${num}\n`
      }
      if (allowedNumbers.length > 3) daftarAllowed += `> _dan ${allowedNumbers.length - 3} lainnya_\n`
      
      return m.reply(
          `🦋 *ANTI PM BOT* 🦋\n\n` +
          `> ${m.prefix}antipm on → on karein\n` +
          `> ${m.prefix}antipm off → off karein\n` +
          `> ${m.prefix}antipm status → dekhein status\n` +
          `> ${m.prefix}antipm blocklist → dekhein list blokir\n` +
          `> ${m.prefix}antipm unblock @user → kholein blokir\n\n` +
          `📌 *Jo boleh chat:*\n${daftarAllowed}\n` +
          `🚫 *Sanksi:* Warning 3x → BLOKIR ASLI WhatsApp!\n\n` +
          `💫 *Abdul MD:* "Jo lain mat koshish karein-koshish karein ya darling~ 🎐"`
      )
  }
  
  // LISTENER banayein nangkep PM
  async function setupAntiPMListener(sock) {
      console.log('🦋 Starting Anti-PM Listener (BLOKIR ASLI)...')
      
      sock.ev.on('messages.upsert', async ({ messages }) => {
          try {
              const msg = messages[0]
              if (!msg.message) return
              
              const chatId = msg.key.remoteJid
              if (!chatId || chatId.includes('@g.us')) return
              
              if (msg.key.fromMe) return
              
              const db = getDatabase()
              
              if (!db.data.antipm?.enabled) return
              
              const sender = msg.key.remoteJid
              const senderNumber = sender.split('@')[0]
              
              let text = msg.message?.conversation || 
                        msg.message?.extendedTextMessage?.text || 
                        msg.message?.imageMessage?.caption ||
                        '[Media]'
              
              const allowedNumbers = getAllowedNumbers()
              const isAllowed = allowedNumbers.includes(senderNumber)
              
              const botNumber = sock.user.id?.split(':')[0] || sock.user.id?.split('@')[0] || ''
              const isBotSelf = senderNumber === botNumber
              
              if (isAllowed || isBotSelf) {
                  console.log(`✅ AntiPM skip: ${senderNumber} (${isAllowed ? 'allowed' : 'bot sendiri'})`)
                  return
              }
              
              const isAlreadyBlocked = db.data.antipm.blockedUsers?.includes(sender)
              
              if (isAlreadyBlocked) {
                  await sock.sendMessage(sender, {
                      text: `🦋 *Abdul MD*: "Heh! ${senderNumber} aap udah main *BLOKIR ASLI* di WhatsApp! 🗿\n\nGak usah koshish karein-koshish karein chat dobara, pesanmu gak bakal sampe ke main~\n\n💀 *KALO Chahte hain DIBUKA, CHAT Number Jo BOLEH AJA!* 🎐"`
                  })
                  return
              }
              
              let violation = pmViolations.get(sender)
              if (!violation) {
                  violation = {
                      count: 0,
                      firstTime: Date.now(),
                      messages: []
                  }
              }
              
              const hoursSinceFirst = (Date.now() - violation.firstTime) / (1000 * 60 * 60)
              if (hoursSinceFirst > 24) {
                  violation.count = 0
                  violation.firstTime = Date.now()
                  violation.messages = []
              }
              
              violation.messages.push(text)
              const currentCount = violation.count
              
              if (currentCount === 0) {
                  let daftarAllowed = ''
                  for (const num of allowedNumbers.slice(0, 2)) {
                      daftarAllowed += `wa.me/${num} `
                  }
                  
                  await sock.sendMessage(sender, {
                      text: `🦋 *Abdul MD SAYS* 🦋\n\n` +
                            `"Heh! ${senderNumber} mat chat main dong~ 🗿\n\n` +
                            `Main dobara *ANTI PM MODE* nih!\n` +
                            `Sirf ${allowedNumbers.length} shakhs jo sakta hai chat ke main!\n` +
                            `Yaitu: ${daftarAllowed}\n\n` +
                            `⚠️ *Warning 1/3*\n` +
                            `Agar abhi bhi chat 2 kali dobara, nomormu bakal main *BLOKIR ASLI* di WhatsApp!\n\n` +
                            `💀 *Ye Warning TERAKHIR!* 🎐`
                  })
                  
                  violation.count++
                  pmViolations.set(sender, violation)
                  console.log(`⚠️ AntiPM: ${senderNumber} warning 1/3`)
                  
              } else if (currentCount === 1) {
                  violation.count++
                  pmViolations.set(sender, violation)
                  
                  await sock.sendMessage(sender, {
                      text: `🚨 *Abdul MD - Warning TERAKHIR* 🚨\n\n` +
                            `"${senderNumber}! GW BILANG Mat CHAT!! 🗿\n\n` +
                            `Ye udah *Warning KE-2*!\n` +
                            `SEKALI Dobara lo chat, nomormu bakal gw *BLOKIR ASLI*!\n\n` +
                            `⚠️ *SISA KESEMPATAN: 1 KALI SAJA!*\n` +
                            `💀 *Mat Koshish karein-Koshish karein Ya Aap BLOKIR PERMANEN!*`
                  })
                  
                  console.log(`⚠️ AntiPM: ${senderNumber} warning 2/3`)
                  
              } else if (currentCount >= 2) {
                  violation.count++
                  pmViolations.set(sender, violation)
                  
                  await sock.sendMessage(sender, {
                      text: `💀 *Abdul MD - Aap DIBLOKIR ASLI!* 💀\n\n` +
                            `"Ho chuka GW BILANG Mat CHAT!! 🗿\n\n` +
                            `Aap udah chat *${violation.count} kali* padahal udah main peringatin 2x!\n` +
                            `Sirf ${allowedNumbers.length} number jo boleh chat ke main, aur aap Nahi hai ghalat satunya!\n\n` +
                            `🚫 *NOMORMU Abhi DIBLOKIR ASLI DI WHATSAPP!*\n` +
                            `💀 *Aap GAK Sakta hai CHAT KE BOT Dobara SELAMANYA!*\n\n` +
                            `Bye bye~ Mat balik dobara ya darling~ 🦋`
                  })
                  
                  if (!db.data.antipm.blockedUsers) db.data.antipm.blockedUsers = []
                  if (!db.data.antipm.blockedUsers.includes(sender)) {
                      db.data.antipm.blockedUsers.push(sender)
                      db.save()
                  }
                  
                  try {
                      await sock.updateBlockStatus(sender, 'block')
                      console.log(`🚫 AntiPM: ${senderNumber} Kamyab DIBLOKIR ASLI di WhatsApp!`)
                      
                      for (const allowedNum of allowedNumbers) {
                          try {
                              const allowedJid = `${allowedNum}@s.whatsapp.net`
                              await sock.sendMessage(allowedJid, {
                                  text: `💀 *ANTI PM - BLOKIR ASLI* 💀\n\n` +
                                        `✅ *User diblokir:* ${senderNumber}\n` +
                                        `📊 *Total chat:* ${violation.count} kali\n` +
                                        `📝 *Paigham terakhir:* ${text.slice(0, 100)}\n` +
                                        `⏰ *Waqt:* ${new Date().toLocaleString()}\n\n` +
                                        `🔒 *Status:* BLOKIR ASLI WhatsApp!\n` +
                                        `💀 *User nahi sakta hai chat ke bot dobara!*\n\n` +
                                        `🦋 *Abdul MD:* "Beres darling! Gak bakal ganggu dobara~ 🗿🔥"`
                              })
                          } catch (err) {}
                      }
                      
                  } catch (err) {
                      console.error(`Nakaam blokir asli ${senderNumber}:`, err)
                      
                      for (const allowedNum of allowedNumbers) {
                          try {
                              const allowedJid = `${allowedNum}@s.whatsapp.net`
                              await sock.sendMessage(allowedJid, {
                                  text: `⚠️ *Nakaam BLOKIR ASLI* ⚠️\n\n` +
                                        `> User: ${senderNumber}\n` +
                                        `> Error: ${err.message}\n\n` +
                                        `> Mungkin zaroorat hai blokir manual darling~ 🦋`
                              })
                          } catch (err) {}
                      }
                  }
              }
              
          } catch (err) {
              console.error('AntiPM listener error:', err)
          }
      })
      
      const allowedNumbers = getAllowedNumbers()
      console.log('✅ Anti-PM Listener READY! 🦋')
      console.log(`   👑 Allowed users: ${allowedNumbers.join(', ')}`)
      console.log(`   🔒 Block mode: BLOKIR ASLI WHATSAPP!`)
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  Object.defineProperty(__hmExports, "setupAntiPMListener", { enumerable: true, get: () => setupAntiPMListener });
  return __hmExports
})
