// cr: Abdul MD
// ───────── mafia-madad ─────────
// Folder game naya. Mesin: lib/games/mafia.js, data tersimpan di database game (database/rpg.json → arcade.mafia).

import { cmd } from '../../lib/games/common.js'
import { mafiaRun } from '../../lib/games/mafia.js'

// satu command = naam file
export default cmd('mafia', 'mafia-help', (A) => mafiaRun(A, 'help'), "Aturan Mafia", { group: true })
