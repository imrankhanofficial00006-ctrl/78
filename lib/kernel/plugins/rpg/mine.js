// cr: Abdul MD
// ───────── mine ─────────
// Dipecah se plugins/rpg/bertahan.js (dulu digabung ke sath feature lain mein satu file)

import { rpgCmd } from '../../lib/rpg/bridge.js'
import { oneCommand } from '../../lib/engine/plugins.js'

const cmdMine = rpgCmd(["mine"], async (A) => {
    const { initRpgUser, sender, pushname, rpgDb, saveRpg, reply } = A
    switch (0) {
        default:
            {
              initRpgUser(sender, pushname)
              let item = Math.random() < 0.5 ? 'batu' : 'emas'
              rpgDb[sender].inv.push(item)
              saveRpg()
              reply(`⛏️ Aap menambang aur mendapatkan *${item}*!`)
              break
            }
    }
}, { tags: 'rpg' })

// satu command = naam file
export default oneCommand(cmdMine, 'mine')
