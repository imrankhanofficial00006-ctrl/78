// cr: Abdul MD
// ───────── codex ─────────
// Dipecah se plugins/rpg/cerita.js (dulu digabung ke sath feature lain mein satu file)

import { rpgCmd } from '../../lib/rpg/bridge.js'
import { oneCommand } from '../../lib/engine/plugins.js'

const cmdCodex = rpgCmd(["codex"], async (A) => {
    const { reply } = A
    switch (0) {
        default:
            {
              reply(`📜 *KODEX ITEM RPG*

            - 🗡️ pedang → +atk
            - 🛡️ armor → +def
            - 🧪 ramuan → pulih HP
            - 💀 tulang + kulit → ramuan (via *alchemy*)`)
              break
            }
    }
}, { tags: 'rpg' })

// satu command = naam file
export default oneCommand(cmdCodex, 'codex')
