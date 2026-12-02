// cr: Abdul MD
// ───────── jobchange ─────────
// Dipecah se plugins/rpg/karakter.js (dulu digabung ke sath feature lain mein satu file)

import { rpgCmd } from '../../lib/rpg/bridge.js'
import { oneCommand } from '../../lib/engine/plugins.js'

const cmdJobchange = rpgCmd(["jobchange"], async (A) => {
    const { initRpgUser, sender, pushname, rpgDb, reply, saveRpg } = A
    switch (0) {
        default:
            {
              initRpgUser(sender, pushname)
              if (rpgDb[sender].level < 10) return reply(`🔒 Butuh level 10 ke liye badlein class.`)
              rpgDb[sender].class = null
              saveRpg()
              reply(`🧠 Aap sakta hai memilih class naya ke sath command *class [naam]*`)
              break
            }
    }
}, { tags: 'rpg' })

// satu command = naam file
export default oneCommand(cmdJobchange, 'jobchange')
