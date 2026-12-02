// cr: Abdul MD
// .list / .unreg — pendaftaran user. Istemal hota hai bersama .regis on (owner): waqt on, user wajib list dulu.
const S = require("../../lib/adapter/core.js")

module.exports = {
  name: 'daftar',
  command: ['daftar', 'register', 'reg', 'verify', 'unreg'],
  category: 'info',
  desc: 'List sebagai user bot (wajib agar owner menyalakan .regis on)',
  usage: '',
  run: async ({ sender, command, reply }) => {
    if (command === 'unreg') return reply(S.unregister(sender) ? 'Pendaftaran kamu dihapus.' : 'Kamu belum terdaftar.')
    if (!S.register(sender)) return reply('Aap ho chuka terdaftar.')
    await reply('✅ Pendaftaran kamyab. Abhi aap sakta hai memakai bot.')
  }
}
