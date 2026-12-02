// cr: Abdul MD
// ───────── loot ─────────
// Dipecah se plugins/rpg/gudang.js (dulu digabung ke sath feature lain mein satu file)

import { rpgCmd } from '../../lib/rpg/bridge.js'
import { oneCommand } from '../../lib/engine/plugins.js'

const cmdLoot = rpgCmd(["loot"], async (A) => {
    const { initRpgUser, sender, pushname, m, reply, rpgDb, saveRpg } = A
    switch (0) {
        default:
            {
              initRpgUser(sender, pushname)
              if (!m.quoted) return reply(`reply ke paigham musuh jo mati.`)
              let target = m.quoted.sender
              initRpgUser(target)

              let musuh = rpgDb[target]
              if (musuh.hp > 0) return reply(`🎯 Target abhi bhi hidup.`)

              if (musuh.inv.length === 0) return reply(`📭 Nahi maujood hai barang ke liye di-loot.`)

              let ambil = musuh.inv.splice(0, 1)[0]
              rpgDb[sender].inv.push(ambil)
              saveRpg()
              reply(`💰 Aap kamyab mengambil *${ambil}* se musuh.`)
              break
            }
    }
}, { tags: 'rpg' })

// satu command = naam file
export default oneCommand(cmdLoot, 'loot')
