// cr: Abdul MD
// ───────── fish ─────────
// Dipecah se plugins/rpg/bertahan.js (dulu digabung ke sath feature lain mein satu file)

import { rpgCmd } from '../../lib/rpg/bridge.js'
import { oneCommand } from '../../lib/engine/plugins.js'

const cmdFish = rpgCmd(["fish"], async (A) => {
    const { initRpgUser, sender, pushname, rpgDb, saveRpg, reply } = A
    switch (0) {
        default:
            {
              initRpgUser(sender, pushname)
              let hasil = ['ikan biasa', 'ikan langka', 'ikan emas']
              let tangkapan = hasil[Math.floor(Math.random() * hasil.length)]
              rpgDb[sender].inv.push(tangkapan)
              saveRpg()
              reply(`🎣 Aap memancing aur mendapatkan *${tangkapan}*!`)
              break
            }
    }
}, { tags: 'rpg' })

// satu command = naam file
export default oneCommand(cmdFish, 'fish')
