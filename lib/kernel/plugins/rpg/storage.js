// cr: Abdul MD
// ───────── storage ─────────
// Dipecah se plugins/rpg/gudang.js (dulu digabung ke sath feature lain mein satu file)

import { rpgCmd } from '../../lib/rpg/bridge.js'
import { oneCommand } from '../../lib/engine/plugins.js'

const cmdStorage = rpgCmd(["storage"], async (A) => {
    const { initRpgUser, sender, pushname, rpgDb, text, reply, saveRpg } = A
    switch (0) {
        default:
            {
              initRpgUser(sender, pushname)
              let user = rpgDb[sender]
              user.storage ||= []

              if (!text) {
                reply(`Ketik naam item jo chahte hain disimpan. Misaal: *storage ramuan*`)
                break
              }

              let idx = user.inv.indexOf(text)
              if (idx === -1) {
                reply(`Item *${text}* nahi maujood hai di inventory.`)
                break
              }

              user.inv.splice(idx, 1)
              user.storage.push(text)
              saveRpg()

              reply(`📦 Aap menyimpan *${text}* ke mein gudang.`)
              break
            }
    }
}, { tags: 'rpg' })

// satu command = naam file
export default oneCommand(cmdStorage, 'storage')
