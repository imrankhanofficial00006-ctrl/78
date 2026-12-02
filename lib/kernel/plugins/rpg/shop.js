// cr: Abdul MD
// ───────── shop ─────────
// Dipasang se menu RPG Haimiya (.shop). Memakai rpgDb jo tersambung ke akun user Haimiya
// (coin = paise, bank = bank, exp = exp), jadi datanya sama ke sath tamam feature RPG lain.

import { rpgCmd } from '../../lib/rpg/bridge.js'
import { oneCommand } from '../../lib/engine/plugins.js'
import { SHOP, SHOP_ALIAS } from '../../lib/db/database.js'

const cmd = rpgCmd(["shop"], async (A) => {
    const { initRpgUser, sender, pushname, text, reply, fmt, prefix } = A
    initRpgUser(sender, pushname)
    const key = SHOP_ALIAS[String(text || '').trim().toLowerCase().replace(/\s+/g, '')]
    if (!key) {
        const cats = Object.entries(SHOP).map(([k, c], i) => `${i + 1}. *${c.title}* → ${prefix}shop ${k}`).join('\n')
        return reply(`🛒 *TOKO RPG Bunyadi*\n\n📦 *Category Tersedia:*\n${cats}\n\nMisaal: *${prefix}shop weapon*\nBeli item: *${prefix}khareedein <naam item>*`)
    }
    const cat = SHOP[key]
    const list = Object.entries(cat.items).map(([n, p]) => `• ${n} — ${fmt(p)} coin`).join('\n')
    return reply(`🛒 *${cat.title}*\n\n${list}\n\nBeli: *${prefix}khareedein <naam item>* (misaal: ${prefix}buy ${Object.keys(cat.items)[0]})`)
}, { tags: 'rpg', desc: 'Toko bunyadi RPG' })

// satu command = naam file
export default oneCommand(cmd, 'shop')
