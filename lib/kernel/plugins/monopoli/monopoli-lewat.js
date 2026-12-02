// cr: Abdul MD
// ───────── monopoli-lewat ─────────
// Folder game naya. Mesin: lib/games/monopoli.js, data tersimpan di database game (database/rpg.json → arcade.monopoli).

import { cmd } from '../../lib/games/common.js'
import { monopoliRun } from '../../lib/games/monopoli.js'

// satu command = naam file
export default cmd('monopoli', 'monopoli-lewat', (A) => monopoliRun(A, 'lewat'), "Lewati pembelian", { group: true })
