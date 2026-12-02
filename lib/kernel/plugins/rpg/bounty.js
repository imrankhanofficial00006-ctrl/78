// cr: Abdul MD
// ───────── bounty ─────────
// Dipecah se plugins/rpg/tempur.js (dulu digabung ke sath feature lain mein satu file)

import { rpgCmd } from '../../lib/rpg/bridge.js'
import { oneCommand } from '../../lib/engine/plugins.js'

const cmdBounty = rpgCmd(["bounty"], async (A) => {
    const { initRpgUser, sender, pushname, text, reply, rpgDb, saveRpg } = A
    switch (0) {
        default:
            {
              initRpgUser(sender, pushname)
              if (!text) return reply('Istemal karein: bounty @user jumlah')
              let [mention, jumlah] = text.split(' ')
              if (!mention || isNaN(jumlah)) return reply('Format ghalat hai. Misaal: bounty @target 1000')
              rpgDb.bounty ||= {}
              rpgDb.bounty[mention] = parseInt(jumlah)
              saveRpg()
              reply(`💰 Aap pasang buronan ${mention} sebesar ${jumlah} coin!`)
              break
            }
    }
}, { tags: 'rpg' })

// satu command = naam file
export default oneCommand(cmdBounty, 'bounty')
