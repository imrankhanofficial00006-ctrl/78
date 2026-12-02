// cr: Abdul MD
// ───────── huntboss ─────────
// Dipecah se plugins/rpg/tempur.js (dulu digabung ke sath feature lain mein satu file)

import { rpgCmd } from '../../lib/rpg/bridge.js'
import { oneCommand } from '../../lib/engine/plugins.js'

const cmdHuntboss = rpgCmd(["huntboss"], async (A) => {
    const { initRpgUser, sender, pushname, reply, rpgDb, saveRpg } = A
    switch (0) {
        default:
            {
              initRpgUser(sender, pushname)
              let dmg = Math.floor(Math.random() * 80) + 70
              global.bossHuntHp = global.bossHuntHp || 1000
              global.bossHuntHp -= dmg

              if (global.bossHuntHp <= 0) {
                global.bossHuntHp = 0
                reply(`🏆 Boss dikalahkan! Sab pemburu +1000 EXP`)
                for (let id in rpgDb) rpgDb[id].exp += 1000
                saveRpg()
              } else {
                reply(`🎯 Aap serang boss, DMG: ${dmg}. Sisa HP: ${global.bossHuntHp}`)
              }
              break
            }
    }
}, { tags: 'rpg' })

// satu command = naam file
export default oneCommand(cmdHuntboss, 'huntboss')
