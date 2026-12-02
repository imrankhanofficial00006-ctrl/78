// cr: Abdul MD
// ───────── poker ─────────
// .poker <khareedein-in> — banayein meja poker Texas Hold'em di group (misaal: .poker 10000). Sub-command bhi jalan: .poker join, .poker raise 400, dst.
// Mesin game maujood hai di lib/group/sosial.js.
import { pokerRun } from '../../lib/group/sosial.js'

let handler = (m, ctx) => pokerRun(m, ctx, 'create')

handler.command = ['poker']
handler.help = ['poker']
handler.tags = ['poker']
handler.group = true

export default handler
