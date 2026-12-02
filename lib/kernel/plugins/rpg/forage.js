// cr: Abdul MD
// ───────── forage ─────────
// Dipecah se plugins/rpg/bertahan.js (dulu digabung ke sath feature lain mein satu file)

import { rpgCmd } from '../../lib/rpg/bridge.js'
import { oneCommand } from '../../lib/engine/plugins.js'

const cmdForage = rpgCmd(["forage"], async (A) => {
    const { initRpgUser, sender, pushname, rpgDb, saveRpg, reply } = A
    switch (0) {
        default:
            {
              initRpgUser(sender, pushname)
              let tanaman = ['herba', 'akar ajaib', 'jamur emas']
              let item = tanaman[Math.floor(Math.random() * tanaman.length)]
              rpgDb[sender].inv.push(item)
              saveRpg()
              reply(`🌿 Aap menemukan *${item}*!`)
              break
            }
    }
}, { tags: 'rpg' })

// satu command = naam file
export default oneCommand(cmdForage, 'forage')
