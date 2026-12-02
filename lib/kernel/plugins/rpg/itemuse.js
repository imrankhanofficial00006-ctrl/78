// cr: Abdul MD
// ───────── itemuse ─────────
// Dipecah se plugins/rpg/gudang.js (dulu digabung ke sath feature lain mein satu file)

import { rpgCmd } from '../../lib/rpg/bridge.js'
import { oneCommand } from '../../lib/engine/plugins.js'

const cmdItemuse = rpgCmd(["itemuse"], async (A) => {
    const { initRpgUser, sender, pushname, text, reply, rpgDb, saveRpg } = A
    switch (0) {
        default:
            {
              initRpgUser(sender, pushname)
              if (!text) return reply(`Istemal karein: *itemuse ramuan*`)

              let user = rpgDb[sender]
              let i = user.inv.indexOf(text)
              if (i === -1) return reply(`Item nahi mila.`)

              if (text === 'ramuan') {
                user.hp = Math.min(user.hp + 50, 100)
                user.inv.splice(i, 1)
                saveRpg()
                reply(`🧪 Aap meminum ramuan. HP-mu pulih jadi ${user.hp}`)
                break
              }

              reply(`Item *${text}* nahi sakta hai istemal hota hai.`)
              break
            }
    }
}, { tags: 'rpg' })

// satu command = naam file
export default oneCommand(cmdItemuse, 'itemuse')
