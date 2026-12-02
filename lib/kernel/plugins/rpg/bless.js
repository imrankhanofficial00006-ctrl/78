// cr: Abdul MD
// ───────── bless ─────────
// Dipecah se plugins/rpg/tempur.js (dulu digabung ke sath feature lain mein satu file)

import { rpgCmd } from '../../lib/rpg/bridge.js'
import { oneCommand } from '../../lib/engine/plugins.js'

const cmdBless = rpgCmd(["bless"], async (A) => {
    const { reply } = A
    switch (0) {
        default:
            {
              let buff = ['+10 ATK', '+20 DEF', '+15 HP']
              reply(`💠 Aap diberkati din ye!\nEfek: ${buff[Math.floor(Math.random() * buff.length)]}`)
              break
            }
    }
}, { tags: 'rpg' })

// satu command = naam file
export default oneCommand(cmdBless, 'bless')
