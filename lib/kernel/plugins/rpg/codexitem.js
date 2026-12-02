// cr: Abdul MD
// ───────── codexitem ─────────
// Dipecah se plugins/rpg/cerita.js (dulu digabung ke sath feature lain mein satu file)

import { rpgCmd } from '../../lib/rpg/bridge.js'
import { oneCommand } from '../../lib/engine/plugins.js'

const cmdCodexitem = rpgCmd(["codexitem"], async (A) => {
    const { reply } = A
    switch (0) {
        default:
            {
              reply(`📚 *KODEX ITEM:*\n- Ramuan: +50 HP\n- Key: Kholein peti\n- Tulang: Bahan alchemy`)
              break
            }
    }
}, { tags: 'rpg' })

// satu command = naam file
export default oneCommand(cmdCodexitem, 'codexitem')
