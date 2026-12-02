// cr: Abdul MD
// ───────── kingdom ─────────
// Dipecah se plugins/rpg/petualangan.js (dulu digabung ke sath feature lain mein satu file)

import { rpgCmd } from '../../lib/rpg/bridge.js'
import { oneCommand } from '../../lib/engine/plugins.js'

const cmdKingdom = rpgCmd(["kingdom"], async (A) => {
    const { initRpgUser, sender, pushname, rpgDb, reply, text, saveRpg } = A
    switch (0) {
        default:
            {
              initRpgUser(sender, pushname)
              let user = rpgDb[sender]
              if (user.kingdom) return reply(`👑 Kerajaanmu: *${user.kingdom}*`)

              if (!text) return reply(`Ketik: *kingdom nama_kerajaanmu*`)
              user.kingdom = text
              saveRpg()
              reply(`🏯 Aap mendirikan kerajaan *${text}*!`)
              break
            }
    }
}, { tags: 'rpg' })

// satu command = naam file
export default oneCommand(cmdKingdom, 'kingdom')
