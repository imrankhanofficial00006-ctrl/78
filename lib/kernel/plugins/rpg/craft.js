// cr: Abdul MD
// ───────── craft ─────────
// Dipasang se menu RPG Haimiya (.craft). Memakai rpgDb jo tersambung ke akun user Haimiya
// (coin = paise, bank = bank, exp = exp), jadi datanya sama ke sath tamam feature RPG lain.

import { rpgCmd } from '../../lib/rpg/bridge.js'
import { oneCommand } from '../../lib/engine/plugins.js'
import { invCount, invTake } from '../../lib/db/database.js'

const cmd = rpgCmd(["craft"], async (A) => {
    const { initRpgUser, sender, pushname, rpgDb, reply, saveRpg } = A
    initRpgUser(sender, pushname)
    const u = rpgDb[sender]
    const bahan = ['tulang', 'kulit']
    const hasil = 'armor'

    if (!bahan.every(b => invCount(u, b) > 0)) return reply(`🧪 Ke liye bana raha *${hasil}*, aap butuh:\n- tulang\n- kulit`)
    for (const b of bahan) invTake(u, b, 1)
    u.inv.push(hasil)
    saveRpg()
    return reply(`🧪 Aap kamyab bana raha *${hasil}*!`)
}, { tags: 'rpg', desc: 'Craft armor (tulang + kulit)' })

// satu command = naam file
export default oneCommand(cmd, 'craft')
