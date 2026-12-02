// cr: Abdul MD
// ───────── medal ─────────
// Dipecah se plugins/rpg/karakter.js (dulu digabung ke sath feature lain mein satu file)

import { rpgCmd } from '../../lib/rpg/bridge.js'
import { oneCommand } from '../../lib/engine/plugins.js'

const cmdMedal = rpgCmd(["medal"], async (A) => {
    const { initRpgUser, sender, pushname, rpgDb, reply } = A
    switch (0) {
        default:
            {
              initRpgUser(sender, pushname)
              let user = rpgDb[sender]
              user.medal ||= []

              if (!user.medal.length) return reply(`🎖️ Aap abhi nahi punya medali.`)

              reply(`🎖️ *MEDALI-MU:*\n${user.medal.map(m => `🏅 ${m}`).join('\n')}`)
              break
            }
    }
}, { tags: 'rpg' })

// satu command = naam file
export default oneCommand(cmdMedal, 'medal')
