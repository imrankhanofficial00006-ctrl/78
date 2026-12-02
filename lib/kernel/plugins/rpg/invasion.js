// cr: Abdul MD
// ───────── invasion ─────────
// Dipecah se plugins/rpg/tempur.js (dulu digabung ke sath feature lain mein satu file)

import { rpgCmd } from '../../lib/rpg/bridge.js'
import { oneCommand } from '../../lib/engine/plugins.js'

const cmdInvasion = rpgCmd(["invasion"], async (A) => {
    const { reply } = A
    switch (0) {
        default:
            {
              reply(`⚔️ Aap memulai invasi ke wilayah musuh! Istemal karein *duel* ke liye menyerang target.`)
              break
            }
    }
}, { tags: 'rpg' })

// satu command = naam file
export default oneCommand(cmdInvasion, 'invasion')
