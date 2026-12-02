// cr: Abdul MD
// ───────── prestige ─────────
// Dipecah se plugins/rpg/karakter.js (dulu digabung ke sath feature lain mein satu file)

import { rpgCmd } from '../../lib/rpg/bridge.js'
import { oneCommand } from '../../lib/engine/plugins.js'

const cmdPrestige = rpgCmd(["prestige"], async (A) => {
    const { initRpgUser, sender, pushname, rpgDb, reply, saveRpg } = A
    switch (0) {
        default:
            {
              initRpgUser(sender, pushname)
              let user = rpgDb[sender]
              if (user.level < 50) return reply(`📈 Minimal level 50 ke liye prestige.`)

              user.level = 1
              user.exp = 0
              user.coin += 1000
              user.statBoost = (user.statBoost || 0) + 1
              saveRpg()
              reply(`🏅 Aap melakukan *Prestige*! Stat boost permanen +1.`)
              break
            }
    }
}, { tags: 'rpg' })

// satu command = naam file
export default oneCommand(cmdPrestige, 'prestige')
