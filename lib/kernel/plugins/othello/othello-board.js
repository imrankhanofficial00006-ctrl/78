// cr: Abdul MD
// ───────── othello-board ─────────
// Folder game naya. Mesin: lib/games/othello.js, data tersimpan di database game (database/rpg.json → arcade.othello).

import { cmd } from '../../lib/games/common.js'
import { othelloRun } from '../../lib/games/othello.js'

// satu command = naam file
export default cmd('othello', 'othello-board', (A) => othelloRun(A, 'board'), "Lihat papan", { group: true })
