// cr: Abdul MD
// ───────── othello-menyerah ─────────
// Folder game naya. Mesin: lib/games/othello.js, data tersimpan di database game (database/rpg.json → arcade.othello).

import { cmd } from '../../lib/games/common.js'
import { othelloRun } from '../../lib/games/othello.js'

// satu command = naam file
export default cmd('othello', 'othello-menyerah', (A) => othelloRun(A, 'menyerah'), "Menyerah", { group: true })
