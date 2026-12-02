// cr: Abdul MD
// ───────── whereami ─────────
// Dipecah se plugins/rpg/petualangan.js (dulu digabung ke sath feature lain mein satu file)

import { rpgCmd } from '../../lib/rpg/bridge.js'
import { oneCommand } from '../../lib/engine/plugins.js'

const cmdWhereami = rpgCmd(["whereami"], async (A) => {
    const { initRpgUser, sender, pushname, rpgDb, reply } = A
    switch (0) {
        default:
            {
              initRpgUser(sender, pushname)
              let loc = rpgDb[sender].location || 'tidak diketahui'
              reply(`📍 Aap berada di: *${loc}*`)
              break
            }
    }
}, { tags: 'rpg' })

// satu command = naam file
export default oneCommand(cmdWhereami, 'whereami')
