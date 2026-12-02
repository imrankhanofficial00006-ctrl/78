// cr: Abdul MD
// ───────── revive ─────────
// Dipecah se plugins/rpg/petualangan.js (dulu digabung ke sath feature lain mein satu file)

import { rpgCmd } from '../../lib/rpg/bridge.js'
import { oneCommand } from '../../lib/engine/plugins.js'

const cmdRevive = rpgCmd(["revive"], async (A) => {
    const { initRpgUser, sender, pushname, rpgDb, reply, saveRpg } = A
    switch (0) {
        default:
            {
              initRpgUser(sender, pushname)
              let user = rpgDb[sender]
              if (user.hp > 0) return reply(`❤️ Aap abhi bhi hidup.`)

              if (user.coin < 200) return reply(`💰 Butuh 200 koin ke liye hidup wapis.`)

              user.coin -= 200
              user.hp = 100
              saveRpg()
              reply(`💉 Aap bangkit wapis ke sath 100 HP.`)
              break
            }
    }
}, { tags: 'rpg' })

// satu command = naam file
export default oneCommand(cmdRevive, 'revive')
