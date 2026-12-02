// cr: Abdul MD
// ───────── ludo-board ─────────
// Folder game naya. Mesin: lib/games/ludo.js, data tersimpan di database game (database/rpg.json → arcade.ludo).

import { cmd } from '../../lib/games/common.js'
import { ludoRun } from '../../lib/games/ludo.js'

// satu command = naam file
export default cmd('ludo', 'ludo-board', (A) => ludoRun(A, 'board'), "Lihat papan", { group: true })
