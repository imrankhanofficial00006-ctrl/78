// cr: Abdul MD
// ───────── zombieevent ─────────
// Dipecah se plugins/rpg/tempur.js (dulu digabung ke sath feature lain mein satu file)

import { rpgCmd } from '../../lib/rpg/bridge.js'
import { oneCommand } from '../../lib/engine/plugins.js'

const cmdZombieevent = rpgCmd(["zombieevent"], async (A) => {
    const { rpgDb, saveRpg, reply } = A
    switch (0) {
        default:
            {
              for (let id in rpgDb) {
                rpgDb[id].hp = Math.max(1, rpgDb[id].hp - 20)
              }
              saveRpg()
              reply(`🧟 Wabah zombie! Sab pemain kehilangan 20 HP!`)
              break
            }
    }
}, { tags: 'rpg' })

// satu command = naam file
export default oneCommand(cmdZombieevent, 'zombieevent')
