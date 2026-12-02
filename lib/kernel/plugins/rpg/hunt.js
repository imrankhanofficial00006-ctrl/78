// cr: Abdul MD
// ───────── hunt ─────────
// Dipasang se menu RPG Haimiya (.hunt). Memakai rpgDb jo tersambung ke akun user Haimiya
// (coin = paise, bank = bank, exp = exp), jadi datanya sama ke sath tamam feature RPG lain.

import { rpgCmd } from '../../lib/rpg/bridge.js'
import { oneCommand } from '../../lib/engine/plugins.js'

const cmd = rpgCmd(["hunt"], async (A) => {
    const { initRpgUser, sender, pushname, rpgDb, reply, saveRpg, msToTime, giveExp } = A
    initRpgUser(sender, pushname)
    const u = rpgDb[sender]
    const now = Date.now()
    const cooldown = 1000 * 60 * 60
    const remaining = cooldown - (now - (u.huntCooldown || 0))
    if (remaining > 0) return reply(`🕒 Aap butuh istirahat.\nTunggu *${msToTime(remaining)}* dobara.`)

    const drops = ['daging', 'kulit', 'tulang']
    const drop = drops[Math.floor(Math.random() * drops.length)]
    u.inv.push(drop)
    u.huntCooldown = now
    saveRpg()
    await giveExp(50)
    return reply(`🏹 Aap berburu aur mendapat:\n+🎒 ${drop}\n+⭐ 50 exp`)
}, { tags: 'rpg', desc: 'Berburu, sakta hai drop + exp' })

// satu command = naam file
export default oneCommand(cmd, 'hunt')
