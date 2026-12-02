// cr: Abdul MD
// ───────── undercover-word ─────────
// Folder game naya. Mesin: lib/games/undercover.js, data tersimpan di database game (database/rpg.json → arcade.undercover).

import { cmd } from '../../lib/games/common.js'
import { undercoverRun } from '../../lib/games/undercover.js'

// satu command = naam file
export default cmd('undercover', 'undercover-word', (A) => undercoverRun(A, 'word'), "Kata rahasiamu (chat pribadi)", { group: false })
