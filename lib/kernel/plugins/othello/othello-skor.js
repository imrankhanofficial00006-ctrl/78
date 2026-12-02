// cr: Abdul MD
// ───────── othello-skor ─────────
// Folder game naya. Mesin: lib/games/othello.js, data tersimpan di database game (database/rpg.json → arcade.othello).

import { cmd } from '../../lib/games/common.js'
import { othelloRun } from '../../lib/games/othello.js'

// satu command = naam file
export default cmd('othello', 'othello-skor', (A) => othelloRun(A, 'skor'), "Skor sekarang", { group: true })
