// cr: Abdul MD
// ───────── clan-tournament ─────────
// data memakai store clan jo SAMA ke sath clancreate/clanjoin/dst (db.data.clans, user.clanId).

import { rpgCmd, clanGameRun } from '../../lib/rpg/bridge.js'
import { oneCommand } from '../../lib/engine/plugins.js'

const cmd = rpgCmd(["clan-tournament"], (A) => clanGameRun(A, 'tournament'), { tags: 'clan', group: true, desc: 'Turnamen clan: create | join | start | status' })

// satu command = naam file
export default oneCommand(cmd, 'clan-tournament')
