// cr: Abdul MD
// ───────── tycoon-produksi ─────────
// Folder game naya (dunia role-play permanen). Mesin: lib/games/world.js, konfigurasi: lib/games/themes/tycoon.js
// Data tersimpan di database game (database/rpg.json → arcade.tycoon); koin = koin RPG.

import { cmd } from '../../lib/games/common.js'
import { worldRun } from '../../lib/games/world.js'
import THEME from '../../lib/games/themes/tycoon.js'

// satu command = naam file
export default cmd('tycoon', 'tycoon-produksi', (A) => worldRun(THEME, A, 'produksi'), "Produksi Massal")
