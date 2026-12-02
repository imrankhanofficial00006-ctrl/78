// cr: Abdul MD
// ───────── mutate ─────────
// Dipecah se plugins/rpg/karakter.js (dulu digabung ke sath feature lain mein satu file)

import { rpgCmd } from '../../lib/rpg/bridge.js'
import { oneCommand } from '../../lib/engine/plugins.js'

const cmdMutate = rpgCmd(["mutate"], async (A) => {
    const { initRpgUser, sender, pushname, rpgDb, saveRpg, reply } = A
    switch (0) {
        default:
            {
              initRpgUser(sender, pushname)
              let skill = ['firewave', 'windblast', 'darkspike']
              let acak = skill[Math.floor(Math.random() * skill.length)]
              rpgDb[sender].skill = acak
              saveRpg()
              reply(`🧬 Skillmu berubah menjadi *${acak}*`)
              break
            }
    }
}, { tags: 'rpg' })

// satu command = naam file
export default oneCommand(cmdMutate, 'mutate')
