// cr: Abdul MD
const { getUser, save, rp, parseAmount } = require('../../lib/game')

const PRICE = 5000

module.exports = {
  name: 'buylimit',
  command: ['buylimit', 'belilimit'],
  category: 'game',
  desc: `Khareedein limit (${rp(PRICE)} per limit)`,
  usage: '<jumlah>',
  run: async ({ sender, args, prefix, reply }) => {
    const u = getUser(sender)
    const qty = parseAmount(args[0], Math.floor(u.money / PRICE))
    if (!qty) return reply(`Limit aap: ${u.limit}\nHarga: ${rp(PRICE)} per limit\nMisaal: ${prefix}buylimit 10`)
    if (qty > 1000) return reply('Maksimal khareedein 1.000 limit sekali transaksi.')

    const cost = qty * PRICE
    if (u.money < cost) return reply(`Paise nahi cukup. Butuh ${rp(cost)}, aap punya ${rp(u.money)}.`)
    u.money -= cost
    u.limit += qty
    save()
    await reply(`Kamyab membeli ${qty} limit seharga ${rp(cost)}.\nLimit abhi: ${u.limit}`)
  }
}
