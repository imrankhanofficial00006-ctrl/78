// cr: Abdul MD
// ───────── bet ─────────
// Dipasang se menu RPG Haimiya (.bet). Memakai rpgDb jo tersambung ke akun user Haimiya
// (coin = paise, bank = bank, exp = exp), jadi datanya sama ke sath tamam feature RPG lain.

import { rpgCmd } from '../../lib/rpg/bridge.js'
import { oneCommand } from '../../lib/engine/plugins.js'

const cmd = rpgCmd(["bet"], async (A) => {
    const { initRpgUser, sender, pushname, rpgDb, text, reply, fmt, saveRpg, prefix } = A
    initRpgUser(sender, pushname)
    if (!text) return reply(`Daalein jumlah coin: contoh *${prefix}bet 500*`)
    const jumlah = parseInt(text, 10)
    if (!Number.isInteger(jumlah) || jumlah <= 0) return reply('Jumlah ghalat hai.')
    const u = rpgDb[sender]
    if (u.coin < jumlah) return reply(`💸 Coin nahi cukup. Aap punya ${fmt(u.coin)}.`)

    const menang = Math.random() < 0.45 // peluang jeet gaye 45%
    if (menang) u.coin += jumlah
    else u.coin -= jumlah
    saveRpg()
    return reply(menang
        ? `🎲 Aap bertaruh ${fmt(jumlah)} coin di arena aur *Jeet gaye*! 🎉\n+💰 ${fmt(jumlah)} (total ${fmt(u.coin)})`
        : `🎲 Aap bertaruh ${fmt(jumlah)} coin di arena aur *Haar gaye*... 😢\n-💰 ${fmt(jumlah)} (sisa ${fmt(u.coin)})`)
}, { tags: 'rpg', desc: 'Taruhan coin' })

// satu command = naam file
export default oneCommand(cmd, 'bet')
