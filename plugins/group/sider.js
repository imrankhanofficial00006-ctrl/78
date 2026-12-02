// cr: Abdul MD
// .sider — member jo abhi nahi pernah chat (se aadad-o-shumar aktivitas bot)
const activity = require('../../lib/activity')
const { userOf, isBot } = require('../../lib/utils')
const { panel } = require('../../lib/uitext')

module.exports = {
  name: 'sider',
  command: ['sider', 'diam', 'silentreader'],
  category: 'group',
  emoji: '👻',
  desc: 'List member jo abhi nahi pernah chat (silent reader)',
  usage: '[tag]',
  group: true,
  admin: true,
  run: async ({ sock, msg, from, args, prefix, reply }) => {
    const meta = await sock.groupMetadata(from)
    const keys = new Set(activity.top(from, 1e9).map(([k]) => k))
    if (!keys.size) return reply('Abhi nahi maujood hai data aktivitas di group ye, jadi abhi nahi sakta hai menentukan siapa jo diam. Koshish karein dobara baad group ngobrol beberapa waqt.')

    const idsOf = (p) => [p.id, p.jid, p.lid, p.phoneNumber].filter(Boolean).map(userOf)
    const silent = meta.participants.filter((p) => !isBot(sock, p.id) && !idsOf(p).some((k) => keys.has(k)))
    const total = meta.participants.length
    if (!silent.length) return reply('Sab member ho chuka pernah chat. Group jo hidup! 🎉')

    const tag = (args[0] || '').toLowerCase() === 'tag'
    const shown = silent.slice(0, 50)
    const display = (p) => userOf(p.phoneNumber || p.jid || p.id)
    const text = panel(
      'SILENT READER',
      [
        { head: '📊 *RINGKASAN*', lines: [`Total member : ${total}`, `Pernah chat : ${total - silent.length}`, `Abhi nahi pernah chat : ${silent.length}`] },
        { head: '👻 *DAFTAR*', lines: shown.map((p, i) => `${i + 1}. @${display(p)}${p.admin ? ' (admin)' : ''}`) }
      ],
      { tip: `💡 Dihitung sejak bot shuru karein mencatat. ${tag ? '' : `Ketik ${prefix}sider tag untuk menandai mereka.`}${silent.length > shown.length ? ` (+${silent.length - shown.length} lainnya)` : ''}`.trim() }
    )
    await sock.sendMessage(from, { text, mentions: tag ? shown.map((p) => p.phoneNumber || p.jid || p.id) : [] }, { quoted: msg })
  }
}
