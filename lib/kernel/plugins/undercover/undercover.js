// cr: Abdul MD
// ───────── undercover ─────────
// Folder game naya. Mesin: lib/games/undercover.js, data tersimpan di database game (database/rpg.json → arcade.undercover).

import { cmd } from '../../lib/games/common.js'
import { undercoverRun } from '../../lib/games/undercover.js'

// satu command = naam file
export default cmd('undercover', 'undercover', (A) => undercoverRun(A, 'create'), "Buat permainan Undercover", { group: true })
