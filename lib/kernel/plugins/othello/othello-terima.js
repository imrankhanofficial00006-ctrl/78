// cr: Abdul MD
// ───────── othello-terima ─────────
// Folder game naya. Mesin: lib/games/othello.js, data tersimpan di database game (database/rpg.json → arcade.othello).

import { cmd } from '../../lib/games/common.js'
import { othelloRun } from '../../lib/games/othello.js'

// satu command = naam file
export default cmd('othello', 'othello-terima', (A) => othelloRun(A, 'terima'), "Terima tantangan", { group: true })
