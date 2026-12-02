// cr: Abdul MD
import { adapt } from '../../lib/engine/plugins.js'
let handler = async (m, { conn, command, args }) => {
    let user = global.kdb.data.users[m.sender]

    let type = (args[0] || '').toLowerCase()

    let count = parseInt(args[1])
    if (isNaN(count)) count = 1
    if (count < 1) count = 1

    const list = `
🍖 *MENU MAKANAN*

Fungsi:
Makanan istemal hota hai ke liye add kar raha *Stamina*

📌 *Cara Menggunakan*
.makan <makanan>
.makan <makanan> <jumlah>

Misaal:
.makan ayamgoreng
.makan ayamgoreng 3

━━━━━━━━━━━━━━

📦 *List Makanan*

• Ayambakar
• Ayamgoreng
• Rendang
• Steak
• Babipanggang
• Gulaiayam
• Oporayam
• Ikanbakar
• Lelebakar
• Nilabakar
• Bawalbakar
• Udangbakar
• Pausbakar
• Kepitingbakar

━━━━━━━━━━━━━━
`.trim()

    switch (type) {
    case 'ayamgoreng':
        if (user.stamina < 100) {
            if (user.ayamgoreng >= count) {
                user.ayamgoreng -= count
                user.stamina += 20 * count
                user.stamina = Math.min(user.stamina, 100)
                conn.reply(m.chat, `🍗 Aap makan Ayam Goreng x${count}\nStamina +${20 * count}`, m)
            } else conn.reply(m.chat, `Ayam goreng aap kurang`, m)
        } else conn.reply(m.chat, `Stamina aap ho chuka bhara hua`, m)
    break

    case 'ayambakar':
        if (user.stamina < 100) {
            if (user.ayambakar >= count) {
                user.ayambakar -= count
                user.stamina += 20 * count
                user.stamina = Math.min(user.stamina, 100)
                conn.reply(m.chat, `🍗 Aap makan Ayam Bakar x${count}\nStamina +${20 * count}`, m)
            } else conn.reply(m.chat, `Ayam bakar aap kurang`, m)
        } else conn.reply(m.chat, `Stamina aap ho chuka bhara hua`, m)
    break

    case 'rendang':
        if (user.stamina < 100) {
            if (user.rendang >= count) {
                user.rendang -= count
                user.stamina += 20 * count
                user.stamina = Math.min(user.stamina, 100)
                conn.reply(m.chat, `🥩 Aap makan Rendang x${count}\nStamina +${20 * count}`, m)
            } else conn.reply(m.chat, `Rendang aap kurang`, m)
        } else conn.reply(m.chat, `Stamina aap ho chuka bhara hua`, m)
    break

    case 'steak':
        if (user.stamina < 100) {
            if (user.steak >= count) {
                user.steak -= count
                user.stamina += 20 * count
                user.stamina = Math.min(user.stamina, 100)
                conn.reply(m.chat, `🥩 Aap makan Steak x${count}\nStamina +${20 * count}`, m)
            } else conn.reply(m.chat, `Steak aap kurang`, m)
        } else conn.reply(m.chat, `Stamina aap ho chuka bhara hua`, m)
    break

    case 'gulaiayam':
        if (user.stamina < 100) {
            if (user.gulaiayam >= count) {
                user.gulaiayam -= count
                user.stamina += 20 * count
                user.stamina = Math.min(user.stamina, 100)
                conn.reply(m.chat, `🍲 Aap makan Gulai Ayam x${count}\nStamina +${20 * count}`, m)
            } else conn.reply(m.chat, `Gulai ayam aap kurang`, m)
        } else conn.reply(m.chat, `Stamina aap ho chuka bhara hua`, m)
    break

    case 'oporayam':
        if (user.stamina < 100) {
            if (user.oporayam >= count) {
                user.oporayam -= count
                user.stamina += 20 * count
                user.stamina = Math.min(user.stamina, 100)
                conn.reply(m.chat, `🍲 Aap makan Opor Ayam x${count}\nStamina +${20 * count}`, m)
            } else conn.reply(m.chat, `Opor ayam aap kurang`, m)
        } else conn.reply(m.chat, `Stamina aap ho chuka bhara hua`, m)
    break

    case 'babipanggang':
        if (user.stamina < 100) {
            if (user.babipanggang >= count) {
                user.babipanggang -= count
                user.stamina += 20 * count
                user.stamina = Math.min(user.stamina, 100)
                conn.reply(m.chat, `🍖 Aap makan Babi Panggang x${count}\nStamina +${20 * count}`, m)
            } else conn.reply(m.chat, `Babi panggang aap kurang`, m)
        } else conn.reply(m.chat, `Stamina aap ho chuka bhara hua`, m)
    break

    case 'ikanbakar':
        if (user.stamina < 100) {
            if (user.ikanbakar >= count) {
                user.ikanbakar -= count
                user.stamina += 20 * count
                user.stamina = Math.min(user.stamina, 100)
                conn.reply(m.chat, `🐟 Aap makan Ikan Bakar x${count}\nStamina +${20 * count}`, m)
            } else conn.reply(m.chat, `Ikan bakar aap kurang`, m)
        } else conn.reply(m.chat, `Stamina aap ho chuka bhara hua`, m)
    break

    case 'lelebakar':
        if (user.stamina < 100) {
            if (user.lelebakar >= count) {
                user.lelebakar -= count
                user.stamina += 20 * count
                user.stamina = Math.min(user.stamina, 100)
                conn.reply(m.chat, `🐟 Aap makan Lele Bakar x${count}\nStamina +${20 * count}`, m)
            } else conn.reply(m.chat, `Lele bakar aap kurang`, m)
        } else conn.reply(m.chat, `Stamina aap ho chuka bhara hua`, m)
    break

    case 'nilabakar':
        if (user.stamina < 100) {
            if (user.nilabakar >= count) {
                user.nilabakar -= count
                user.stamina += 20 * count
                user.stamina = Math.min(user.stamina, 100)
                conn.reply(m.chat, `🐟 Aap makan Nila Bakar x${count}\nStamina +${20 * count}`, m)
            } else conn.reply(m.chat, `Nila bakar aap kurang`, m)
        } else conn.reply(m.chat, `Stamina aap ho chuka bhara hua`, m)
    break

    case 'bawalbakar':
        if (user.stamina < 100) {
            if (user.bawalbakar >= count) {
                user.bawalbakar -= count
                user.stamina += 20 * count
                user.stamina = Math.min(user.stamina, 100)
                conn.reply(m.chat, `🐟 Aap makan Bawal Bakar x${count}\nStamina +${20 * count}`, m)
            } else conn.reply(m.chat, `Bawal bakar aap kurang`, m)
        } else conn.reply(m.chat, `Stamina aap ho chuka bhara hua`, m)
    break

    case 'udangbakar':
        if (user.stamina < 100) {
            if (user.udangbakar >= count) {
                user.udangbakar -= count
                user.stamina += 20 * count
                user.stamina = Math.min(user.stamina, 100)
                conn.reply(m.chat, `🦐 Aap makan Udang Bakar x${count}\nStamina +${20 * count}`, m)
            } else conn.reply(m.chat, `Udang bakar aap kurang`, m)
        } else conn.reply(m.chat, `Stamina aap ho chuka bhara hua`, m)
    break

    case 'pausbakar':
        if (user.stamina < 100) {
            if (user.pausbakar >= count) {
                user.pausbakar -= count
                user.stamina += 20 * count
                user.stamina = Math.min(user.stamina, 100)
                conn.reply(m.chat, `🐋 Aap makan Paus Bakar x${count}\nStamina +${20 * count}`, m)
            } else conn.reply(m.chat, `Paus bakar aap kurang`, m)
        } else conn.reply(m.chat, `Stamina aap ho chuka bhara hua`, m)
    break

    case 'kepitingbakar':
        if (user.stamina < 100) {
            if (user.kepitingbakar >= count) {
                user.kepitingbakar -= count
                user.stamina += 20 * count
                user.stamina = Math.min(user.stamina, 100)
                conn.reply(m.chat, `🦀 Aap makan Kepiting Bakar x${count}\nStamina +${20 * count}`, m)
            } else conn.reply(m.chat, `Kepiting bakar aap kurang`, m)
        } else conn.reply(m.chat, `Stamina aap ho chuka bhara hua`, m)
    break

    default:
        conn.reply(m.chat, list, m)
    }
}

handler.help = ['rpg-eat']
handler.tags = ['rpg']
handler.command = ['rpg-eat']
handler.group = true
handler.register = true

export default adapt(handler, { category: 'rpg' })
