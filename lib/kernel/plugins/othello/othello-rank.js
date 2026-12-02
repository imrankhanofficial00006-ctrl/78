// cr: Abdul MD
// ───────── othello-rank ─────────
// Folder game naya. Mesin: lib/games/othello.js, data tersimpan di database game (database/rpg.json → arcade.othello).

import { cmd } from '../../lib/games/common.js'
import { othelloRun } from '../../lib/games/othello.js'

// satu command = naam file
export default cmd('othello', 'othello-rank', (A) => othelloRun(A, 'rank'), "Peringkat Elo kamu", { group: true })
