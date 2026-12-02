// cr: Abdul MD
// ───────── dailybox ─────────
// Dipecah se plugins/rpg/gudang.js (dulu digabung ke sath feature lain mein satu file)

import { rpgCmd } from '../../lib/rpg/bridge.js'
import { oneCommand } from '../../lib/engine/plugins.js'

const cmdDailybox = rpgCmd(["dailybox"], async (A) => {
    const { initRpgUser, sender, pushname, rpgDb, reply, saveRpg } = A
    switch (0) {
        default:
            {
              initRpgUser(sender, pushname)
              let u = rpgDb[sender]
              let now = Date.now()
              if (u.lastBox && now - u.lastBox < 86400000) return reply(`📦 Aap ho chuka ambil din ye.`)

              u.lastBox = now
              let hadiah = ['ramuan', 'kunci', 'fragmen'][Math.floor(Math.random() * 3)]
              u.inv.push(hadiah)
              saveRpg()
              reply(`🎁 Aap mendapat *${hadiah}* se kotak harian!`)
              break
            }
    }
}, { tags: 'rpg' })

// satu command = naam file
export default oneCommand(cmdDailybox, 'dailybox')
