// cr: Abdul MD
const fx = require('../../lib/textfx')
const { getQuotedText } = require('../../lib/utils')

module.exports = {
  name: 'mock',
  command: ['mock', 'spongebob'],
  category: 'tools',
  desc: 'Tabdeel karein text jadi gaya aLtErNaTiNg',
  usage: '<teks>',
  run: async ({ msg, text, prefix, reply }) => {
    const input = (text || getQuotedText(msg)).trim()
    if (!input) return reply(`Text likhein (ya reply paigham).\nMisaal: ${prefix}mock ye contoh text`)
    if (input.length > 1500) return reply('Text terlalu panjang (maks 1500 karakter).')
    return reply(fx.mock(input))
  }
}
