// cr: Abdul MD
// ───────── undercover-hint ─────────
// Folder game naya. Mesin: lib/games/undercover.js, data tersimpan di database game (database/rpg.json → arcade.undercover).

import { cmd } from '../../lib/games/common.js'
import { undercoverRun } from '../../lib/games/undercover.js'

// satu command = naam file
export default cmd('undercover', 'undercover-hint', (A) => undercoverRun(A, 'hint'), "Beri petunjuk", { group: true })
