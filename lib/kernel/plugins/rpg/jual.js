// cr: Abdul MD
import { adapt } from '../../lib/engine/plugins.js'
let handler = async (m, { args }) => {
  let user = global.kdb.data.users[m.sender]
  if (!args[0] || !args[1]) {
    return m.reply(`Misaal:
.bechein trash 10
.bechein wood 5`)
  }

  const item = args[0].toLowerCase()
  const jumlah = parseInt(args[1])

  if (isNaN(jumlah) || jumlah <= 0) return m.reply('Jumlah ghalat hai.')

  const harga = {
    trash: 50,
    wood: 200,
    rock: 150,
    iron: 500,
    string: 300,
    petfood: 250
  }

  if (!(item in harga)) {
    return m.reply(`Item nahi sakta hai dijual.

Jo sakta hai dijual:
trash, wood, rock, iron, string, petfood`)
  }

  if (user[item] < jumlah) {
    return m.reply(`Item aap nahi cukup.`)
  }

  let total = harga[item] * jumlah
  user[item] -= jumlah
  user.money += total

  m.reply(`Kamyab menjual ${jumlah} ${item}
Mendapat paise: Rp${total.toLocaleString()}`)
}

handler.help = ['jual <item> <jumlah>']
handler.tags = ['rpg']
handler.command = /^jual$/i
handler.rpg = true
handler.limit = true

export default adapt(handler, { category: 'rpg' })
