// cr: Abdul MD
// ───────── recycle ─────────
// Dipecah se plugins/rpg/gudang.js (dulu digabung ke sath feature lain mein satu file)

import { rpgCmd } from '../../lib/rpg/bridge.js'
import { oneCommand } from '../../lib/engine/plugins.js'

const cmdRecycle = rpgCmd(["recycle"], async (A) => {
    const { initRpgUser, sender, pushname, text, rpgDb, reply, saveRpg } = A
    switch (0) {
        default:
            {
              initRpgUser(sender, pushname)
              if (!text || !rpgDb[sender].inv.includes(text)) return reply(`Item *${text}* nahi maujood hai.`)
              rpgDb[sender].inv = rpgDb[sender].inv.filter(i => i !== text)
              rpgDb[sender].inv.push('fragmen')
              saveRpg()
              reply(`♻️ Item *${text}* dihancurkan jadi *fragmen*!`)
              break
            }
    }
}, { tags: 'rpg' })

// satu command = naam file
export default oneCommand(cmdRecycle, 'recycle')
