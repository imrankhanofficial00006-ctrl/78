// cr: Abdul MD
// ───────── othello-tolak ─────────
// Folder game naya. Mesin: lib/games/othello.js, data tersimpan di database game (database/rpg.json → arcade.othello).

import { cmd } from '../../lib/games/common.js'
import { othelloRun } from '../../lib/games/othello.js'

// satu command = naam file
export default cmd('othello', 'othello-tolak', (A) => othelloRun(A, 'tolak'), "Tolak/batalkan tantangan", { group: true })
