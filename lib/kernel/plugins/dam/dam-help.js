// cr: Abdul MD
// ───────── dam-madad ─────────
// Folder game naya. Mesin: lib/games/dam.js, data tersimpan di database game (database/rpg.json → arcade.dam).

import { cmd } from '../../lib/games/common.js'
import { damRun } from '../../lib/games/dam.js'

// satu command = naam file
export default cmd('dam', 'dam-help', (A) => damRun(A, 'help'), "Aturan & panduan", { group: true })
