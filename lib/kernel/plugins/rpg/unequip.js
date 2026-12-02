// cr: Abdul MD
// ───────── unequip ─────────
// Dipecah se plugins/rpg/karakter.js (dulu digabung ke sath feature lain mein satu file)

import { rpgCmd } from '../../lib/rpg/bridge.js'
import { oneCommand } from '../../lib/engine/plugins.js'

const cmdUnequip = rpgCmd(["unequip"], async (A) => {
    const { initRpgUser, sender, pushname, rpgDb, reply, saveRpg } = A
    switch (0) {
        default:
            {
              initRpgUser(sender, pushname)
              let user = rpgDb[sender]
              let removed = []

              if (user.weapon) {
                user.inv.push(user.weapon)
                removed.push(`🗡️ ${user.weapon}`)
                user.weapon = ''
              }
              if (user.armor) {
                user.inv.push(user.armor)
                removed.push(`🛡️ ${user.armor}`)
                user.armor = ''
              }

              if (!removed.length) {
                reply(`Aap nahi ho raha memakai senjata ya armor.`)
                break
              }

              saveRpg()
              reply(`🔧 Aap melepas:\n${removed.join('\n')}`)
              break
            }
    }
}, { tags: 'rpg' })

// satu command = naam file
export default oneCommand(cmdUnequip, 'unequip')
