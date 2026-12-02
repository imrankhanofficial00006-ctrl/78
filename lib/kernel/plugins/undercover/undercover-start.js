// cr: Abdul MD
// ───────── undercover-start ─────────
// Folder game naya. Mesin: lib/games/undercover.js, data tersimpan di database game (database/rpg.json → arcade.undercover).

import { cmd } from '../../lib/games/common.js'
import { undercoverRun } from '../../lib/games/undercover.js'

// satu command = naam file
export default cmd('undercover', 'undercover-start', (A) => undercoverRun(A, 'start'), "Mulai", { group: true })
