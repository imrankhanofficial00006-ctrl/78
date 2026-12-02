// cr: Abdul MD
// ───────── clan-leave ─────────
// data memakai store clan jo SAMA ke sath clancreate/clanjoin/dst (db.data.clans, user.clanId).

import { rpgCmd, clanGameRun } from '../../lib/rpg/bridge.js'
import { oneCommand } from '../../lib/engine/plugins.js'

const cmd = rpgCmd(["clan-leave"], (A) => clanGameRun(A, 'leave'), { tags: 'clan', group: true, desc: 'Bahir niklein se clan' })

// satu command = naam file
export default oneCommand(cmd, 'clan-leave')
