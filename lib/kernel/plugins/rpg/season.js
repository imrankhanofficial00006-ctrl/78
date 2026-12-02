// cr: Abdul MD
// ───────── season ─────────
// Dipecah se plugins/rpg/petualangan.js (dulu digabung ke sath feature lain mein satu file)

import { rpgCmd } from '../../lib/rpg/bridge.js'
import { oneCommand } from '../../lib/engine/plugins.js'

const cmdSeason = rpgCmd(["season"], async (A) => {
    const { reply } = A
    switch (0) {
        default:
            {
              const musim = ['semi', 'panas', 'gugur', 'salju']
              const active = musim[Math.floor(Math.random() * musim.length)]
              global.rpgSeason = active
              reply(`📆 Musim waqt ye hai *${active.toUpperCase()}*.`)
              break
            }
    }
}, { tags: 'rpg' })

// satu command = naam file
export default oneCommand(cmdSeason, 'season')
