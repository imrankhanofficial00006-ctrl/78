// cr: Abdul MD
const owners = require('../../lib/owners')

module.exports = {
  name: 'claimowner',
  command: ['claimowner', 'jadiowner'],
  category: 'owner',
  desc: 'Daftarkan akunmu sebagai owner ke sath kode se konsol bot (chat pribadi)',
  usage: '<kode>',
  run: async ({ sender, isGroup, isOwner, args, prefix, reply }) => {
    if (isGroup) return reply('Istemal karein command ye di chat pribadi ke sath bot, mat di group.')
    if (isOwner) return reply('Aap ho chuka terdaftar sebagai owner. ✅')
    if (!args[0]) return reply(`Dekhein kode di konsol/terminal bot (tertulis waqt bot dijalankan), lalu bhejein:\n${prefix}claimowner <kode>`)
    const r = owners.tryClaim(sender, args[0])
    if (r.error) return reply(`❌ ${r.error}`)
    await reply(`✅ Akun ye abhi terdaftar sebagai *owner* (ID ${r.id}).\nFitur .addfitur, .join, dll ho chuka sakta hai istemal hota hai. Delete karein paigham berisi kode tadi.`)
  }
}
