// cr: Abdul MD
// ───────── cookbook ─────────
// Dipecah se plugins/rpg/bertahan.js (dulu digabung ke sath feature lain mein satu file)

import { rpgCmd } from '../../lib/rpg/bridge.js'
import { oneCommand } from '../../lib/engine/plugins.js'

const cmdCookbook = rpgCmd(["cookbook"], async (A) => {
    const { reply } = A
    switch (0) {
        default:
            {
              reply(`📖 *Resep Masakan:*\n- supikan = ikan (nateeja .fish) + air (gratis)\n- nasiherba = nasi (gandum nateeja .farm) + herba (nateeja .forage)\n\nMasak ke sath: *.cook <naam resep>*`)
              break
            }
    }
}, { tags: 'rpg' })

// satu command = naam file
export default oneCommand(cmdCookbook, 'cookbook')
