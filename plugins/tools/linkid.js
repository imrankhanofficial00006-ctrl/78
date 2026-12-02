// cr: Abdul MD
// tools/linkid — satu file: metadata + kode feature (gabungan se engine7/plugins/tools/linkid.js)
const __hm = require("../../lib/adapter/e7.js")
const __meta = {
  "name": "linkid",
  "command": [
    "linkid",
    "idlink",
    "getidlink"
  ],
  "category": "tools",
  "desc": "Ambil ID WhatsApp se link channel ya Group",
  "usage": ".linkid <link channel/grup>",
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
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/tools").split('\\').join('/')
module.exports = __hm.plugin("tools/linkid", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/linkid.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const config = __hmDef(require("../../lib/ext/config.e7.js"));
  const te = __hmDef(require("../../lib/ext/src/lib/haimiya-error.e7.js"));
  
  const pluginConfig = {
      name: 'linkid',
      alias: ['idlink', 'getidlink'],
      category: 'tools',
      description: 'Ambil ID WhatsApp se link channel ya group',
      usage: '.linkid <link channel/group>',
      example: '.linkid https://whatsapp.com/channel/0029Vb7JOvhEwEjnQgO8Ui3d',
      isOwner: false,
      isPremium: false,
      isGroup: false,
      isPrivate: false,
      cooldown: 5,
      energi: 0,
      isEnabled: true
  }
  
  function extractInviteCode(text, type) {
      const pattern = type === 'channel'
          ? /(?:https?:\/\/)?(?:www\.)?whatsapp\.com\/channel\/([^\s?/#]+)/i
          : /(?:https?:\/\/)?(?:www\.)?chat\.whatsapp\.com\/([^\s?/#]+)/i
  
      return text.match(pattern)?.[1] || null
  }
  
  async function getChannelMetadata(sock, inviteCode, link) {
      // Istemal karein helper bawaan agar tersedia, lalu fallback ke API Baileys langsung.
      if (typeof sock.cekIDSaluran === 'function') {
          try {
              const metadata = await sock.cekIDSaluran(link)
              if (metadata?.id) return metadata
          } catch {}
      }
  
      if (typeof sock.newsletterMetadata !== 'function') {
          throw new Error('API newsletterMetadata nahi tersedia')
      }
  
      return await sock.newsletterMetadata('invite', inviteCode)
  }
  
  async function handler(m, { sock }) {
      const text = m.text?.trim()
  
      if (!text) {
          return m.reply(
              `🔗 *LINK ID*
  
  ` +
              `Ambil ID se link WhatsApp khud-ba-khud.
  
  ` +
              `*Misaal:*
  ` +
              `• ${m.prefix}linkid https://whatsapp.com/channel/CHANNEL_ID
  ` +
              `• ${m.prefix}linkid https://chat.whatsapp.com/xxxxxxxxxxxxxxxxxxxx`
          )
      }
  
      // JID langsung bhi diterima agar command tetap praktis.
      if (/^\d+@(?:newsletter|g\.us)$/i.test(text)) {
          const type = text.endsWith('@newsletter') ? 'Saluran' : 'Grup'
          return m.reply(`🆔 *${type} ID:*
  \`${text}\``)
      }
  
      const isChannel = /(?:https?:\/\/)?(?:www\.)?whatsapp\.com\/channel\//i.test(text)
      const isGroup = /(?:https?:\/\/)?(?:www\.)?chat\.whatsapp\.com\//i.test(text)
  
      if (!isChannel && !isGroup) {
          return m.reply(
              `❌ *LINK Nahi VALID*
  
  ` +
              `Link jo didukung:
  ` +
              `• Link Channel: https://whatsapp.com/channel/CHANNEL_ID
  ` +
              `• Link Group: https://chat.whatsapp.com/xxxxxxxxxxxxxxxxxxxx`
          )
      }
  
      await m.react('🔎')
  
      try {
          if (isChannel) {
              const inviteCode = extractInviteCode(text, 'channel')
              if (!inviteCode) throw new Error('Kode invite channel nahi mila')
  
              const metadata = await getChannelMetadata(sock, inviteCode, text)
              const channelId = metadata?.id
  
              if (!channelId || !channelId.endsWith('@newsletter')) {
                  throw new Error('ID channel nahi mila')
              }
  
              const name = metadata.name || 'Tidak diketahui'
              const subscribers = metadata.subscribers ?? metadata.subscribers_count
  
              await m.reply(
                  `📢 *CHANNEL Mila*
  
  ` +
                  `• Naam: *${name}*
  ` +
                  `• ID: \`${channelId}\`
  ` +
                  (subscribers != null ? `• Pengikut: *${subscribers}*\n` : '') +
                  `• Tipe: *WhatsApp Channel*
  
  ` +
                  `> ID kamyab diambil se link channel.`
              )
          } else {
              const inviteCode = extractInviteCode(text, 'group')
              if (!inviteCode) throw new Error('Kode invite group nahi mila')
              if (typeof sock.groupGetInviteInfo !== 'function') {
                  throw new Error('API groupGetInviteInfo nahi tersedia')
              }
  
              const metadata = await sock.groupGetInviteInfo(inviteCode)
              const groupId = metadata?.id
  
              if (!groupId || !groupId.endsWith('@g.us')) {
                  throw new Error('ID group nahi mila')
              }
  
              await m.reply(
                  `👥 *Group Mila*
  
  ` +
                  `• Naam: *${metadata.subject || 'Tidak diketahui'}*
  ` +
                  `• ID: \`${groupId}\`
  ` +
                  `• Tipe: *WhatsApp Group*
  ` +
                  (metadata.participants?.length != null
                      ? `• Member: *${metadata.participants.length}*\n`
                      : '') +
                  `
  > ID kamyab diambil se link group.`
              )
          }
  
          await m.react('✅')
      } catch (error) {
          console.error('[LinkID] Error:', error.message)
          await m.react('❌')
          return m.reply(
              `❌ *Nakaam MENGAMBIL ID*
  
  ` +
              `Link mungkin ghalat hai, ho chuka kedaluwarsa, ya API WhatsApp nahi tersedia.
  
  ` +
              `> ${te(m.prefix, m.command, m.pushName)}`
          )
      }
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
