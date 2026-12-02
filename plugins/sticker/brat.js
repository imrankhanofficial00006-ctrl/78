// cr: Abdul MD
// .brat — stiker text gaya brat (tasveer diam). Dirender LOKAL (canvas), baghair API pihak ketiga, jadi nahi ikut mati agar API luar down.
// Gabungan: brat, bratblack, bratgreen, brat2, bratimg, brattext.  Opsi: [putih|hitam|hijau] [blur0-3] <text>  (ya reply paigham)
const brat = require('../../lib/brat')
const kit = require('../../lib/stickerkit')

const BY_COMMAND = { bratblack: 'black', bratgreen: 'green', brat2: 'green' }
const MAX_TEXT = 200

module.exports = {
  name: 'brat',
  command: ['brat', 'bratblack', 'bratgreen', 'brat2', 'bratimg', 'brattext'],
  category: 'sticker',
  emoji: '🟩',
  desc: 'Stiker text gaya brat. Tema: putih (bawaan) / hitam / hijau, blur 0-3',
  usage: '[putih|hitam|hijau] [blur0-3] <text>',
  run: async ({ sock, msg, from, args, command, config, prefix, reply, react }) => {
    const opt = brat.parseOptions(args, msg)
    const text = opt.text
    if (!text) return reply(`Text likheinnya (ya reply paigham).\nMisaal:\n${prefix}brat halo sab\n${prefix}brat hijau blur1 jo ye anak baik`)
    if (text.length > MAX_TEXT) return reply(`Text terlalu panjang! Maksimal ${MAX_TEXT} karakter.`)
    const theme = opt.theme || BY_COMMAND[command] || 'white'

    react && react('⏳')
    const res = await brat.enqueue(() => brat.renderImage({ text, theme, blur: opt.blur }))
    if (res.error) {
      react && react('❌')
      return reply(res.error)
    }
    try {
      const webp = await kit.make(res.value, 'image', { packname: config.stickerPack, author: config.stickerAuthor })
      await sock.sendMessage(from, { sticker: webp }, { quoted: msg })
      react && react('✅')
    } catch (err) {
      console.log('[BRAT] nakaam:', err)
      react && react('❌')
      await reply('Nakaam bana raha stiker brat. Baad mein dobara koshish karein.')
    }
  }
}
