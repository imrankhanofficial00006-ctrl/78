// cr: Abdul MD
// ───────── ward ─────────
// Dipecah se plugins/rpg/tempur.js (dulu digabung ke sath feature lain mein satu file)

import { rpgCmd } from '../../lib/rpg/bridge.js'
import { oneCommand } from '../../lib/engine/plugins.js'

const cmdWard = rpgCmd(["ward"], async (A) => {
    const { initRpgUser, sender, pushname, rpgDb, saveRpg, reply } = A
    switch (0) {
        default:
            {
              initRpgUser(sender, pushname)
              rpgDb[sender].ward = true
              saveRpg()
              reply(`🔆 Ward on. Lokasimu kini aman se trap & curse.`)
              break
            }
    }
}, { tags: 'rpg' })

// satu command = naam file
export default oneCommand(cmdWard, 'ward')
