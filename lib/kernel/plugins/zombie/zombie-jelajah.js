// cr: Abdul MD
// ───────── zombie-jelajah ─────────
// Folder game naya (dunia role-play permanen). Mesin: lib/games/world.js, konfigurasi: lib/games/themes/zombie.js
// Data tersimpan di database game (database/rpg.json → arcade.zombie); koin = koin RPG.

import { cmd } from '../../lib/games/common.js'
import { worldRun } from '../../lib/games/world.js'
import THEME from '../../lib/games/themes/zombie.js'

// satu command = naam file
export default cmd('zombie', 'zombie-jelajah', (A) => worldRun(THEME, A, 'jelajah'), "Jelajah Reruntuhan")
