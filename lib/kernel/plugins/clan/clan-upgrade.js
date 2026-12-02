// cr: Abdul MD
// ───────── clan-upgrade ─────────
// data memakai store clan jo SAMA ke sath clancreate/clanjoin/dst (db.data.clans, user.clanId).

import { rpgCmd, clanGameRun } from '../../lib/rpg/bridge.js'
import { oneCommand } from '../../lib/engine/plugins.js'

const cmd = rpgCmd(["clan-upgrade"], (A) => clanGameRun(A, 'upgrade'), { tags: 'clan', group: true, desc: 'Upgrade level clan (ketua, bayar paise)' })

// satu command = naam file
export default oneCommand(cmd, 'clan-upgrade')
