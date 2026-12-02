// cr: Abdul MD
// group/mampir — satu file: metadata + kode feature (gabungan se engine1/plugins/group/mampir.js)
const __hm = require("../../lib/adapter/e1.js")
const __meta = {
  "name": "mampir",
  "command": [
    "mampir",
    "dateng",
    "sayhi"
  ],
  "category": "group",
  "desc": "🌸 Abdul MD Style - Ajak tamam anggota mampir ke VT naya! (Admin Only, tag admin pengirim)",
  "usage": ".mampir <link VT TikTok>",
  "owner": false,
  "group": true,
  "private": false,
  "premium": false,
  "cooldown": 10,
  "energi": 0,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/group").split('\\').join('/')
module.exports = __hm.plugin("group/mampir", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/mampir.js'
  const module = { exports: {} }; const exports = module.exports;
  const { findParticipantByNumber } = require("../../lib/ext/src/lib/lidHelper.js")
  
  const pluginConfig = {
      name: 'mampir',
      alias: ['dateng', 'sayhi'],
      category: 'group',
      description: '🌸 Abdul MD Style - Ajak sab member mampir ke VT naya! (Admin Only, tag admin pengirim)',
      usage: '.mampir <link VT TikTok>',
      example: '.mampir https://vt.tiktok.com/ZSHPuRJLD/',
      isOwner: false,
      isPremium: false,
      isGroup: true,
      isPrivate: false,
      cooldown: 10,
      isEnabled: true,
      isAdmin: true,      // ✅ Sirf admin jo sakta hai istemal karein
      isBotAdmin: true    // ✅ Bot zaroori hai admin ke liye mention sab
  }
  
  async function handler(m, { sock }) {
      try {
          if (!m.isGroup) return
  
          // Istemal karein pengecekan se nateeja serialize Handler.js
          if (!m.isBotAdmin) return m.reply('⚠️ *Eh eh~* Bot zaroori hai jadi admin ke liye sakta hai mention sab 😝~ 🌸')
          
          // Pengecekan admin pengirim
          if (!m.isAdmin && !m.isOwner) return m.reply('⚠️ Hehe~ sirf admin jo boleh istemal karein ye 😘')
  
          const link = m.args?.[0]
          if (!link || !link.includes('vt.tiktok.com')) {
              return m.reply('💡 Gunakan link VT TikTok yang valid ya~\n✨ Contoh: .mampir https://vt.tiktok.com/ZSHPuRJLD/')
          }
  
          const groupMeta = await sock.groupMetadata(m.chat)
          const mentions = groupMeta.participants.map(u => u.id)
                  // Tag admin pengirim
          const adminTag = `@${m.sender.split('@')[0]}`
  
          // 20+ paigham random Abdul MD style
          const messages = [
              `🌸 Hehe~ Senpai & dost-dost! Yuk mampir dekhein VT naya ye 😘\n${link}\n💌 se admin ${adminTag}`,
              `🎀 Oho~ sab! Maujood hai VT fresh nih, mat sampai ketinggalan 💖\n${link}\n💌 se admin ${adminTag}`,
              `💫 Hai semuanya~ Abdul MD ngajak mampir VT naya nih 🌟\n${link}\n💌 se admin ${adminTag}`,
              `🌟 UwU~ VT naya ho chuka siap! Yuk mampir aur senyum bareng 😝\n${link}\n💌 se admin ${adminTag}`,
              `💖 Halo halo~ Mat sampai kelewatan VT seru ye! Hehe 🌸\n${link}\n💌 se admin ${adminTag}`,
              `✨ Wahai senpai & dost-dost! VT naya ho chuka tayang, mampir yuk 💕\n${link}\n💌 se admin ${adminTag}`,
              `🌈 Hehe~ Maujood hai VT naya jo lucu banget nih, mat sampai kelewatan! 😘\n${link}\n💌 se admin ${adminTag}`,
              `🎀 Omo~ VT fresh se admin, siap-siap gemes ya! 🌸\n${link}\n💌 se admin ${adminTag}`,
              `💫 Yuk sab~ Abdul MD ngajak mampir VT naya! 🌟\n${link}\n💌 se admin ${adminTag}`,
              `🌟 UwU~ Mat sampai kelewatan VT naya jo imut ye 💖\n${link}\n💌 se admin ${adminTag}`,
              `💖 Hai semuanya~ Maujood hai kejutan VT naya nih! Senyum dulu deh 😝\n${link}\n💌 se admin ${adminTag}`,
              `🌸 Hehe~ Senpai, VT naya ho chuka hadir! Yuk mampir 💕\n${link}\n💌 se admin ${adminTag}`,
              `🎀 Oho~ VT naya siap bana raha din kalian zyada ceria! 😘\n${link}\n💌 se admin ${adminTag}`,
              `💫 Halo sab~ Mat sampai VT ye terlewat ya 🌟\n${link}\n💌 se admin ${adminTag}`,
              `🌟 UwU~ Abdul MD ngajak sab mampir VT naya 💖\n${link}\n💌 se admin ${adminTag}`,
              `💖 Hai senpai & dost-dost~ Maujood hai VT lucu naya nih! Hehe 🌸\n${link}\n💌 se admin ${adminTag}`,
              `✨ Yuk mampir! VT naya siap bikin senyum kalian lebar 😝\n${link}\n💌 se admin ${adminTag}`,
              `🌈 Oho~ Mat lupa mampir dekhein VT terbaru! Hehe 💕\n${link}\n💌 se admin ${adminTag}`,
              `🎀 Hehe~ VT fresh se admin ho chuka online! Yuk check karein bareng 🌟\n${link}\n💌 se admin ${adminTag}`,
              `💫 Halo sab! Abdul MD ngajak mampir VT naya jo gemesin 😘\n${link}\n💌 se admin ${adminTag}`,
              `🌟 UwU~ Senpai mat sampai ketinggalan VT lucu ye 💖\n${link}\n💌 se admin ${adminTag}`,
              `💖 Hehe~ Yuk mampir, maujood hai VT naya jo super imut nih! 🌸\n${link}\n💌 se admin ${adminTag}`,
              `✨ Hai sab~ Mat lewatkan VT naya jo seru banget 😝\n${link}\n💌 se admin ${adminTag}`
          ]
  
          const randMsg = messages[Math.floor(Math.random() * messages.length)]
  
           // Tambahkan pengirim ke mein list mention agar tag-nya biru/on
          if (!mentions.includes(m.sender)) {
              mentions.push(m.sender)
          }
  
          // Bhejein paigham ke sath mentions jo ho chuka digabung (sab member + pengirim)
          await sock.sendMessage(m.chat, { 
              text: randMsg, 
              mentions: mentions 
          }, { quoted: m })
  
      } catch (error) {
          await m.reply(`⚠️ Aduh! Error deh 😅\n> ${error.message}\n💡 Check karein koneksi & koshish karein dobara ya~ 🌸`)
      }
  }
  
  module.exports = {
      config: pluginConfig,
      handler
  }
  return module.exports
})
