// cr: Abdul MD
'use strict'
const subbot = require('../../lib/subbot.js')

module.exports = {
  name: 'connectwa',
  command: ['connectwa', 'pairwa', 'botconnect'],
  category: 'premium',
  emoji: '🔗',
  desc: 'Apna WhatsApp Abdul MD se connect karein (2 din connected rehne par referral valid hota hai)',
  usage: '<number_with_country_code>',
  run: async ({ sock, sender, args, prefix, reply }) => {
    const p = prefix || '.'
    const num = (args[0] || '').trim()
    if (!num) {
      return reply(`Apna WhatsApp number country code ke sath likhein (baghair +).\nMisaal: *${p}connectwa 923001234567*`)
    }
    await reply('⏳ *Pairing code tayar ho raha hai...* Thora intezar karein.')
    const res = await subbot.startConnect(sender, num, sock)
    if (!res.ok) return reply('❌ ' + res.error)

    const codeFmt = res.pairingCode
      ? String(res.pairingCode).replace(/(.{4})(.{4})/, '$1-$2')
      : 'Pehle se Linked hai ✅'

    return reply([
      '╭───「 🔐 *WHATSAPP PAIRING CODE* 」───╮',
      `│ 📱 *Number* : +${res.phone}`,
      `│ 🔑 *Code*   : *${codeFmt}*`,
      `│ ⏱️ *Rule*   : *${res.connectDays} din* tak connected rahein`,
      '├──────────────────────────────────────┤',
      '│ 1. WhatsApp → *Linked Devices*',
      '│ 2. *Link a Device* → *Link with phone number*',
      `│ 3. Ye code daalein: *${codeFmt}*`,
      '╰──────────────────────────────────────╯'
    ].join('\n'))
  }
}
