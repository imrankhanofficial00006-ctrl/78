// cr: Abdul MD
// ───────── catur ─────────
// data tersimpan di database game (database/rpg.json).

import { rpgCmd, caturRun } from '../../lib/rpg/bridge.js'
import { oneCommand } from '../../lib/engine/plugins.js'

const cmd = rpgCmd(["catur"], (A) => caturRun(A, 'challenge'), { tags: 'catur' })

// satu command = naam file
export default oneCommand(cmd, 'catur')
