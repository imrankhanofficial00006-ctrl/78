// cr: Abdul MD
// ───────── questmap ─────────
// Dipecah se plugins/rpg/cerita.js (dulu digabung ke sath feature lain mein satu file)

import { rpgCmd } from '../../lib/rpg/bridge.js'
import { oneCommand } from '../../lib/engine/plugins.js'

const cmdQuestmap = rpgCmd(["questmap"], async (A) => {
    const { reply } = A
    switch (0) {
        default:
            {
              reply(`🗺️ *PETA QUEST DUNIA RPG*

            1. 🌲 Hutan Gelap — Kalahkan 3 serigala
            2. 🏰 Kastil Retak — Temukan Pedang Warisan
            3. 🌋 Gunung Lava — Bertahan se Boss Api

            Ketik *quest [naam]* ke liye memulai (abhi nahi on sistem interaksinya)`)
              break
            }
    }
}, { tags: 'rpg' })

// satu command = naam file
export default oneCommand(cmdQuestmap, 'questmap')
