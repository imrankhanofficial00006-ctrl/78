// cr: Abdul MD
// ───────── travel ─────────
// Dipecah se plugins/rpg/petualangan.js (dulu digabung ke sath feature lain mein satu file)

import { rpgCmd } from '../../lib/rpg/bridge.js'
import { oneCommand } from '../../lib/engine/plugins.js'

const cmdTravel = rpgCmd(["travel"], async (A) => {
    const { initRpgUser, sender, pushname, text, reply, rpgDb, saveRpg } = A
    switch (0) {
        default:
            {
              initRpgUser(sender, pushname)
              const lokasi = ['hutan', 'desa', 'gunung', 'kuil']
              if (!text || !lokasi.includes(text.toLowerCase())) {
                return reply(`🌍 Lokasi tersedia: ${lokasi.join(', ')}`)
              }
              rpgDb[sender].location = text.toLowerCase()
              saveRpg()
              reply(`🧭 Aap berpindah ke *${text}*.`)
              break
            }
    }
}, { tags: 'rpg' })

// satu command = naam file
export default oneCommand(cmdTravel, 'travel')
