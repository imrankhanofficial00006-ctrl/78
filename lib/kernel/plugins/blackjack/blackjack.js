// cr: Abdul MD
// ───────── blackjack ─────────
// .bj <taruhan> — banayein meja blackjack di group (misaal: .bj 5000). Sub-command lain bhi jalan: .bj join, .bj hit, dst.
// Mesin game maujood hai di lib/group/sosial.js.
import { blackjackRun } from '../../lib/group/sosial.js'

let handler = (m, ctx) => blackjackRun(m, ctx, 'create')

handler.command = ['blackjack', 'bj']
handler.help = ['blackjack']
handler.tags = ['blackjack']
handler.group = true

export default handler
