// cr: Abdul MD
// ───────── undercover-status ─────────
// Folder game naya. Mesin: lib/games/undercover.js, data tersimpan di database game (database/rpg.json → arcade.undercover).

import { cmd } from '../../lib/games/common.js'
import { undercoverRun } from '../../lib/games/undercover.js'

// satu command = naam file
export default cmd('undercover', 'undercover-status', (A) => undercoverRun(A, 'status'), "Status permainan", { group: true })
