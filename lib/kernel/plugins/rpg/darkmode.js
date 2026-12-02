// cr: Abdul MD
// ───────── darkmode ─────────
// Dipecah se plugins/rpg/petualangan.js (dulu digabung ke sath feature lain mein satu file)

import { rpgCmd } from '../../lib/rpg/bridge.js'
import { oneCommand } from '../../lib/engine/plugins.js'

const cmdDarkmode = rpgCmd(["darkmode"], async (A) => {
    const { initRpgUser, sender, pushname, rpgDb, saveRpg, reply } = A
    switch (0) {
        default:
            {
              initRpgUser(sender, pushname)
              let user = rpgDb[sender]
              user.mode = 'dark'
              saveRpg()
              reply(`🌑 Aap memasuki *DARK MODE RPG*... efek negatif meningkat di malam din.`)
              break
            }
    }
}, { tags: 'rpg' })

// satu command = naam file
export default oneCommand(cmdDarkmode, 'darkmode')
