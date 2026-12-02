// cr: Abdul MD
// ───────── trap ─────────
// Dipecah se plugins/rpg/tempur.js (dulu digabung ke sath feature lain mein satu file)

import { rpgCmd } from '../../lib/rpg/bridge.js'
import { oneCommand } from '../../lib/engine/plugins.js'

const cmdTrap = rpgCmd(["trap"], async (A) => {
    const { initRpgUser, sender, pushname, rpgDb, saveRpg, reply } = A
    switch (0) {
        default:
            {
              initRpgUser(sender, pushname)
              rpgDb[sender].trap = true
              saveRpg()
              reply(`🕳️ Aap memasang jebakan di lokasi waqt ye.`)
              break
            }
    }
}, { tags: 'rpg' })

// satu command = naam file
export default oneCommand(cmdTrap, 'trap')
