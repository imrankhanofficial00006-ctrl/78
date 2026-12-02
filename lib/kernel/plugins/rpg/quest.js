// cr: Abdul MD
// ───────── quest ─────────
// Dipasang se menu RPG Haimiya (.quest). Memakai rpgDb jo tersambung ke akun user Haimiya
// (coin = paise, bank = bank, exp = exp), jadi datanya sama ke sath tamam feature RPG lain.

import { rpgCmd } from '../../lib/rpg/bridge.js'
import { oneCommand } from '../../lib/engine/plugins.js'
import { questRun } from '../../lib/db/database.js'

const cmd = rpgCmd(["quest"], async (A) => {
    return questRun(A)
}, { tags: 'rpg', desc: 'Misi harian (kumpulkan item)' })

// satu command = naam file
export default oneCommand(cmd, 'quest')
