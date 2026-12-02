// cr: Abdul MD
// ───────── class ─────────
// Dipecah se plugins/rpg/karakter.js (dulu digabung ke sath feature lain mein satu file)

import { rpgCmd } from '../../lib/rpg/bridge.js'
import { oneCommand } from '../../lib/engine/plugins.js'

const cmdClass = rpgCmd(["class"], async (A) => {
    const { initRpgUser, sender, pushname, rpgDb, reply, text, saveRpg } = A
    switch (0) {
        default:
            {
              initRpgUser(sender, pushname)
              let user = rpgDb[sender]
              if (user.class) return reply(`🧝‍♂️ Aap ho chuka memilih kelas: *${user.class}*`)
              if (!text) return reply(`Kelas tersedia: *knight*, *mage*, *archer*`)

              let pilihan = ['knight', 'mage', 'archer']
              if (!pilihan.includes(text.toLowerCase())) return reply(`Kelas ghalat hai.`)

              user.class = text.toLowerCase()
              saveRpg()
              reply(`✅ Aap kini seorang *${user.class}*!`)
              break
            }
    }
}, { tags: 'rpg' })

// satu command = naam file
export default oneCommand(cmdClass, 'class')
