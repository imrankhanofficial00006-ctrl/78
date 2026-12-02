// cr: Abdul MD
// ───────── catur-next ─────────
// data tersimpan di database game (database/rpg.json).

import { rpgCmd, caturRun } from '../../lib/rpg/bridge.js'
import { oneCommand } from '../../lib/engine/plugins.js'

const cmd = rpgCmd(["catur-next"], (A) => caturRun(A, 'next'), { tags: 'catur' })

// satu command = naam file
export default oneCommand(cmd, 'catur-next')
