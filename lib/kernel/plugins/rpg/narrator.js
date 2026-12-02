// cr: Abdul MD
// ───────── narrator ─────────
// Dipecah se plugins/rpg/cerita.js (dulu digabung ke sath feature lain mein satu file)

import { rpgCmd } from '../../lib/rpg/bridge.js'
import { oneCommand } from '../../lib/engine/plugins.js'

const cmdNarrator = rpgCmd(["narrator"], async (A) => {
    const { reply } = A
    switch (0) {
        default:
            {
              let teks = `🎙️ *Narator Berbisik...*\n\n“Langkahmu naya saja dimulai. Dunia menantimu.”\n\nGunakan *storyquest* ke liye menjelajah kisahmu.`
              return reply(teks)
            }
    }
}, { tags: 'rpg' })

// satu command = naam file
export default oneCommand(cmdNarrator, 'narrator')
