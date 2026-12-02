// cr: Abdul MD
// ───────── element ─────────
// Dipecah se plugins/rpg/karakter.js (dulu digabung ke sath feature lain mein satu file)

import { rpgCmd } from '../../lib/rpg/bridge.js'
import { oneCommand } from '../../lib/engine/plugins.js'

const cmdElement = rpgCmd(["element"], async (A) => {
    const { initRpgUser, sender, pushname, rpgDb, reply, text, saveRpg } = A
    switch (0) {
        default:
            {
              initRpgUser(sender, pushname)
              let user = rpgDb[sender]

              if (user.element) {
                reply(`🔮 Elemenmu ho chuka dipilih: *${user.element}*`)
                break
              }

              const pilihan = ['api', 'air', 'tanah', 'angin']
              if (!text || !pilihan.includes(text.toLowerCase())) {
                reply(`Chunein elemen: *api*, *air*, *tanah*, *angin*\nMisaal: *element api*`)
                break
              }

              user.element = text.toLowerCase()
              saveRpg()
              reply(`✅ Elemenmu kini: *${user.element}*`)
              break
            }
    }
}, { tags: 'rpg' })

// satu command = naam file
export default oneCommand(cmdElement, 'element')
