// cr: Abdul MD
// ───────── spy ─────────
// Dipecah se plugins/rpg/tempur.js (dulu digabung ke sath feature lain mein satu file)

import { rpgCmd } from '../../lib/rpg/bridge.js'
import { oneCommand } from '../../lib/engine/plugins.js'

const cmdSpy = rpgCmd(["spy"], async (A) => {
    const { m, reply, initRpgUser, rpgDb } = A
    switch (0) {
        default:
            {
              if (!m.quoted) return reply('reply target jo chahte hain diintai.')
              let target = m.quoted.sender
              initRpgUser(target)
              let lokasi = rpgDb[target].location || 'tidak diketahui'
              reply(`🕵️ Target berada di: *${lokasi}*`)
              break
            }
    }
}, { tags: 'rpg' })

// satu command = naam file
export default oneCommand(cmdSpy, 'spy')
