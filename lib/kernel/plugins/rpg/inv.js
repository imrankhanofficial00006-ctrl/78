// cr: Abdul MD
// ───────── inv ─────────
// Dipasang se menu RPG Haimiya (.inv). Memakai rpgDb jo tersambung ke akun user Haimiya
// (coin = paise, bank = bank, exp = exp), jadi datanya sama ke sath tamam feature RPG lain.

import { rpgCmd } from '../../lib/rpg/bridge.js'
import { oneCommand } from '../../lib/engine/plugins.js'
import { invSummary } from '../../lib/db/database.js'

const cmd = rpgCmd(["inv"], async (A) => {
    const { initRpgUser, sender, pushname, rpgDb, reply, fmt, prefix } = A
    initRpgUser(sender, pushname)
    const u = rpgDb[sender]
    const items = invSummary(u)
    const status = `💰 Coin: ${fmt(u.coin)} | 🏦 Bank: ${fmt(u.bank)}\n⚔️ Senjata: ${u.weapon || '-'} | 🛡️ Armor: ${u.armor || '-'}`
    if (!items.length) return reply(`🎒 *INVENTORY*\n\n${status}\n\nTas aap khali.`)
    return reply(`🎒 *INVENTORY*\n\n${status}\n\n${items.map(([n, c]) => `• ${n} x${c}`).join('\n')}\n\nGunakan: *${prefix}equip <item>* ke liye memasang\nGunakan: *${prefix}bechein <item>* ke liye menjual`)
}, { tags: 'rpg', desc: 'Dekhein inventory' })

// satu command = naam file
export default oneCommand(cmd, 'inv')
