// cr: Abdul MD
import { adapt } from '../../lib/engine/plugins.js'
let handler = async (m, { conn }) => {
  let user = global.kdb.data.users[m.sender]

  if (!user.atm) {
    return conn.reply(
      m.chat,
      '💳 Kamu belum memiliki ATM.',
      m
    )
  }

  const levels = [
    { cap: 1000, price: 100000 },
    { cap: 5000, price: 250000 },
    { cap: 10000, price: 500000 },
    { cap: 25000, price: 1000000 },
    { cap: 50000, price: 0 }
  ]

  let current = levels.findIndex(v => v.cap === user.fullatm)

  if (current === -1) current = 0

  if (current >= levels.length - 1) {
    return conn.reply(
      m.chat,
      'ATM kamu sudah mencapai level maksimal.',
      m
    )
  }

  let next = levels[current + 1]

  if (user.money < next.price) {
    return conn.reply(
      m.chat,
      `💸 Paise kurang.\n\nHarga Upgrade: ${next.price}`,
      m
    )
  }

  user.money -= next.price
  user.fullatm = next.cap

  conn.reply(
    m.chat,
    `
*${(global.namebot || 'BOT').toUpperCase()} ATM UPGRADE* ❀

╭──〔 UPGRADE Kamyab 〕──╮
│ 🏦 Kapasitas Naya
│ ${next.cap}
│
│ 💰 Biaya
│ ${next.price}
╰──────────────────╯
`.trim(),
    m
  )
}

handler.help = ['rpg-upgrade']
handler.tags = ['rpg']
handler.command = ['rpg-upgrade']

export default adapt(handler, { category: 'rpg' })
