// cr: Abdul MD
const { pick } = require('../../lib/game')

module.exports = {
  name: 'pilih',
  command: ['pilih', 'pick'],
  category: 'fun',
  desc: 'Bot memilihkan ghalat satu opsi',
  usage: 'a | b | c',
  run: async ({ text, prefix, reply }) => {
    const options = text.split(/\s*(?:\||,|\batau\b)\s*/i).map((s) => s.trim()).filter(Boolean)
    if (options.length < 2) return reply(`Beri minimal 2 pilihan.\nMisaal: ${prefix}chunein makan | tidur | main game`)
    await reply(`Main chunein: *${pick(options)}*`)
  }
}
