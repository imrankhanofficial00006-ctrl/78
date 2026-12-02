// cr: Abdul MD
// ───────── dam-menyerah ─────────
// Folder game naya. Mesin: lib/games/dam.js, data tersimpan di database game (database/rpg.json → arcade.dam).

import { cmd } from '../../lib/games/common.js'
import { damRun } from '../../lib/games/dam.js'

// satu command = naam file
export default cmd('dam', 'dam-menyerah', (A) => damRun(A, 'menyerah'), "Menyerah", { group: true })
