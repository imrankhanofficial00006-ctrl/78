// cr: Abdul MD
const fx = require('../../lib/textfx')
const { getQuotedText } = require('../../lib/utils')

module.exports = {
  name: 'morse',
  command: ['morse', 'sandi'],
  category: 'tools',
  desc: 'Text ⇄ kode morse (automatic terdeteksi)',
  usage: '<text | kode morse>',
  run: async ({ msg, text, prefix, reply }) => {
    const input = (text || getQuotedText(msg)).trim()
    if (!input) return reply(`Text likhein (ya reply paigham).\nMisaal: ${prefix}morse halo dunia`)
    if (input.length > 1500) return reply('Text terlalu panjang (maks 1500 karakter).')
    return reply(fx.isMorse(input) ? `🔤 ${fx.fromMorse(input)}` : `📡 ${fx.toMorse(input)}`)
  }
}
