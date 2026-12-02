// cr: Abdul MD
// ───────── combo ─────────
// Dipecah se plugins/rpg/tempur.js (dulu digabung ke sath feature lain mein satu file)

import { rpgCmd } from '../../lib/rpg/bridge.js'
import { oneCommand } from '../../lib/engine/plugins.js'

const cmdCombo = rpgCmd(["combo"], async (A) => {
    const { initRpgUser, sender, pushname, rpgDb, reply } = A
    switch (0) {
        default:
            {
              initRpgUser(sender, pushname)
              let u = rpgDb[sender]
              let comboDmg = u.class === 'knight' ? 100 : u.class === 'mage' ? 90 : 80
              reply(`🗡️ Aap istemal karein COMBO! DMG: ${comboDmg}`)
              break
            }
    }
}, { tags: 'rpg' })

// satu command = naam file
export default oneCommand(cmdCombo, 'combo')
