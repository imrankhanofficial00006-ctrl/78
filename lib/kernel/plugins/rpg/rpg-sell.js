// cr: Abdul MD
import { adapt } from '../../lib/engine/plugins.js'
let handler = async (m, { args }) => {
    let user = global.kdb.data.users[m.sender]
    let e = global.krpg.emoticon

    let item = (args[0] || '').toLowerCase()
    let jumlah = parseInt(args[1]) || 1

    let harga = {
        trash: 50,

        ikan: 1500,
        lele: 2000,
        nila: 2000,
        bawal: 2500,
        udang: 3000,
        kepiting: 3500,
        paus: 10000,

        ayam: 5000,
        kambing: 8000,
        sapi: 12000,
        babi: 10000,
        banteng: 15000,

        diamond: 9000,
        emerald: 7000
    }

    if (!item) {
        throw `
*${(global.namebot || 'BOT').toUpperCase()} RPG Bechein* ❀

📦 Item jo sakta hai dijual

🗑 Trash
🐟 Ikan / Lele / Nila / Bawal
🦐 Udang
🦀 Kepiting
🐋 Paus

🐓 Ayam
🐐 Kambing
🐄 Sapi
🐖 Babi
🐃 Banteng

💎 Diamond
❇️ Emerald

Misaal:
.bechein ikan 5
.bechein ayam 2
.bechein diamond
`
    }

    if (!(item in harga)) throw `Item nahi sakta hai dijual`

    if (user[item] < jumlah) throw `Item nahi cukup`

    let total = harga[item] * jumlah

    user[item] -= jumlah
    user.money += total

    m.reply(`
❀ *Kamyab MENJUAL* ❀

Item : ${item}
Jumlah : ${jumlah}

${e('money')} +${total}
`.trim())
}

handler.help = ['rpg-sell']
handler.tags = ['rpg']
handler.command = ['rpg-sell']
handler.group = true

export default adapt(handler, { category: 'rpg' })
