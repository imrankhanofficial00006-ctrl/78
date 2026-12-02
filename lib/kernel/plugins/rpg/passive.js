// cr: Abdul MD
// ───────── passive ─────────
// Dipecah se plugins/rpg/karakter.js (dulu digabung ke sath feature lain mein satu file)

import { rpgCmd } from '../../lib/rpg/bridge.js'
import { oneCommand } from '../../lib/engine/plugins.js'

const cmdPassive = rpgCmd(["passive"], async (A) => {
    const { initRpgUser, sender, pushname, rpgDb, reply } = A
    switch (0) {
        default:
            {
              initRpgUser(sender, pushname)
              let passive = rpgDb[sender].passive || 'Belum ada'
              reply(`🌀 *Skill Pasif:* ${passive}`)
              break
            }
    }
}, { tags: 'rpg' })

// satu command = naam file
export default oneCommand(cmdPassive, 'passive')
