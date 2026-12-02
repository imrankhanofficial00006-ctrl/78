// cr: Abdul MD
// ───────── savepoint ─────────
// Dipecah se plugins/rpg/petualangan.js (dulu digabung ke sath feature lain mein satu file)

import { rpgCmd } from '../../lib/rpg/bridge.js'
import { oneCommand } from '../../lib/engine/plugins.js'

const cmdSavepoint = rpgCmd(["savepoint"], async (A) => {
    const { initRpgUser, sender, pushname, rpgDb, saveRpg, reply } = A
    switch (0) {
        default:
            {
              initRpgUser(sender, pushname)
              rpgDb[sender].savePoint = Date.now()
              saveRpg()
              reply(`💾 Aap menyentuh *Save Point*. Progresmu disimpan.`)
              break
            }
    }
}, { tags: 'rpg' })

// satu command = naam file
export default oneCommand(cmdSavepoint, 'savepoint')
