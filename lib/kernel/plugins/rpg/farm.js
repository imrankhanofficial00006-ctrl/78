// cr: Abdul MD
// ───────── farm ─────────
// Dipasang se menu RPG Haimiya (.farm). Memakai rpgDb jo tersambung ke akun user Haimiya
// (coin = paise, bank = bank, exp = exp), jadi datanya sama ke sath tamam feature RPG lain.

import { rpgCmd } from '../../lib/rpg/bridge.js'
import { oneCommand } from '../../lib/engine/plugins.js'

const cmd = rpgCmd(["farm"], async (A) => {
    const { initRpgUser, sender, pushname, rpgDb, reply, saveRpg, msToTime } = A
    initRpgUser(sender, pushname)
    const u = rpgDb[sender]
    const now = Date.now()
    const remaining = 60000 - (now - (u.lastFarm || 0))
    if (remaining > 0) return reply(`🌱 Tanaman abhi nahi siap panen. Intezar karein *${msToTime(remaining)}* dobara.`)
    const hasil = ['gandum', 'apel'][Math.floor(Math.random() * 2)]
    u.inv.push(hasil)
    u.lastFarm = now
    saveRpg()
    return reply(`🌾 Aap memanen *${hasil}*!`)
}, { tags: 'rpg', desc: 'Bertani, panen gandum/apel' })

// satu command = naam file
export default oneCommand(cmd, 'farm')
