// cr: Abdul MD
// ───────── build ─────────
// Dipecah se plugins/rpg/karakter.js (dulu digabung ke sath feature lain mein satu file)

import { rpgCmd } from '../../lib/rpg/bridge.js'
import { oneCommand } from '../../lib/engine/plugins.js'

const cmdBuild = rpgCmd(["build"], async (A) => {
    const { initRpgUser, sender, pushname, rpgDb, reply, saveRpg } = A
    switch (0) {
        default:
            {
              initRpgUser(sender, pushname)
              let user = rpgDb[sender]
              if (user.build) return reply(`🏠 Aap ho chuka punya markas: *${user.build}*`)

              user.coin -= 500
              user.build = 'markas kayu'
              saveRpg()
              reply(`🧱 Aap membangun *markas kayu*. (+rest, +safezone)`)
              break
            }
    }
}, { tags: 'rpg' })

// satu command = naam file
export default oneCommand(cmdBuild, 'build')
