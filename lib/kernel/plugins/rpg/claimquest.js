// cr: Abdul MD
// ───────── claimquest ─────────
// Dipasang se menu RPG Haimiya (.claimquest). Memakai rpgDb jo tersambung ke akun user Haimiya
// (coin = paise, bank = bank, exp = exp), jadi datanya sama ke sath tamam feature RPG lain.

import { rpgCmd } from '../../lib/rpg/bridge.js'
import { oneCommand } from '../../lib/engine/plugins.js'
import { questRun } from '../../lib/db/database.js'

const cmd = rpgCmd(["claimquest"], async (A) => {
    return questRun(A)
}, { tags: 'rpg', desc: 'Klaim hadiah quest harian' })

// satu command = naam file
export default oneCommand(cmd, 'claimquest')
