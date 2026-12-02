// cr: Abdul MD
// ───────── crypto-khareedein ─────────
// data tersimpan di database game (database/rpg.json).

import { rpgCmd, cryptoRun } from '../../lib/rpg/bridge.js'
import { oneCommand } from '../../lib/engine/plugins.js'

const cmd = rpgCmd(["crypto-buy"], (A) => cryptoRun(A, 'buy'), { tags: 'crypto' })

// satu command = naam file
export default oneCommand(cmd, 'crypto-buy')
