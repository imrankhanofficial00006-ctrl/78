// cr: Abdul MD
// ───────── clan-delete ─────────
// data memakai store clan jo SAMA ke sath clancreate/clanjoin/dst (db.data.clans, user.clanId).

import { rpgCmd, clanGameRun } from '../../lib/rpg/bridge.js'
import { oneCommand } from '../../lib/engine/plugins.js'

const cmd = rpgCmd(["clan-delete"], (A) => clanGameRun(A, 'delete'), { tags: 'clan', group: true, desc: 'Delete karein clan milikmu (ketua)' })

// satu command = naam file
export default oneCommand(cmd, 'clan-delete')
