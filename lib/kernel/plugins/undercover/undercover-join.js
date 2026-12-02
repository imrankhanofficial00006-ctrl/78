// cr: Abdul MD
// ───────── undercover-join ─────────
// Folder game naya. Mesin: lib/games/undercover.js, data tersimpan di database game (database/rpg.json → arcade.undercover).

import { cmd } from '../../lib/games/common.js'
import { undercoverRun } from '../../lib/games/undercover.js'

// satu command = naam file
export default cmd('undercover', 'undercover-join', (A) => undercoverRun(A, 'join'), "Gabung", { group: true })
