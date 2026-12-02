// cr: Abdul MD
// ───────── spirit ─────────
// Dipecah se plugins/rpg/karakter.js (dulu digabung ke sath feature lain mein satu file)

import { rpgCmd } from '../../lib/rpg/bridge.js'
import { oneCommand } from '../../lib/engine/plugins.js'

const cmdSpirit = rpgCmd(["spirit"], async (A) => {
    const { reply } = A
    switch (0) {
        default:
            {
              reply(`🪶 Aap memanggil roh petarung! Mein 1 ghanta ke depan, DMG +20.`)
              break
            }
    }
}, { tags: 'rpg' })

// satu command = naam file
export default oneCommand(cmdSpirit, 'spirit')
