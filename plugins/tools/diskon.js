// cr: Abdul MD
const { rp, parseAmount } = require('../../lib/game')

module.exports = {
  name: 'diskon',
  command: ['diskon', 'discount'],
  category: 'tools',
  desc: 'Hitung qeemat baad diskon (sakta hai diskon bertingkat)',
  usage: '<qeemat> <diskon%> [diskon2%]',
  run: async ({ args, prefix, reply }) => {
    const price = parseAmount(args[0], null)
    const percents = args.slice(1).map((a) => Number(String(a).replace('%', '').replace(',', '.')))
    if (!price || !percents.length || percents.some((p) => !(p >= 0 && p <= 100))) {
      return reply(`Format: ${prefix}diskon <qeemat> <diskon%> [diskon2%]\nMisaal: ${prefix}diskon 250000 30\nBertingkat: ${prefix}diskon 1jt 20 10`)
    }
    let final = price
    const steps = percents.map((p) => {
      const cut = final * (p / 100)
      final -= cut
      return `• Diskon ${p}% : -${rp(cut)} → ${rp(final)}`
    })
    const saved = price - final
    await reply(
      ['*KALKULATOR DISKON*', '', `▬ *Qeemat awal:* ${rp(price)}`, ...steps, '', `▬ *Qeemat akhir:* ${rp(final)}`, `▬ *Hemat:* ${rp(saved)} (${((saved / price) * 100).toFixed(1)}%)`].join('\n')
    )
  }
}
