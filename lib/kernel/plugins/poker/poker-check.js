// cr: Abdul MD
// ───────── poker-check ─────────
// .poker-check — lewat baghair add kar raha taruhan
// Mesin game maujood hai di lib/group/sosial.js.
import { pokerRun } from '../../lib/group/sosial.js'

let handler = (m, ctx) => pokerRun(m, ctx, 'check')

handler.command = ['poker-check']
handler.help = ['poker-check']
handler.tags = ['poker']
handler.group = true

export default handler
