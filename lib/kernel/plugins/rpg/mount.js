// cr: Abdul MD
// ───────── mount ─────────
// Dipecah se plugins/rpg/bertahan.js (dulu digabung ke sath feature lain mein satu file)

import { rpgCmd } from '../../lib/rpg/bridge.js'
import { oneCommand } from '../../lib/engine/plugins.js'

const cmdMount = rpgCmd(["mount"], async (A) => {
    const { initRpgUser, sender, pushname, rpgDb, saveRpg, reply } = A
    switch (0) {
        default:
            {
              initRpgUser(sender, pushname)
              rpgDb[sender].mount = 'kuda'
              saveRpg()
              reply(`🐎 Aap naik *kuda* aur sakta hai menjelajah zyada tez!`)
              break
            }
    }
}, { tags: 'rpg' })

// satu command = naam file
export default oneCommand(cmdMount, 'mount')
