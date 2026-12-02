// cr: Abdul MD
// ───────── stash ─────────
// Dipecah se plugins/rpg/gudang.js (dulu digabung ke sath feature lain mein satu file)

import { rpgCmd } from '../../lib/rpg/bridge.js'
import { oneCommand } from '../../lib/engine/plugins.js'

const cmdStash = rpgCmd(["stash"], async (A) => {
    const { initRpgUser, sender, pushname, rpgDb, text, reply, saveRpg } = A
    switch (0) {
        default:
            {
              initRpgUser(sender, pushname)
              let user = rpgDb[sender]
              user.storage ||= []

              if (!text) {
                let list = user.storage.length ? user.storage.map(i => `- ${i}`).join('\n') : '📭 Kosong'
                reply(`📦 *STORAGE*\n${list}\n\nKetik *stash itemmu* ke liye mengambil.`)
                break
              }

              let idx = user.storage.indexOf(text)
              if (idx === -1) {
                reply(`Item *${text}* nahi maujood hai di storage.`)
                break
              }

              user.storage.splice(idx, 1)
              user.inv.push(text)
              saveRpg()

              reply(`📤 Aap mengambil *${text}* se storage.`)
              break
            }
    }
}, { tags: 'rpg' })

// satu command = naam file
export default oneCommand(cmdStash, 'stash')
