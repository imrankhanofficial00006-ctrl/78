// cr: Abdul MD
// ───────── riddle ─────────
// Dipecah se plugins/rpg/cerita.js (dulu digabung ke sath feature lain mein satu file)

import { rpgCmd } from '../../lib/rpg/bridge.js'
import { oneCommand } from '../../lib/engine/plugins.js'

const cmdRiddle = rpgCmd(["riddle"], async (A) => {
    const { reply } = A
    switch (0) {
        default:
            {
              let soal = `❓ Main punya kaki tapi tak sakta hai jalan. Siapa main?`
              reply(soal)
              break
            }
    }
}, { tags: 'rpg' })

// satu command = naam file
export default oneCommand(cmdRiddle, 'riddle')
