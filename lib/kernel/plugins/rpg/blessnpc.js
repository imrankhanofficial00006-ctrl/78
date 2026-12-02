// cr: Abdul MD
// ───────── blessnpc ─────────
// Dipecah se plugins/rpg/tempur.js (dulu digabung ke sath feature lain mein satu file)

import { rpgCmd } from '../../lib/rpg/bridge.js'
import { oneCommand } from '../../lib/engine/plugins.js'

const cmdBlessnpc = rpgCmd(["blessnpc"], async (A) => {
    const { initRpgUser, sender, pushname, reply } = A
    switch (0) {
        default:
            {
              initRpgUser(sender, pushname)
              let bonus = ['+10 HP', '+5 DEF', '+100 EXP']
              let buff = bonus[Math.floor(Math.random() * bonus.length)]
              reply(`✨ NPC memberkati aap!\nEfek: ${buff}`)
              break
            }
    }
}, { tags: 'rpg' })

// satu command = naam file
export default oneCommand(cmdBlessnpc, 'blessnpc')
