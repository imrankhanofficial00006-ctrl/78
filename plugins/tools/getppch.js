// cr: Abdul MD
// tools/getppch — satu file: metadata + kode feature (gabungan se engine1/plugins/tools/getppch.js)
const __hm = require("../../lib/adapter/e1.js")
const __meta = {
  "name": "getppchannel",
  "command": [
    "getppchannel",
    "ppch",
    "ppchannel"
  ],
  "category": "tools",
  "desc": "Get Photo Profile channel/saluran WhatsApp",
  "usage": ".getppch <link/jid channel>",
  "owner": false,
  "group": false,
  "private": false,
  "premium": false,
  "cooldown": 5,
  "energi": 1,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/tools").split('\\').join('/')
module.exports = __hm.plugin("tools/getppch", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/getppch.js'
  const module = { exports: {} }; const exports = module.exports;
  const pluginConfig = {
      name: ['getppch'],
      alias: ['getppchannel', 'ppch', 'ppchannel'],
      category: 'tools',
      description: 'Get Photo Profile channel/saluran WhatsApp',
      usage: '.getppch <link/jid channel>',
      example: '.getppch https://whatsapp.com/channel/xxx',
      isOwner: false,
      isPremium: false,
      isGroup: false,
      isPrivate: false,
      cooldown: 5,
      energi: 1,
      isEnabled: true
  }
  
  async function handler(m, { sock }) {
      const input = m.body?.trim()
  
      if (!input) {
          return m.reply(
              `『 🌸 *ɢᴇᴛ ᴘᴘ ᴄʜᴀɴɴᴇʟ* 🌸 』\n` +
              `✦✦✦✦✦✦✦✦✦✦✦✦✦✦✦\n\n` +
              `✨ *Istemal ka tareeqa:*\n` +
              `\`${m.prefix}getppch <link/jid>\`\n\n` +
              `💫 *Misaal:*\n` +
              `\`${m.prefix}getppch https://whatsapp.com/channel/xxx\`\n` +
              `\`${m.prefix}getppch 120363xxx@newsletter\`\n\n` +
              `✦✦✦✦✦✦✦✦✦✦✦✦✦✦✦\n` +
              `> 💖 Ai siap ambilkan PP channel banayein aap~ 🌸`
          )
      }
  
      let jid = null
      let wasFollowing = false
  
      // Check karein apakah input hai link channel
      const linkMatch = input.match(/whatsapp\.com\/channel\/([a-zA-Z0-9_-]+)/)
      if (linkMatch) {
          const inviteCode = linkMatch[1]
          try {
              const info = await sock.newsletterMetadata('invite', inviteCode)
              jid = info?.id || null
          } catch (e) {
              // fallback ke JID parse
          }
      }
  
      // Check karein apakah input hai JID langsung
      if (!jid) {
          const jidMatch = input.match(/(\d+@newsletter)/)
          if (jidMatch) jid = jidMatch[1]
      }
  
      if (!jid) {
          return m.reply(
              `『 💔 *Input Nahi Valid~* 』\n\n` +
              `> Istemal karein link channel ya JID jo valid ya~ ✨\n` +
              `> Contoh link: \`https://whatsapp.com/channel/xxx\`\n` +
              `> Contoh JID: \`120363xxx@newsletter\`\n\n` +
              `> Ai sayang aap~ tapi inputnya zaroori hai bener dulu~ 🌸`
          )
      }
  
      m.react('⭐')
  
      try {
          // Check karein apakah ho chuka follow se list
          const followedList = await sock.newsletterFetchAllSubscribe()
          wasFollowing = followedList?.some(c => c.id === jid) || false
  
          // Agar abhi nahi follow, follow dulu
          if (!wasFollowing) await sock.newsletterFollow(jid)
  
          const meta = await sock.newsletterMetadata('jid', jid)
  
          // Unfollow dobara agar sebelumnya abhi nahi follow
          if (!wasFollowing) await sock.newsletterUnfollow(jid).catch(() => {})
  
          if (!meta?.picture) throw new Error('PP channel nahi mila~')
  
          const caption =
              `『 🌟 *Abdul MD ᴀɪ* — ɢᴇᴛ ᴘᴘ ᴄʜᴀɴɴᴇʟ 🌟 』\n` +
              `✦✦✦✦✦✦✦✦✦✦✦✦✦✦✦\n\n` +
              `📋 *ɪɴꜰᴏ ᴄʜᴀɴɴᴇʟ*\n` +
              `┌─────────────────\n` +
              `│ 📛 *Naam:* ${meta.name || '-'}\n` +
              `│ 🆔 *JID:* ${meta.id || jid}\n` +
              `│ 👥 *Subscriber:* ${meta.subscribers?.toLocaleString('id-ID') || '-'}\n` +
              `│ ✅ *Verifikasi:* ${meta.verification === 'VERIFIED' ? '✅ Terverifikasi' : '❌ Belum'}\n` +
              `│ 📊 *Status:* ${meta.state || '-'}\n` +
              `└─────────────────\n\n` +
              `✦✦✦✦✦✦✦✦✦✦✦✦✦✦✦\n` +
              `🌸 *Abdul MD* ✨\n` +
              `> 「 *推しの子* 」\n` +
              `> Ye PP channel-nya~ 💖⭐`
  
          await sock.sendMessage(
              m.chat,
              { image: { url: meta.picture }, caption },
              { quoted: m }
          )
  
          m.react('✅')
  
      } catch (err) {
          console.error('[GetPPCH] Error:', err)
          m.react('❌')
          m.reply(
              `『 💥 *E R R O R* 』\n\n` +
              `> ${err?.message || err?.toString() || 'Unknown error'}\n\n` +
              `> 💔 Maaf ya~ Ai nakaam kali ye...\n` +
              `> Baad mein dobara koshish karein ya~ 🌸`
          )
      }
  }
  
  module.exports = {
      config: pluginConfig,
      handler
  }
  return module.exports
})
