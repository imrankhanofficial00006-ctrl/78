// cr: Abdul MD
// ───────── clan-missions ─────────
// data memakai store clan jo SAMA ke sath clancreate/clanjoin/dst (db.data.clans, user.clanId).

import { rpgCmd, clanGameRun } from '../../lib/rpg/bridge.js'
import { oneCommand } from '../../lib/engine/plugins.js'

const cmd = rpgCmd(["clan-missions"], (A) => clanGameRun(A, 'missions'), { tags: 'clan', group: true, desc: 'Misi harian & mingguan clan' })

// satu command = naam file
export default oneCommand(cmd, 'clan-missions')
