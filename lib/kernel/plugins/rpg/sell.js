// cr: Abdul MD
// ───────── bechein ─────────
// Dipasang se menu RPG Haimiya (.bechein). Memakai rpgDb jo tersambung ke akun user Haimiya
// (coin = paise, bank = bank, exp = exp), jadi datanya sama ke sath tamam feature RPG lain.

import { rpgCmd } from '../../lib/rpg/bridge.js'
import { oneCommand } from '../../lib/engine/plugins.js'
import { sellPrice, invTake, invCount } from '../../lib/db/database.js'

const cmd = rpgCmd(["sell"], async (A) => {
    const { initRpgUser, sender, pushname, rpgDb, text, reply, fmt, saveRpg, prefix } = A
    initRpgUser(sender, pushname)
    if (!text) return reply(`Ketik naam item jo chahte hain dijual. Misaal: *${prefix}bechein ramuan*\nJual banyak: *${prefix}bechein daging 3* / *${prefix}bechein daging all*`)

    const u = rpgDb[sender]
    const mt = text.trim().toLowerCase().match(/^(.*?)(?:\s+(\d{1,3}|all))?$/)
    const name = (mt[1] || '').trim()
    const have = invCount(u, name)
    if (!have) return reply(`Aap nahi punya item *${name}* ke liye dijual.`)

    const qty = mt[2] === 'all' ? have : Math.min(have, Math.max(1, parseInt(mt[2] || '1', 10)))
    const harga = sellPrice(name) * qty
    invTake(u, name, qty)
    u.coin += harga
    saveRpg()
    return reply(`💸 Aap menjual *${name}*${qty > 1 ? ` x${qty}` : ''}\n+💰 ${fmt(harga)} koin`)
}, { tags: 'rpg', desc: 'Bechein item ke sistem' })

// satu command = naam file
export default oneCommand(cmd, 'sell')
