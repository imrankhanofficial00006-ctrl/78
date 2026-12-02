// cr: Abdul MD
// .negara — info negara | .kodetelp — talash karein negara se kode telepon
const { NEGARA } = require('../../lib/data/negara')
const { find } = require('../../lib/lookup')
const { panel } = require('../../lib/uitext')

const card = (n) =>
  panel('INFO NEGARA', [{ head: `🌍 *${n.id.toUpperCase()}*`, lines: [`Naam Inggris : ${n.en}`, `Ibukota : ${n.ibukota}`, `Mata paise : ${n.uang}`, `Kode telepon : +${n.kode}`, `Benua : ${n.benua}`] }])

module.exports = {
  name: 'negara',
  command: ['negara', 'kodetelp'],
  category: 'tools',
  emoji: '🌍',
  desc: 'Info negara (ibukota, mata paise, kode telepon) & talash karein se kode telepon',
  usage: '<naam negara> | kodetelp <kode>',
  run: async ({ command, args, prefix, reply }) => {
    const q = args.join(' ').trim()

    if (command === 'kodetelp') {
      const code = q.replace(/^\+/, '').replace(/\D/g, '')
      if (!code) return reply(`Misaal: ${prefix}kodetelp 62  ya  ${prefix}kodetelp +81`)
      const hit = NEGARA.filter((n) => n.kode === code)
      if (!hit.length) return reply(`Kode +${code} nahi maujood hai di data. Misaal: ${prefix}kodetelp 62`)
      return reply(panel('KODE TELEPON', [{ head: `📞 *+${code}*`, lines: hit.map((n) => `${n.id} (${n.ibukota})`) }]))
    }

    if (!q) {
      return reply(
        panel('INFO NEGARA', [{ head: '📖 *CARA PAKAI*', lines: [`${prefix}negara jepang`, `${prefix}negara germany  (naam Inggris bhi sakta hai)`, `${prefix}negara asia  (list negara per benua)`] }], { tip: `💡 ${NEGARA.length} negara tersedia. Talash karein se kode: ${prefix}kodetelp 62` })
      )
    }
    // list per benua
    const bn = NEGARA.filter((n) => n.benua.toLowerCase().replace(/\s/g, '') === q.toLowerCase().replace(/\s/g, ''))
    if (bn.length) return reply(panel(`NEGARA ${bn[0].benua.toUpperCase()}`, [{ head: `🌍 *${bn.length} NEGARA*`, lines: [bn.map((n) => n.id).join(', ')], plain: true }]))

    const r = find(NEGARA, q, (n) => [n.id, n.en])
    if (r.exact) return reply(card(r.exact))
    if (r.partial.length) return reply(`Maksud aap:\n${r.partial.slice(0, 8).map((n) => `• ${n.id}`).join('\n')}`)
    await reply(`Negara "${q}" nahi maujood hai di data (${NEGARA.length} negara). Koshish karein naam lain ya ${prefix}negara asia.`)
  }
}
