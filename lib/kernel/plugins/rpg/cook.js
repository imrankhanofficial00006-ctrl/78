// cr: Abdul MD
// ───────── cook ─────────
// Dipasang se menu RPG Haimiya (.cook). Memakai rpgDb jo tersambung ke akun user Haimiya
// (coin = paise, bank = bank, exp = exp), jadi datanya sama ke sath tamam feature RPG lain.

import { rpgCmd } from '../../lib/rpg/bridge.js'
import { oneCommand } from '../../lib/engine/plugins.js'
import { RECIPES } from '../../lib/db/database.js'

const cmd = rpgCmd(["cook"], async (A) => {
    const { initRpgUser, sender, pushname, rpgDb, text, reply, saveRpg, prefix } = A
    initRpgUser(sender, pushname)
    const key = String(text || '').trim().toLowerCase()
    if (!key) return reply(`Naam likhein resep: contoh *${prefix}cook supikan*\nLihat resep: *${prefix}cookbook*`)
    const r = RECIPES[key]
    if (!r) return reply(`Resep *${key}* nahi dikenal.\nLihat resep: *${prefix}cookbook*`)

    const u = rpgDb[sender]
    const pick = []
    for (const n of r.need) {
        const idx = u.inv.findIndex((it, i) => !pick.includes(i) && (n.prefix ? String(it).toLowerCase().startsWith(n.match) : String(it).toLowerCase() === n.match))
        if (idx === -1) return reply(`🍲 Bahan kurang ke liye *${key}*.\nButuh: ${r.label}`)
        pick.push(idx)
    }
    u.inv = u.inv.filter((_, i) => !pick.includes(i))
    u.inv.push(`masakan:${key}`)
    saveRpg()
    return reply(`🍲 Aap memasak *${key}*!`)
}, { tags: 'rpg', desc: 'Masak makanan se resep' })

// satu command = naam file
export default oneCommand(cmd, 'cook')
