// cr: Abdul MD
// ───────── dam-timer ─────────
// Folder game naya. Mesin: lib/games/dam.js, data tersimpan di database game (database/rpg.json → arcade.dam).

import { cmd } from '../../lib/games/common.js'
import { damRun } from '../../lib/games/dam.js'

// satu command = naam file
export default cmd('dam', 'dam-timer', (A) => damRun(A, 'timer'), "Atur batas waktu per langkah", { group: true })
