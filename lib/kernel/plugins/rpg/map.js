// cr: Abdul MD
// ───────── map ─────────
// Dipecah se plugins/rpg/petualangan.js (dulu digabung ke sath feature lain mein satu file)

import { rpgCmd } from '../../lib/rpg/bridge.js'
import { oneCommand } from '../../lib/engine/plugins.js'

const cmdMap = rpgCmd(["map"], async (A) => {
    const { reply } = A
    switch (0) {
        default:
            {
              let mapText = `
            🗺️ *DUNIA RPG WHATSAPP*
            • 🌲 Hutan Kabut
            • ⛩️ Desa Hilang
            • 🏰 Kastil Tua
            • 🌋 Gunung Merapi
            Istemal karein: *travel lokasi*
            `
              reply(mapText)
              break
            }
    }
}, { tags: 'rpg' })

// satu command = naam file
export default oneCommand(cmdMap, 'map')
