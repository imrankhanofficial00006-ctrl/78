// cr: Abdul MD
const { getUser, save, rp, parseAmount } = require('../../lib/game')

module.exports = {
  name: 'deposit',
  command: ['deposit', 'dep'],
  category: 'game',
  desc: 'Save karein paise ke bank',
  usage: '<jumlah|all>',
  run: async ({ sender, args, prefix, reply }) => {
    const u = getUser(sender)
    const amount = parseAmount(args[0], u.money)
    if (!amount) return reply(`Daalein jumlah.\nMisaal: ${prefix}deposit 10000 ya ${prefix}deposit all`)
    if (amount > u.money) return reply(`Paise aap nahi cukup. Paise: ${rp(u.money)}`)

    u.money -= amount
    u.bank += amount
    save()
    await reply(`Kamyab menyimpan ${rp(amount)} ke bank.\n▬ Paise: ${rp(u.money)}\n▬ Bank: ${rp(u.bank)}`)
  }
}
