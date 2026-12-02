// cr: Abdul MD
// ───────── dragonraid ─────────
// Dipecah se plugins/rpg/tempur.js (dulu digabung ke sath feature lain mein satu file)

import { rpgCmd } from '../../lib/rpg/bridge.js'
import { oneCommand } from '../../lib/engine/plugins.js'

const cmdDragonraid = rpgCmd(["dragonraid"], async (A) => {
    const { rpgDb, saveRpg, reply } = A
    switch (0) {
        default:
            {
              global.dragonHp = global.dragonHp || 3000
              let dmg = 150 + Math.floor(Math.random() * 100)
              global.dragonHp -= dmg

              if (global.dragonHp <= 0) {
                global.dragonHp = 0
                for (let id in rpgDb) rpgDb[id].exp += 2000
                saveRpg()
                reply(`🐉 RAID Kamyab! Sab player +2000 EXP!`)
              } else {
                reply(`🐉 Aap serang naga! DMG: ${dmg}, Sisa HP: ${global.dragonHp}`)
              }
              break
            }
    }
}, { tags: 'rpg' })

// satu command = naam file
export default oneCommand(cmdDragonraid, 'dragonraid')
