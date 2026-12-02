// cr: Abdul MD
// ───────── mafia-aksi ─────────
// Folder game naya. Mesin: lib/games/mafia.js, data tersimpan di database game (database/rpg.json → arcade.mafia).

import { cmd } from '../../lib/games/common.js'
import { mafiaRun } from '../../lib/games/mafia.js'

// satu command = naam file
export default cmd('mafia', 'mafia-aksi', (A) => mafiaRun(A, 'aksi'), "Aksi malam (chat pribadi)", { group: false })
