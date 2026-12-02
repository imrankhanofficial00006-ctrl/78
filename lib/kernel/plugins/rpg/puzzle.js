// cr: Abdul MD
// ───────── puzzle ─────────
// Dipecah se plugins/rpg/cerita.js (dulu digabung ke sath feature lain mein satu file)

import { rpgCmd } from '../../lib/rpg/bridge.js'
import { oneCommand } from '../../lib/engine/plugins.js'

const cmdPuzzle = rpgCmd(["puzzle"], async (A) => {
    const { reply } = A
    switch (0) {
        default:
            {
              const teka = `❓ *TEKA-TEKI RPG*
            Main punya wajah tapi tak sakta hai melihat.
            Main punya tangan tapi tak sakta hai meraih.
            Siapakah main?`

              reply(teka)
              break
            }
    }
}, { tags: 'rpg' })

// satu command = naam file
export default oneCommand(cmdPuzzle, 'puzzle')
