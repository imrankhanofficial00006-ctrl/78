// cr: Abdul MD
// ───────── uno ─────────
// data tersimpan di database game (database/rpg.json).
// `.uno` bana raha permainan di group; `.uno draw` mengambil kartu; `.uno join` dst. tetap jalan, versi pisahnya `.uno-join` dst.

import { rpgCmd, unoRun } from '../../lib/rpg/bridge.js'
import { oneCommand } from '../../lib/engine/plugins.js'

const SUBS = ['info', 'join', 'start', 'stop', 'hand', 'card', 'play', 'draw', 'pass', 'color']

const cmd = rpgCmd(["uno"], (A) => {
    const first = String(A.args[0] || '').toLowerCase()
    if (SUBS.includes(first)) { A.args.shift(); A.text = A.args.join(' '); return unoRun(A, first) }
    return unoRun(A, 'create')
}, { tags: 'uno', group: true, desc: 'Banayein permainan UNO di group (sub: draw)' })

// satu command = naam file
export default oneCommand(cmd, 'uno')
