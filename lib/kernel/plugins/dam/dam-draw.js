// cr: Abdul MD
// ───────── dam-draw ─────────
// Folder game naya. Mesin: lib/games/dam.js, data tersimpan di database game (database/rpg.json → arcade.dam).

import { cmd } from '../../lib/games/common.js'
import { damRun } from '../../lib/games/dam.js'

// satu command = naam file
export default cmd('dam', 'dam-draw', (A) => damRun(A, 'draw'), "Tawarkan/terima seri", { group: true })
