// cr: Abdul MD
const rules = require('../../lib/rules')

module.exports = {
  name: 'setrules',
  command: ['setrules', 'setaturan'],
  category: 'group',
  desc: 'Atur qawaneen group (delete karein ke sath .setrules delete karein)',
  usage: '<text qawaneen> | delete karein',
  admin: true,
  run: async ({ from, text, prefix, reply }) => {
    if (!text) return reply(`Tulis aturannya.\nMisaal:\n${prefix}setrules 1. Saling menghormati\n2. Dilarang spam`)
    if (['hapus', 'reset', 'delete'].includes(text.toLowerCase())) {
      return reply(rules.clear(from) ? 'Aturan grup dihapus.' : 'Grup ini belum punya aturan.')
    }
    if (text.length > 2000) return reply('Qawaneen terlalu panjang. Maksimal 2000 karakter.')
    rules.set(from, text)
    await reply(`✅ Qawaneen group disimpan. Member sakta hai melihatnya ke sath ${prefix}rules`)
  }
}
