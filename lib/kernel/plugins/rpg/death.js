// cr: Abdul MD
// ───────── death ─────────
// Dipecah se plugins/rpg/petualangan.js (dulu digabung ke sath feature lain mein satu file)

import { rpgCmd } from '../../lib/rpg/bridge.js'
import { oneCommand } from '../../lib/engine/plugins.js'

const cmdDeath = rpgCmd(["death"], async (A) => {
    const { initRpgUser, sender, pushname, rpgDb, reply, saveRpg } = A
    switch (0) {
        default:
            {
              initRpgUser(sender, pushname)
              let user = rpgDb[sender]
              if (user.hp && user.hp <= 0) {
                reply(`☠️ Aap ho chuka mati! Istemal karein *revive* ke liye bangkit.`)
                break
              }

              user.hp = 0
              user.coin = Math.floor(user.coin * 0.5)
              reply(`☠️ Aap tewas...\nKoinmu berkurang jadi ${user.coin}. Istemal karein *revive* ke liye hidup wapis.`)
              saveRpg()
              break
            }
    }
}, { tags: 'rpg' })

// satu command = naam file
export default oneCommand(cmdDeath, 'death')
