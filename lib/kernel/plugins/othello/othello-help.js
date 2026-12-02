// cr: Abdul MD
// ───────── othello-madad ─────────
// Folder game naya. Mesin: lib/games/othello.js, data tersimpan di database game (database/rpg.json → arcade.othello).

import { cmd } from '../../lib/games/common.js'
import { othelloRun } from '../../lib/games/othello.js'

// satu command = naam file
export default cmd('othello', 'othello-help', (A) => othelloRun(A, 'help'), "Aturan & panduan", { group: true })
