// cr: Abdul MD
// ───────── crypto-watchdel ─────────
// data tersimpan di database game (database/rpg.json).

import { rpgCmd, cryptoRun } from '../../lib/rpg/bridge.js'
import { oneCommand } from '../../lib/engine/plugins.js'

const cmd = rpgCmd(["crypto-watchdel"], (A) => cryptoRun(A, 'watchdel'), { tags: 'crypto' })

// satu command = naam file
export default oneCommand(cmd, 'crypto-watchdel')
