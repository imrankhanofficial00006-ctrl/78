// cr: Abdul MD
const { userOf } = require('../../lib/utils')

const last = new Map() // anti-spam laporan

module.exports = {
  name: 'report',
  command: ['report', 'lapor', 'bug', 'saran'],
  category: 'info',
  desc: 'Bhejein laporan bug/saran ke owner',
  usage: '<pesan>',
  run: async ({ sock, from, sender, isGroup, text, config, prefix, reply }) => {
    if (text.length < 5) return reply(`Tulis laporanmu.\nMisaal: ${prefix}report feature ssweb nahi jalan`)
    if (text.length > 1000) return reply('Laporan maksimal 1000 karakter.')

    const wait = (last.get(sender) || 0) + 60000 - Date.now()
    if (wait > 0) return reply(`Intezar karein ${Math.ceil(wait / 1000)} second pehle bhej raha laporan dobara.`)
    last.set(sender, Date.now())

    let where = 'chat pribadi'
    if (isGroup) {
      try { where = `grup ${(await sock.groupMetadata(from)).subject}` } catch { where = 'grup' }
    }
    await sock.sendMessage(`${config.ownerNumber}@s.whatsapp.net`, {
      text: `📩 *LAPORAN Naya*\n\n▬ *Se:* @${userOf(sender)}\n▬ *Lokasi:* ${where}\n\n${text}`,
      mentions: [sender]
    })
    await reply('Laporanmu ho chuka bheja gaya ke owner. Shukriya!')
  }
}
